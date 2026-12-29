import type { jsPDF } from "jspdf";
import { simpanBerkas } from "./berkas";
import { JENIS_LAPORAN, namaBidang, STATUS_LAPORAN, tulisPeriode, type Laporan } from "./kerja";
import type { Sertifikat } from "./modul";
import { tulisAntara, tulisTanggal } from "./tanggal";

// Ukuran A4 dalam milimeter.
const LEBAR = 210;
const TINGGI = 297;
const TEPI = 20;
const ISI = LEBAR - 2 * TEPI;
const PT = 25.4 / 72;

/** Huruf bawaan PDF hanya memuat abjad Latin. Baris dengan huruf lain, misalnya Arab, digambar oleh browser. */
const latin = (teks: string) => /^[\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]*$/.test(teks);

type Gaya = { ukuran: number; tebal?: boolean; miring?: boolean; warna: string };
type Kop = { nama: string; organisasi: string; periode: string; logo: string; warna: string };
type Dokumen = {
  judul: string;
  jenis: string;
  bidang: string;
  /** Pasangan nama dan isi di bawah judul. Yang kosong dilewati. */
  rincian: [string, string | null | undefined | false][];
  /** Judul bagian dan isinya. Yang kosong dilewati. */
  bagian: [string, string | null | undefined][];
};

const REDUP = "#5b4a32";
const HITAM = "#1f1608";

export const unduhLaporan = (l: Laporan, kop: Kop, namaProker?: string) =>
  unduhDokumen(
    {
      judul: l.judul,
      jenis: JENIS_LAPORAN[l.jenis],
      bidang: `Bidang ${namaBidang(l.bidang)}`,
      rincian: [
        ["Jenis", JENIS_LAPORAN[l.jenis]],
        ["Bidang", namaBidang(l.bidang)],
        ["Periode", tulisPeriode(l)],
        ["Proker", namaProker],
        ["Disusun oleh", l.penulis],
        ["Status", l.status === "disetujui" && l.diperiksa_pada ? `Disetujui Direktur, ${tulisTanggal(l.diperiksa_pada.slice(0, 10))}` : STATUS_LAPORAN[l.status]],
      ],
      bagian: [
        ["Kegiatan yang dilaksanakan", l.kegiatan],
        ["Hasil dan capaian", l.capaian],
        ["Kendala", l.kendala],
        ["Evaluasi", l.evaluasi],
        ["Tindak lanjut", l.tindak_lanjut],
        ["Dokumentasi", l.tautan.join("\n")],
      ],
    },
    kop,
  );

/** Dokumen A4 dengan kop direktorat, dipakai untuk laporan dan notulensi. */
export async function unduhDokumen(d: Dokumen, kop: Kop) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  let y = TEPI;

  pdf.setProperties({ title: d.judul, author: d.bidang, subject: d.jenis });
  const logo = await muatGambar(kop.logo).catch(() => null);
  if (logo) pdf.addImage(logo, "PNG", TEPI, y - 4, 20, 20);
  const kiri = TEPI + (logo ? 25 : 0);
  baris(pdf, kop.nama, kiri, y + 2, { ukuran: 12, tebal: true, warna: kop.warna }, LEBAR - TEPI - kiri);
  baris(pdf, `${kop.organisasi}, periode ${kop.periode}`, kiri, y + 8.5, { ukuran: 10, warna: REDUP }, LEBAR - TEPI - kiri);
  y += 20;
  pdf.setDrawColor(kop.warna).setLineWidth(0.7).line(TEPI, y, LEBAR - TEPI, y);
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

  tulis(d.judul, { ukuran: 18, tebal: true, warna: HITAM }, 2);
  for (const [nama, isi] of d.rincian) {
    if (!isi) continue;
    gambar(pdf, nama, TEPI, y, { ukuran: 10.5, warna: REDUP }, 34);
    const potongan = pecah(pdf, isi, { ukuran: 10.5, tebal: true, warna: HITAM }, ISI - 36);
    for (const p of potongan) {
      gambar(pdf, p, TEPI + 36, y, { ukuran: 10.5, tebal: true, warna: HITAM }, ISI - 36);
      y += 5.6;
    }
  }
  y += 5;

  for (const [judul, isi] of d.bagian) {
    if (!isi) continue;
    // Judul bagian tidak ditinggal sendirian di ujung halaman.
    if (y > TINGGI - TEPI - 18) {
      pdf.addPage();
      y = TEPI + 2;
    }
    tulis(judul, { ukuran: 13, tebal: true, warna: kop.warna }, 0.5);
    tulis(isi, { ukuran: 11, warna: HITAM }, 4.5);
  }

  const halaman = pdf.getNumberOfPages();
  for (let i = 1; i <= halaman; i++) {
    pdf.setPage(i);
    gambar(pdf, d.bidang, TEPI, TINGGI - 11, { ukuran: 9, warna: REDUP }, ISI / 2);
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(REDUP).text(`Halaman ${i} dari ${halaman}`, LEBAR - TEPI, TINGGI - 11, { align: "right" });
  }
  await simpanBerkas(pdf.output("blob"), namaBerkas(d.judul, "dokumen"));
}

