import { adalahDirektur } from "./asal";
import { ZONA, rentangJam, selisihHari, tambahHari } from "./tanggal";
import type { Proker } from "./tipe";

// Menyimpan proker ke kalender pengunjung: tautan Google Calendar dan berkas .ics untuk aplikasi lain.
// Acara yang jam selesainya tidak ditulis dianggap berlangsung satu jam.

const SEJAM = 3_600_000;
const rapat = (teks: string) => teks.replace(/[-:]/g, "");

export const sudahLewat = (p: Proker, hariIni: string) =>
  p.status === "selesai" || (p.tanggalSelesai ?? p.tanggalMulai ?? "") < hariIni;

const judulAcara = (p: Proker, sesi?: string) => `${p.nama}${sesi ? `: ${sesi}` : ""}${p.contoh ? " (belum pasti)" : ""}`;

const keterangan = (p: Proker) =>
  [
    p.deskripsi,
    p.contoh && "Tanggal ini masih contoh dan bisa berubah.",
    `${adalahDirektur(p.bidang) ? "Direktur" : `Bidang ${p.bidang.nama}`}, Direktorat PSDM PPIDK Timtengka.`,
  ]
    .filter(Boolean)
    .join("\n\n");

/** Tautan yang membuka Google Calendar dengan satu acara terisi. `tanggal` dan `sesi` untuk proker berpertemuan. */
export function tautanGoogle(p: Proker, tanggal = p.tanggalMulai!, sesi?: string) {
  const akhir = sesi ? tanggal : (p.tanggalSelesai ?? tanggal);
  const isi = new URLSearchParams({ action: "TEMPLATE", text: judulAcara(p, sesi), details: keterangan(p) });
  if (p.tempat) isi.set("location", p.tempat);
  if (p.jam) {
    const [mulai, selesai] = p.jam.split("-");
    const jamAkhir = selesai ?? `${String((Number(mulai.slice(0, 2)) + 1) % 24).padStart(2, "0")}${mulai.slice(2)}`;
    const hariAkhir = jamAkhir > mulai ? tanggal : tambahHari(tanggal, 1);
    isi.set("dates", `${rapat(tanggal)}T${rapat(mulai)}00/${rapat(hariAkhir)}T${rapat(jamAkhir)}00`);
    isi.set("ctz", ZONA);
    if (akhir !== tanggal) isi.set("recur", `RRULE:FREQ=DAILY;COUNT=${selisihHari(tanggal, akhir) + 1}`);
  } else {
    isi.set("dates", `${rapat(tanggal)}/${rapat(tambahHari(akhir, 1))}`);
  }
  return `https://calendar.google.com/calendar/render?${isi}`;
}

/** Isi berkas .ics (RFC 5545) dengan semua pertemuan satu proker. */
export function berkasIcs(p: Proker, dibuat: Date) {
  const mulai = p.tanggalMulai!;
  const akhir = p.tanggalSelesai ?? mulai;
  const saat = (d: Date) => rapat(d.toISOString().slice(0, 19)) + "Z";
  const hari = p.sesi
    ? p.sesi.map((s, i) => ({ mulai: s.tanggal, akhir: s.tanggal, sesi: s.judul ?? `Pertemuan ${i + 1}` }))
    : p.jam
      ? Array.from({ length: selisihHari(mulai, akhir) + 1 }, (_, i) => ({ mulai: tambahHari(mulai, i), akhir: tambahHari(mulai, i), sesi: undefined }))
      : [{ mulai, akhir, sesi: undefined }];

  const waktu = (h: { mulai: string; akhir: string }) => {
    if (!p.jam) return [`DTSTART;VALUE=DATE:${rapat(h.mulai)}`, `DTEND;VALUE=DATE:${rapat(tambahHari(h.akhir, 1))}`];
    const r = rentangJam(h.mulai, p.jam);
    return [`DTSTART:${saat(r.mulai)}`, `DTEND:${saat(r.selesai ?? new Date(r.mulai.getTime() + SEJAM))}`];
  };

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PSDM PPIDK Timtengka//Kalender//ID",
    "METHOD:PUBLISH",
    ...hari.flatMap((h) => [
      "BEGIN:VEVENT",
      `UID:${p.id}-${rapat(h.mulai)}@psdm-ppidk`,
      `DTSTAMP:${saat(dibuat)}`,
      ...waktu(h),
      `SUMMARY:${amankan(judulAcara(p, h.sesi))}`,
      `DESCRIPTION:${amankan(keterangan(p))}`,
      ...(p.tempat ? [`LOCATION:${amankan(p.tempat)}`] : []),
      `STATUS:${p.contoh ? "TENTATIVE" : "CONFIRMED"}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map(lipat)
    .join("\r\n");
}

const amankan = (teks: string) => teks.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** Baris .ics paling panjang 75 bita; sisanya disambung di baris berikut yang diawali spasi. */
function lipat(baris: string) {
  const ukuran = new TextEncoder();
  let hasil = "";
  let panjang = 0;
  for (const huruf of baris) {
    const n = ukuran.encode(huruf).length;
    if (panjang + n > 75) {
      hasil += "\r\n ";
      panjang = 1;
    }
    hasil += huruf;
    panjang += n;
  }
  return hasil;
}
