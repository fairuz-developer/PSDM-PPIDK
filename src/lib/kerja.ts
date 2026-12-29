import { cariAsal, tulisPeran } from "./asal";
import { alamatModul, cariModul, type NamaModul } from "./modul";
import { tulisAntara } from "./tanggal";
import type { Bidang, Peran, Proker } from "./tipe";
import type { Sesi } from "./useSesi";

// Bentuk data Ruang Pengurus. Isinya dari fungsi di supabase/migrations, yang juga memeriksa siapa boleh apa.

export type StatusTugas = "belum" | "dikerjakan" | "menunggu" | "revisi" | "selesai";
export type Prioritas = "rendah" | "sedang" | "tinggi";

export type Tugas = {
  id: string;
  judul: string;
  deskripsi: string | null;
  bidang: string;
  untuk: "kepala" | "anggota";
  anggota: string | null;
  penanggung: string | null;
  prioritas: Prioritas;
  tenggat: string | null;
  status: StatusTugas;
  progres: number;
  proker: string | null;
  induk: string | null;
  pemberi: string;
  dibuat: string;
  diubah: string;
  komentar: number;
};

export type CatatanKerja = {
  id: number;
  pada: string;
  peran: Peran;
  asal: string;
  nama: string | null;
  jenis: "komentar" | "status" | "ubah";
  isi: string | null;
  tautan: string | null;
};

export type StatusPantauan = "rencana" | "berjalan" | "tertunda" | "selesai" | "batal";

export type BarisPantauan = {
  proker: string;
  baru: boolean;
  nama: string;
  bidang: string;
  penanggung: string | null;
  target: string | null;
  realisasi: string | null;
  persen: number;
  status: StatusPantauan;
  mulai: string | null;
  selesai: string | null;
  /** Tidak dikirim ke anggota. */
  kendala?: string | null;
  tindak_lanjut?: string | null;
  diubah: string;
};

/** Siapa yang terakhir menambah, mengubah, menghapus, atau mengembalikan sebuah proker. */
export type Jejak = { aksi: "tambah" | "ubah" | "hapus" | "kembalikan"; peran: Peran; asal: string; nama: string | null; pada: string };

export type StatusLaporan = "draf" | "diajukan" | "revisi" | "disetujui";
export type JenisLaporan = "mingguan" | "bulanan" | "proker" | "evaluasi";

export type Laporan = {
  id: string;
  bidang: string;
  jenis: JenisLaporan;
  judul: string;
  mulai: string;
  selesai: string;
  proker: string | null;
  kegiatan: string | null;
  capaian: string | null;
  kendala: string | null;
  evaluasi: string | null;
  tindak_lanjut: string | null;
  tautan: string[];
  status: StatusLaporan;
  penulis: string;
  diajukan_pada: string | null;
  diperiksa_pada: string | null;
  diubah: string;
};

export type StatusAnggota = "aktif" | "nonaktif" | "alumni";

export type Anggota = {
  id: string;
  nama: string;
  bidang: string;
  jabatan: string;
  asal_ppi: string | null;
  studi: string | null;
  whatsapp: string | null;
  email: string | null;
  /** Hanya ada saat satu anggota dibuka. */
  foto?: string | null;
  berfoto: boolean;
  keahlian: string[];
  bergabung: string | null;
  status: StatusAnggota;
  catatan: string | null;
  tampil: boolean;
};

export type RiwayatJabatan = { id: number; anggota: string | null; bidang: string; jabatan: string; nama: string; mulai: string; selesai: string | null };
export type RiwayatAnggota = { id: number; jenis: "kegiatan" | "pencapaian" | "keanggotaan"; tanggal: string; isi: string };

/** Anggota yang boleh tampil di halaman Struktur. `foto` berisi versinya, supaya foto baru langsung terlihat. */
export type AnggotaPublik = Pick<Anggota, "id" | "nama" | "bidang" | "jabatan" | "asal_ppi" | "whatsapp"> & { foto: number | null; kunci: string | null };

export type Pengumuman = { id: string; judul: string; isi: string; bidang: string | null; penting: boolean; sampai: string | null; penulis: string; dibuat: string };

export type BarisKabar = {
  id: string;
  pada: string;
  peran: Peran;
  asal: string;
  nama: string | null;
  bagian: "tugas" | "proker" | "laporan" | "anggota" | "pengumuman" | "jadwal" | "struktur" | "dokumentasi" | NamaModul;
  aksi: string;
  bidang: string | null;
  rujukan: string | null;
  judul: string;
  isi: string | null;
};

export type Kabar = {
  kabar: BarisKabar[];
  pengumuman: Pengumuman[];
  tenggat: (Pick<Tugas, "id" | "judul" | "bidang" | "penanggung" | "untuk"> & { tenggat: string })[];
  /** Rapat tiga hari ke depan yang tidak ada di kalender. */
  rapat: { id: string; judul: string; bidang: string | null; tanggal: string; jam: string | null; tempat: string | null }[];
  menunggu: { tugas: number; laporan: number; pengajuan: number; instruksi: number; kendala: number; masukan: number };
};

