import type { DataProker, Proker } from "./tipe";

// Semua tanggal disimpan sebagai teks "2027-01-16" dan dihitung dalam UTC,
// supaya hasilnya sama di server dan di ponsel dengan zona waktu apa pun.

export const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
export const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const HARI_PENDEK = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const tanggalUtc = (teks: string) => new Date(`${teks}T00:00:00Z`);
const keTeks = (d: Date) => d.toISOString().slice(0, 10);

export function tambahHari(teks: string, jumlah: number) {
  const d = tanggalUtc(teks);
  d.setUTCDate(d.getUTCDate() + jumlah);
  return keTeks(d);
}

export const selisihHari = (dari: string, ke: string) =>
  Math.round((tanggalUtc(ke).getTime() - tanggalUtc(dari).getTime()) / 86_400_000);

/** Bulan ditulis "2027-01". */
export const bulanDari = (teks: string) => teks.slice(0, 7);
export const awalBulan = (bulan: string) => `${bulan}-01`;
export const akhirBulan = (bulan: string) => tambahHari(awalBulan(geserBulan(bulan, 1)), -1);

export function geserBulan(bulan: string, jumlah: number) {
  const d = tanggalUtc(awalBulan(bulan));
  d.setUTCMonth(d.getUTCMonth() + jumlah);
  return bulanDari(keTeks(d));
}

export const namaBulan = (bulan: string) => `${BULAN[Number(bulan.slice(5, 7)) - 1]} ${bulan.slice(0, 4)}`;

export const angkaHari = (teks: string) => Number(teks.slice(8, 10));
export const namaHari = (teks: string) => HARI[tanggalUtc(teks).getUTCDay()];
export const bulanPendek = (teks: string) => BULAN[Number(teks.slice(5, 7)) - 1].slice(0, 3);
/** 0 = Senin, 6 = Minggu. */
export const urutanHari = (teks: string) => (tanggalUtc(teks).getUTCDay() + 6) % 7;

/** "16 Januari 2027" atau "Sabtu, 16 Januari 2027". */
export function tulisTanggal(teks: string, denganHari = false) {
  const isi = `${angkaHari(teks)} ${namaBulan(bulanDari(teks))}`;
  return denganHari ? `${namaHari(teks)}, ${isi}` : isi;
}

/** "14 Desember 2026 – 6 Januari 2027", "16 Januari – 13 Februari 2027", atau "20–27 Januari 2027". */
export function tulisAntara(mulai: string, selesai: string) {
  if (mulai === selesai) return tulisTanggal(mulai, true);
  if (mulai.slice(0, 4) !== selesai.slice(0, 4)) return `${tulisTanggal(mulai)} – ${tulisTanggal(selesai)}`;
  if (bulanDari(mulai) !== bulanDari(selesai)) {
    return `${angkaHari(mulai)} ${BULAN[Number(mulai.slice(5, 7)) - 1]} – ${tulisTanggal(selesai)}`;
  }
  return `${angkaHari(mulai)}–${tulisTanggal(selesai)}`;
}

/** Ringkasan jadwal satu proker. */
export function tulisJadwal(p: Pick<Proker, "tanggalMulai" | "tanggalSelesai" | "sesi">) {
  if (!p.tanggalMulai) return "Jadwal menyusul";
  const jadwal = tulisAntara(p.tanggalMulai, p.tanggalSelesai ?? p.tanggalMulai);
  return p.sesi ? `${p.sesi.length} pertemuan, ${jadwal}` : jadwal;
}

/** "19:00-21:00" menjadi "19.00–21.00". */
export const tulisJam = (jam: NonNullable<DataProker["jam"]>) => jam.replaceAll(":", ".").replace("-", "–");

export const ZONA = "Africa/Cairo";

/** Tanggal hari ini di Kairo. */
export function hariIniKairo() {
  const bagian = new Intl.DateTimeFormat("en", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date());
  const ambil = (jenis: string) => bagian.find((b) => b.type === jenis)?.value;
  return `${ambil("year")}-${ambil("month")}-${ambil("day")}`;
}

