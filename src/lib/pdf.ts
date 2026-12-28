import type { jsPDF } from "jspdf";
import { JENIS_LAPORAN, namaBidang, STATUS_LAPORAN, tulisPeriode, type Laporan } from "./kerja";
import { tulisTanggal } from "./tanggal";

// Ukuran A4 dalam milimeter.
const LEBAR = 210;
const TINGGI = 297;
const TEPI = 20;
const ISI = LEBAR - 2 * TEPI;
const PT = 25.4 / 72;

/** Huruf bawaan PDF hanya memuat abjad Latin. Baris dengan huruf lain, misalnya Arab, digambar oleh browser. */
const latin = (teks: string) => /^[\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]*$/.test(teks);

type Gaya = { ukuran: number; tebal?: boolean; warna: string };

export async function unduhLaporan(l: Laporan, situs: { nama: string; organisasi: string; periode: string; logo: string; warna: string }, namaProker?: string) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const redup = "#5b4a32";
  const hitam = "#1f1608";
  let y = TEPI;

  pdf.setProperties({ title: l.judul, author: `Bidang ${namaBidang(l.bidang)}`, subject: JENIS_LAPORAN[l.jenis] });
  const logo = await muatGambar(situs.logo).catch(() => null);
  if (logo) pdf.addImage(logo, "PNG", TEPI, y - 4, 20, 20);
  const kiri = TEPI + (logo ? 25 : 0);
  baris(pdf, situs.nama, kiri, y + 2, { ukuran: 12, tebal: true, warna: situs.warna }, LEBAR - TEPI - kiri);
  baris(pdf, `${situs.organisasi}, periode ${situs.periode}`, kiri, y + 8.5, { ukuran: 10, warna: redup }, LEBAR - TEPI - kiri);
  y += 20;
  pdf.setDrawColor(situs.warna).setLineWidth(0.7).line(TEPI, y, LEBAR - TEPI, y);
  y += 11;

  const tulis = (teks: string, gaya: Gaya, jarak: number) => {
    for (const paragraf of teks.split("\n")) {
      const tinggi = gaya.ukuran * PT * 1.45;
      for (const potongan of pecah(pdf, paragraf, gaya, ISI)) {
        if (y + tinggi > TINGGI - TEPI) {
          pdf.addPage();
          y = TEPI + 2;
        }
        gambar(pdf, potongan, TEPI, y, gaya, ISI);
        y += tinggi;
      }
    }
    y += jarak;
  };

  tulis(l.judul, { ukuran: 18, tebal: true, warna: hitam }, 2);
  const rincian = [
    ["Jenis", JENIS_LAPORAN[l.jenis]],
    ["Bidang", namaBidang(l.bidang)],
    ["Periode", tulisPeriode(l)],
    ["Proker", namaProker],
    ["Disusun oleh", l.penulis],
    ["Status", l.status === "disetujui" && l.diperiksa_pada ? `Disetujui Direktur, ${tulisTanggal(l.diperiksa_pada.slice(0, 10))}` : STATUS_LAPORAN[l.status]],
  ];
  for (const [nama, isi] of rincian) {
    if (!isi) continue;
    gambar(pdf, `${nama}`, TEPI, y, { ukuran: 10.5, warna: redup }, 34);
    const potongan = pecah(pdf, isi, { ukuran: 10.5, tebal: true, warna: hitam }, ISI - 36);
    for (const p of potongan) {
      gambar(pdf, p, TEPI + 36, y, { ukuran: 10.5, tebal: true, warna: hitam }, ISI - 36);
      y += 5.6;
    }
  }
  y += 5;

  const bagian: [string, string | null][] = [
    ["Kegiatan yang dilaksanakan", l.kegiatan],
    ["Hasil dan capaian", l.capaian],
    ["Kendala", l.kendala],
    ["Evaluasi", l.evaluasi],
    ["Tindak lanjut", l.tindak_lanjut],
    ["Dokumentasi", l.tautan.join("\n")],
  ];
  for (const [judul, isi] of bagian) {
    if (!isi) continue;
    // Judul bagian tidak ditinggal sendirian di ujung halaman.
    if (y > TINGGI - TEPI - 18) {
      pdf.addPage();
      y = TEPI + 2;
    }
    tulis(judul, { ukuran: 13, tebal: true, warna: situs.warna }, 0.5);
    tulis(isi, { ukuran: 11, warna: hitam }, 4.5);
  }

  const halaman = pdf.getNumberOfPages();
  for (let i = 1; i <= halaman; i++) {
    pdf.setPage(i);
    gambar(pdf, `Bidang ${namaBidang(l.bidang)}`, TEPI, TINGGI - 11, { ukuran: 9, warna: redup }, ISI / 2);
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(redup).text(`Halaman ${i} dari ${halaman}`, LEBAR - TEPI, TINGGI - 11, { align: "right" });
  }
  pdf.save(`${l.judul.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "laporan"}.pdf`);
}