export type Ringkasan = {
  anggota: Record<string, number>;
  tugas: { bidang: string; status: StatusTugas; n: number; telat: number }[];
  berjalan: Tugas[];
  pantauan: Pick<BarisPantauan, "proker" | "baru" | "nama" | "bidang" | "persen" | "status">[];
  laporan: Pick<Laporan, "id" | "judul" | "bidang" | "jenis" | "status" | "diubah">[];
};

export const STATUS_TUGAS: Record<StatusTugas, string> = {
  belum: "Belum dimulai",
  dikerjakan: "Sedang dikerjakan",
  menunggu: "Menunggu persetujuan",
  revisi: "Revisi",
  selesai: "Selesai",
};
export const PRIORITAS: Record<Prioritas, string> = { tinggi: "Tinggi", sedang: "Sedang", rendah: "Rendah" };
export const STATUS_PANTAUAN: Record<StatusPantauan, string> = {
  rencana: "Rencana",
  berjalan: "Berjalan",
  tertunda: "Tertunda",
  selesai: "Selesai",
  batal: "Dibatalkan",
};
export const STATUS_LAPORAN: Record<StatusLaporan, string> = { draf: "Draf", diajukan: "Menunggu diperiksa", revisi: "Perlu revisi", disetujui: "Disetujui" };
export const JENIS_LAPORAN: Record<JenisLaporan, string> = {
  mingguan: "Laporan mingguan",
  bulanan: "Laporan bulanan",
  proker: "Laporan pelaksanaan proker",
  evaluasi: "Evaluasi kegiatan",
};
export const STATUS_ANGGOTA: Record<StatusAnggota, string> = { aktif: "Aktif", nonaktif: "Tidak aktif", alumni: "Alumni" };

export const pilihan = <T extends string>(daftar: Record<T, string>) => (Object.entries(daftar) as [T, string][]).map(([id, nama]) => ({ id, nama }));

// Aturan yang sama dengan database, hanya untuk memilih tombol mana yang ditampilkan.
export const pengelola = (sesi: Sesi, bidang: string | null) =>
  sesi.peran === "direktur" || ((sesi.peran === "kepala" || sesi.peran === "sekretaris") && sesi.asal === bidang);
export const aturTugas = (sesi: Sesi, t: Pick<Tugas, "untuk" | "bidang">) => sesi.peran === "direktur" || (t.untuk === "anggota" && pengelola(sesi, t.bidang));
/** Direktur, atau siapa pun di bidang itu. Dipakai untuk proker dan dokumentasi, yang boleh diubah anggota juga. */
export const sebidang = (sesi: Sesi, bidang: string | null) => pengelola(sesi, bidang) || (sesi.peran === "anggota" && sesi.asal === bidang);
export const lihatSemua = (sesi: Sesi) => sesi.peran === "direktur" || sesi.peran === "bph";

export const tulisSiapa = (s: { peran: Peran; asal: string; nama?: string | null }) => s.nama ?? tulisPeran(s);
/** Misalnya "Aslam (Anggota Bidang Event dan Komunitas)". */
export const tulisPelaku = (s: { peran: Peran; asal: string; nama?: string | null }) => (s.nama ? `${s.nama} (${tulisPeran(s)})` : tulisPeran(s));
export const penerima = (t: Pick<Tugas, "untuk" | "bidang" | "penanggung">) =>
  t.untuk === "kepala" ? `Kepala Bidang ${cariAsal(t.bidang).nama}` : (t.penanggung ?? "Siapa saja di bidang ini");

const samaNama = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** Tugas yang harus dikerjakan orang yang sedang masuk. */
export const tugasku = (sesi: Sesi, t: Tugas) =>
  sesi.peran === "anggota" ? !!t.penanggung && samaNama(t.penanggung, sesi.nama ?? "") : t.untuk === "kepala" && t.bidang === sesi.asal;