const namaBerkas = (judul: string, cadangan: string) => `${judul.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || cadangan}.pdf`;

/** Satu halaman A4 mendatar untuk setiap sertifikat. `penandatangan` berisi nama dan jabatannya. */
export async function unduhSertifikat(daftar: Sertifikat[], kop: Kop & { sorotan: string; latar: string }, penandatangan: (s: Sertifikat) => [string, string], situs: string) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape", compress: true });
  const [L, T] = [TINGGI, LEBAR];
  const logo = await muatGambar(kop.logo, 480).catch(() => null);
  pdf.setProperties({ title: daftar.length === 1 ? `Sertifikat ${daftar[0].nama}` : `Sertifikat ${daftar[0].kegiatan}`, author: kop.nama });

  const tengah = (teks: string, y: number, gaya: Gaya, lebar = L - 70) => {
    const g = { ...gaya };
    while (ukurPdf(pdf, teks, g) > lebar && g.ukuran > 9) g.ukuran -= 0.5;
    const w = ukurPdf(pdf, teks, g);
    gambar(pdf, teks, (L - w) / 2, y, g, w);
  };
  const ketupat = (x: number, y: number, r: number, warna: string) => pdf.setFillColor(warna).triangle(x, y - r, x + r, y, x, y + r, "F").triangle(x, y - r, x - r, y, x, y + r, "F");

  daftar.forEach((s, i) => {
    if (i) pdf.addPage();
    pdf.setFillColor("#fbf5e6").rect(0, 0, L, T, "F");
    // Pita sudut seperti di sampul booklet.
    for (const [x, y, sx, sy] of [
      [0, 0, 1, 1],
      [L, T, -1, -1],
    ]) {
      pdf.setFillColor(kop.sorotan).triangle(x, y, x + sx * 58, y, x, y + sy * 58, "F");
      pdf.setFillColor(kop.warna).triangle(x, y, x + sx * 50, y, x, y + sy * 50, "F");
    }
    pdf.setDrawColor(kop.warna).setLineWidth(0.9).rect(9, 9, L - 18, T - 18);
    pdf.setDrawColor(kop.sorotan).setLineWidth(0.4).rect(11.5, 11.5, L - 23, T - 23);
    if (logo) pdf.addImage(logo, "PNG", L / 2 - 13, 17, 26, 26);
    tengah(kop.nama, 50, { ukuran: 12, tebal: true, warna: kop.warna });
    tengah(`${kop.organisasi}, periode ${kop.periode}`, 56, { ukuran: 10, warna: REDUP });
    tengah("SERTIFIKAT", 74, { ukuran: 32, tebal: true, miring: true, warna: kop.warna });
    pdf.setDrawColor(kop.sorotan).setLineWidth(0.5).line(L / 2 - 38, 80, L / 2 - 5, 80).line(L / 2 + 5, 80, L / 2 + 38, 80);
    ketupat(L / 2, 80, 2, kop.sorotan);
    tengah("diberikan kepada", 91, { ukuran: 12, warna: REDUP });
    tengah(s.nama, 105, { ukuran: 28, tebal: true, warna: HITAM });
    tengah(`sebagai ${s.sebagai} dalam`, 116, { ukuran: 12, warna: REDUP });
    tengah(s.kegiatan, 126, { ukuran: 17, tebal: true, warna: HITAM });
    tengah(tulisAntara(s.mulai, s.selesai ?? s.mulai).replace("–", "-"), 134, { ukuran: 12, warna: HITAM });
    const [nama, jabatan] = penandatangan(s);
    pdf.setDrawColor(kop.warna).setLineWidth(0.3).line(L / 2 - 34, 170, L / 2 + 34, 170);
    tengah(nama, 176, { ukuran: 12, tebal: true, warna: HITAM }, 130);
    tengah(jabatan, 181.5, { ukuran: 10, warna: REDUP }, 130);
    tengah(`Nomor ${s.kode}. Keasliannya bisa dicek di ${situs}/sertifikat`, 192, { ukuran: 9, warna: REDUP }, 150);
  });
  await simpanBerkas(pdf.output("blob"), namaBerkas(daftar.length === 1 ? `Sertifikat ${daftar[0].nama}` : `Sertifikat ${daftar[0].kegiatan}`, "sertifikat"));
}

/** Lebar teks dalam milimeter, dengan huruf yang nanti dipakai menggambarnya. */
function ukurPdf(pdf: jsPDF, teks: string, gaya: Gaya) {
  if (!latin(teks)) return ukur(teks, gaya);
  pakai(pdf, gaya);
  return pdf.getTextWidth(teks);
}

function pakai(pdf: jsPDF, { ukuran, tebal, miring, warna }: Gaya) {
  pdf.setFont("helvetica", `${tebal ? "bold" : ""}${miring ? "italic" : ""}` || "normal").setFontSize(ukuran).setTextColor(warna);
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

async function muatGambar(alamat: string, sisi = 240) {
  const gbr = new Image();
  gbr.src = alamat;
  await gbr.decode();
  const k = document.createElement("canvas");
  k.width = k.height = sisi;
  k.getContext("2d")!.drawImage(gbr, 0, 0, sisi, sisi);
  return k.toDataURL("image/png");
}