function pakai(pdf: jsPDF, { ukuran, tebal, warna }: Gaya) {
  pdf.setFont("helvetica", tebal ? "bold" : "normal").setFontSize(ukuran).setTextColor(warna);
}

const kanvas = (gaya: Gaya, lebar = 1, tinggi = 1) => {
  const k = document.createElement("canvas");
  k.width = lebar;
  k.height = tinggi;
  const c = k.getContext("2d")!;
  // Empat piksel untuk setiap titik, supaya tetap tajam saat dicetak.
  c.font = `${gaya.tebal ? 700 : 400} ${gaya.ukuran * 4}px "Helvetica Neue", Arial, "Noto Naskh Arabic", sans-serif`;
  return { k, c };
};
const ukur = (teks: string, gaya: Gaya) => (kanvas(gaya).c.measureText(teks).width / 4) * PT;

/** Memecah satu paragraf menjadi baris yang muat di lebar itu. */
function pecah(pdf: jsPDF, teks: string, gaya: Gaya, lebar: number): string[] {
  pakai(pdf, gaya);
  if (latin(teks)) return pdf.splitTextToSize(teks || " ", lebar);
  const hasil: string[] = [];
  let sekarang = "";
  for (const kata of teks.split(" ")) {
    const coba = sekarang ? `${sekarang} ${kata}` : kata;
    if (sekarang && ukur(coba, gaya) > lebar) {
      hasil.push(sekarang);
      sekarang = kata;
    } else sekarang = coba;
  }
  return [...hasil, sekarang];
}

function gambar(pdf: jsPDF, teks: string, x: number, y: number, gaya: Gaya, lebar: number) {
  if (latin(teks)) {
    pakai(pdf, gaya);
    pdf.text(teks, x, y);
    return;
  }
  const penuh = Math.min(ukur(teks, gaya), lebar);
  const { k, c } = kanvas(gaya, Math.ceil((penuh / PT) * 4) + 4, Math.ceil(gaya.ukuran * 4 * 1.7));
  const { font } = kanvas(gaya).c;
  c.font = font;
  c.fillStyle = gaya.warna;
  // Paragraf yang diawali huruf Arab ditulis dari kanan.
  const kanan = /^[^\p{L}]*[\u0590-\u08ff]/u.test(teks);
  c.direction = kanan ? "rtl" : "ltr";
  c.textAlign = "left";
  c.fillText(teks, 0, gaya.ukuran * 4 * 1.15);
  const [w, h] = [(k.width / 4) * PT, (k.height / 4) * PT];
  pdf.addImage(k.toDataURL("image/png"), "PNG", kanan ? x + lebar - w : x, y - gaya.ukuran * PT * 1.15, w, h);
}

function baris(pdf: jsPDF, teks: string, x: number, y: number, gaya: Gaya, lebar: number) {
  pecah(pdf, teks, gaya, lebar).forEach((p, i) => gambar(pdf, p, x, y + i * gaya.ukuran * PT * 1.3, gaya, lebar));
}

async function muatGambar(alamat: string) {
  const gbr = new Image();
  gbr.src = alamat;
  await gbr.decode();
  const k = document.createElement("canvas");
  k.width = k.height = 240;
  k.getContext("2d")!.drawImage(gbr, 0, 0, 240, 240);
  return k.toDataURL("image/png");
}