const KERJA: Record<string, string> = {
  "tugas tambah": "memberi tugas",
  "tugas ubah": "mengubah tugas",
  "tugas hapus": "menghapus tugas",
  "tugas belum": "mengembalikan ke Belum dimulai:",
  "tugas dikerjakan": "mengerjakan",
  "tugas menunggu": "meminta persetujuan untuk",
  "tugas revisi": "meminta revisi untuk",
  "tugas selesai": "menyelesaikan",
  "tugas progres": "menulis progres",
  "tugas komentar": "mengomentari",
  "proker tambah": "menambah proker",
  "proker ubah": "memperbarui proker",
  "proker hapus": "menghapus proker",
  "proker kembalikan": "mengembalikan proker",
  "struktur tambah": "menambah anggota",
  "struktur ubah": "mengubah data",
  "struktur kembalikan": "mengembalikan data",
  "dokumentasi tambah": "mengunggah dokumentasi",
  "dokumentasi ubah": "mengubah dokumentasi",
  "dokumentasi hapus": "menghapus dokumentasi",
  "laporan diajukan": "mengajukan laporan",
  "laporan revisi": "meminta revisi laporan",
  "laporan disetujui": "menyetujui laporan",
  "laporan hapus": "menghapus laporan",
  "anggota tambah": "mendaftarkan",
  "anggota ubah": "memperbarui data",
  "anggota hapus": "menghapus data",
  "pengumuman tambah": "mengumumkan",
  "pengumuman ubah": "mengubah pengumuman",
  "jadwal tambah": "menambah jadwal",
  "jadwal ubah": "mengubah jadwal",
  "jadwal hapus": "menghapus jadwal",
  "jadwal kembalikan": "mengembalikan jadwal",
};
const AKSI: Record<string, string> = { tambah: "menambah", ubah: "mengubah", hapus: "menghapus", komentar: "mengomentari", sertifikat: "menerbitkan sertifikat untuk" };
export function tulisKerja(k: Pick<BarisKabar, "bagian" | "aksi">) {
  const m = cariModul(k.bagian);
  if (!m) return KERJA[`${k.bagian} ${k.aksi}`] ?? "mengubah";
  if (k.aksi === "tambah" && KERJA_TAMBAH[m.id]) return KERJA_TAMBAH[m.id]!;
  const status = m.status[k.aksi]?.nama.toLowerCase();
  return status ? `menandai ${m.satu} “${status}”:` : `${AKSI[k.aksi] ?? "mengubah"} ${m.satu}`;
}
const KERJA_TAMBAH: Partial<Record<NamaModul, string>> = {
  instruksi: "mengirim instruksi",
  pengajuan: "mengajukan",
  kendala: "melaporkan kendala",
  rapat: "menjadwalkan rapat",
  keputusan: "mencatat keputusan",
  evaluasi: "menulis",
  masukan: "mengirim masukan",
};

/** Halaman tempat sebuah kabar bisa dibuka. */
export function tautanKabar(k: Pick<BarisKabar, "bagian" | "rujukan">) {
  if (k.bagian === "jadwal") return "/kalender";
  if (k.bagian === "struktur" || k.bagian === "dokumentasi") return `/${k.bagian}`;
  const m = cariModul(k.bagian);
  if (m) return `${alamatModul(m.id)}${k.rujukan ? `?buka=${k.rujukan}` : ""}`;
  if (k.bagian === "pengumuman") return "/pengurus/kabar";
  return `/pengurus/${k.bagian}${k.rujukan ? `?buka=${k.rujukan}` : ""}`;
}

export type ProkerPantau = Omit<BarisPantauan, "diubah"> & {
  pic: string;
  /** Prokernya di kalender, untuk nama, tanggal, dan keterangannya. */
  asli: Proker;
};

/** Semua proker dari berkas dan kalender, digabung dengan pantauan yang tersimpan. */
export function gabungPantauan(proker: Proker[], baris: BarisPantauan[]): ProkerPantau[] {
  const tersimpan = new Map(baris.map((b) => [b.proker, b]));
  return proker
    .filter((p) => !p.dariForm)
    .map((p) => {
      const b = tersimpan.get(p.id);
      // Nama, bidang, dan tanggalnya selalu dari kalender, supaya tidak ada dua isi yang berbeda.
      const dariKalender = { nama: p.nama, bidang: p.bidang.slug, mulai: p.tanggalMulai ?? null, selesai: p.tanggalSelesai ?? p.tanggalMulai ?? null, asli: p };
      const pic = p.pic.map((o) => o.nama).join(", ");
      if (b) return { ...b, ...dariKalender, pic: b.penanggung ?? pic };
      return {
        proker: p.id,
        baru: false,
        penanggung: null,
        target: null,
        realisasi: null,
        persen: p.status === "selesai" ? 100 : 0,
        status: p.status,
        ...dariKalender,
        pic,
      };
    });
}

/** Rata-rata progres. Proker yang dibatalkan tidak dihitung. */
export function rataProgres(daftar: Pick<ProkerPantau, "persen" | "status">[]) {
  const dihitung = daftar.filter((p) => p.status !== "batal");
  return dihitung.length ? Math.round(dihitung.reduce((n, p) => n + p.persen, 0) / dihitung.length) : 0;
}

/** Benar kalau teksnya memuat semua kata yang dicari. */
export function cocok(cari: string, ...isi: (string | null | undefined)[]) {
  const teks = isi.join(" ").toLowerCase();
  return cari.toLowerCase().split(/\s+/).every((kata) => teks.includes(kata));
}

export const namaBidang = (slug: string | null) => (slug ? cariAsal(slug).nama : "Seluruh direktorat");
export const tulisPeriode = (l: Pick<Laporan, "mulai" | "selesai">) => tulisAntara(l.mulai, l.selesai);
export const warnaBidang = (slug: string | null): Pick<Bidang, "warna"> => (slug ? cariAsal(slug) : { warna: "var(--utama)" });