/** "UTC+2" atau "UTC+3", karena Mesir memakai waktu musim panas kira-kira akhir April sampai akhir Oktober. */
export const selisihKairo = (tanggal: string) => selisihUtc(new Date(`${tanggal}T12:00:00Z`), ZONA);

export function selisihUtc(saat: Date, zona: string) {
  const bagian = new Intl.DateTimeFormat("en", { timeZone: zona, timeZoneName: "shortOffset" }).formatToParts(saat);
  return bagian.find((b) => b.type === "timeZoneName")!.value.replace(/^GMT(\+0)?$/, "UTC").replace("GMT", "UTC");
}

/** "19.00–21.00 Kairo (UTC+2)". */
export const tulisJamKairo = (jam: string, tanggal: string) => `${tulisJam(jam)} Kairo (${selisihKairo(tanggal)})`;

/** Tanggal dan jam di suatu zona waktu: { tanggal: "2027-01-16", jam: "19:00" }. */
export function jamDi(saat: Date, zona: string) {
  const [tanggal, jam] = new Intl.DateTimeFormat("sv-SE", {
    timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(saat).split(" ");
  return { tanggal, jam };
}

/** Saat yang sebenarnya untuk tanggal dan jam yang ditulis dalam waktu Kairo. */
function saatKairo(tanggal: string, jam: string) {
  const tertulis = Date.parse(`${tanggal}T${jam}:00Z`);
  const geseran = (saat: number) => {
    const kairo = jamDi(new Date(saat), ZONA);
    return Date.parse(`${kairo.tanggal}T${kairo.jam}:00Z`) - saat;
  };
  return new Date(tertulis - geseran(tertulis - geseran(tertulis)));
}

/** Jam mulai dan selesai satu acara. Acara yang lewat tengah malam selesai keesokan harinya. */
export function rentangJam(tanggal: string, jam: string) {
  const [awal, akhir] = jam.split("-");
  return {
    mulai: saatKairo(tanggal, awal),
    selesai: akhir ? saatKairo(akhir > awal ? tanggal : tambahHari(tanggal, 1), akhir) : null,
  };
}

/** "20.00–22.00 di tempatmu (UTC+3)", atau null kalau jamnya sama dengan Kairo. Harinya ikut ditulis kalau berbeda. */
export function tulisJamSetempat(jam: string, tanggal: string, zona: string, denganUtc = true) {
  const { mulai, selesai } = rentangJam(tanggal, jam);
  const awal = jamDi(mulai, zona);
  if (`${awal.tanggal} ${awal.jam}` === `${tanggal} ${jam.slice(0, 5)}`) return null;
  const hari = awal.tanggal === tanggal ? "" : `${namaHari(awal.tanggal)}, `;
  return `${hari}${tulisJam(selesai ? `${awal.jam}-${jamDi(selesai, zona).jam}` : awal.jam)} di tempatmu${denganUtc ? ` (${selisihUtc(mulai, zona)})` : ""}`;
}

/** "Hari ini", "Besok", "4 hari lagi", atau "Lewat 2 hari". */
export function tulisSisa(tanggal: string, hariIni: string) {
  const sisa = selisihHari(hariIni, tanggal);
  if (sisa < 0) return `Lewat ${-sisa} hari`;
  return sisa === 0 ? "Hari ini" : sisa === 1 ? "Besok" : `${sisa} hari lagi`;
}

/** Rupa langit pada jam itu, dan sudah sejauh mana matahari (06.00 sampai 18.00) atau bulan menyeberanginya, dari 0 sampai 1. */
export function langit(jam: string) {
  const [j, m] = jam.split(":").map(Number);
  const t = j + m / 60;
  const bulan = t < 6 || t >= 18;
  const rupa = bulan ? "malam" : t < 9 ? "fajar" : t < 15 ? "siang" : "senja";
  return { rupa, bulan, jalan: bulan ? ((t + 6) % 24) / 12 : (t - 6) / 12 } as const;
}
