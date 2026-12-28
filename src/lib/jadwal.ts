import { cariAsal, cariJenis } from "./asal";
import { hariIniKairo } from "./tanggal";
import type { Proker } from "./tipe";

// Jadwal yang ditambahkan pengurus lewat kalender disimpan di Supabase. Skemanya di folder supabase/migrations.
// Kunci di bawah memang boleh dilihat umum: ia hanya bisa membaca jadwal dan memanggil fungsi yang memeriksa kode pengurus.
const ALAMAT = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://jrunfszdexumwxfnthtr.supabase.co";
const KUNCI = "sb_publishable_lxec_nxC__r_ZHB3TF0T0Q_WjB0VkWl";

export type BarisJadwal = {
  id: string;
  nama: string;
  asal: string;
  jenis: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  jam_mulai: string | null;
  jam_selesai: string | null;
  tempat: string | null;
  keterangan: string | null;
  pembuat: string | null;
};

const KOLOM = "id,nama,asal,jenis,tanggal_mulai,tanggal_selesai,jam_mulai,jam_selesai,tempat,keterangan,pembuat";

export async function ambilJadwal(opsi: RequestInit, id?: string): Promise<BarisJadwal[]> {
  const cari = new URLSearchParams({ select: KOLOM, order: "tanggal_mulai,jam_mulai", ...(id && { id: `eq.${id}` }) });
  const jawaban = await fetch(`${ALAMAT}/rest/v1/jadwal?${cari}`, {
    headers: { apikey: KUNCI },
    signal: AbortSignal.timeout(8000),
    ...opsi,
  });
  if (!jawaban.ok) throw new Error(`Jadwal tidak bisa diambil (${jawaban.status}).`);
  return jawaban.json();
}

/** Jadwal untuk halaman yang dibuat server. Kalau Supabase tidak menjawab saat situs tayang, halaman lama tetap dipakai. */
export async function jadwalServer(id?: string): Promise<Proker[]> {
  try {
    return (await ambilJadwal({ next: { revalidate: 60 } }, id)).map(jadiProker);
  } catch (galat) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw galat;
    console.warn("Jadwal dari Supabase dilewati:", galat);
    return [];
  }
}

export function jadiProker(b: BarisJadwal): Proker {
  const hariIni = hariIniKairo();
  const jam = [b.jam_mulai, b.jam_selesai].flatMap((j) => (j ? [j.slice(0, 5)] : [])).join("-");
  return {
    id: b.id,
    nama: b.nama,
    bidang: cariAsal(b.asal),
    jenis: cariJenis(b.jenis),
    deskripsi: b.keterangan ?? "",
    tanggalMulai: b.tanggal_mulai,
    tanggalSelesai: b.tanggal_selesai,
    jam: jam || undefined,
    tempat: b.tempat ?? undefined,
    status: b.tanggal_selesai < hariIni ? "selesai" : b.tanggal_mulai <= hariIni ? "berjalan" : "rencana",
    pic: [],
    dokumentasi: [],
    dariForm: true,
    pembuat: b.pembuat ?? undefined,
  };
}

/** Pesan untuk setiap `galat` yang dikembalikan fungsi di database. */
const PESAN = {
  koneksi: "Tidak bisa terhubung. Cek internetmu, lalu coba lagi.",
  gangguan: "Penyimpanan jadwal sedang bermasalah. Coba lagi beberapa menit lagi.",
  "kode-salah": "Kodenya tidak cocok. Cek lagi pilihan di atas dan kodenya.",
  "akun-salah": "Bidang, nama, atau kodenya tidak cocok. Tulis nama persis seperti saat mendaftar.",
  "kode-bidang-salah": "Kode bidangnya tidak cocok. Cek lagi bidang yang kamu pilih, atau minta kode terbaru ke Direktur.",
  "kode-lemah": "Kode pribadinya belum cukup aman. Pakai minimal 8 karakter dengan huruf dan angka, tanpa namamu, dan jangan sama dengan kode bidang.",
  "kode-kepala-lemah": "Kodenya belum bisa dipakai. Tulis 8 sampai 60 karakter dengan huruf, dan jangan sama dengan kode bidang.",
  "nama-dipakai": "Nama itu dipakai akun lain di bidang ini. Hapus dulu akun yang satunya.",
  "nama-ada": "Nama itu sudah terdaftar di bidang ini. Kalau itu kamu, pilih “Sudah terdaftar”.",
  "kepala-ada": "Bidang ini sudah punya Kepala Bidang. Hubungi Direktur kalau orangnya berganti.",
  "akun-tidak-lengkap": "Nama harus 3 sampai 80 huruf, dan jabatannya harus dipilih.",
  "akun-tidak-ada": "Akun ini sudah dihapus. Muat ulang halamannya.",
  "bidang-penuh": "Bidang ini sudah punya terlalu banyak akun. Minta Direktur menghapus yang tidak dipakai.",
  "terlalu-sering": "Terlalu banyak percobaan. Coba lagi 15 menit lagi.",
  "sesi-habis": "Kamu perlu masuk lagi.",
  "bukan-hak": "Kamu hanya bisa menambah jadwal untuk bidangmu sendiri.",
  "tidak-ada": "Jadwal ini sudah dihapus, atau kamu tidak berhak mengelolanya.",
  "isian-salah": "Ada isian yang tidak bisa disimpan. Cek lagi tanggal dan jamnya.",
  penuh: "Tempat penyimpanan jadwal sudah penuh. Hapus dulu jadwal yang lama.",
};

export type Galat = keyof typeof PESAN;
export const tulisGalat = (galat: Galat) => PESAN[galat] ?? PESAN.gangguan;

/** Memanggil satu fungsi di database. Hasilnya isi jawaban, atau { galat } kalau ditolak. */
export async function panggil<T extends object>(fungsi: string, isi: object): Promise<(T & { galat?: undefined }) | { galat: Galat }> {
  try {
    const jawaban = await fetch(`${ALAMAT}/rest/v1/rpc/${fungsi}`, {
      method: "POST",
      headers: { apikey: KUNCI, "Content-Type": "application/json" },
      body: JSON.stringify(isi),
      signal: AbortSignal.timeout(15000),
    });
    return jawaban.ok ? await jawaban.json() : { galat: "gangguan" };
  } catch {
    return { galat: "koneksi" };
  }
}
