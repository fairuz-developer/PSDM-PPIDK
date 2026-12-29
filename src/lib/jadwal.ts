import { cariAsal, cariJenis } from "./asal";
import type { AnggotaPublik } from "./kerja";
import { hariIniKairo } from "./tanggal";
import type { Proker } from "./tipe";

// Jadwal yang ditambahkan dan diubah lewat kalender disimpan di Supabase. Skemanya di folder supabase/migrations.
// Kunci di bawah memang boleh dilihat umum: ia hanya bisa membaca jadwal dan memanggil fungsi yang memeriksa siapa yang masuk.
const ALAMAT = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://jrunfszdexumwxfnthtr.supabase.co";
const KUNCI = "sb_publishable_lxec_nxC__r_ZHB3TF0T0Q_WjB0VkWl";

export type BarisJadwal = {
  id: string;
  nama: string;
  asal: string;
  jenis: string | null;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  /** Tanggal setiap pertemuan, untuk acara yang tidak berturut-turut. */
  pertemuan: string[] | null;
  jam_mulai: string | null;
  jam_selesai: string | null;
  tempat: string | null;
  keterangan: string | null;
  /** `id` di proker.json kalau baris ini menggantikan proker yang ditulis di sana. */
  proker: string | null;
  /** Hanya untuk baris yang punya `proker`: prokernya disembunyikan. */
  dihapus: boolean;
};

const KOLOM = "id,nama,asal,jenis,tanggal_mulai,tanggal_selesai,pertemuan,jam_mulai,jam_selesai,tempat,keterangan,proker,dihapus";

export async function ambilJadwal(opsi: RequestInit): Promise<BarisJadwal[]> {
  const jawaban = await fetch(`${ALAMAT}/rest/v1/jadwal?${new URLSearchParams({ select: KOLOM, order: "tanggal_mulai,jam_mulai" })}`, {
    headers: { apikey: KUNCI },
    signal: AbortSignal.timeout(8000),
    ...opsi,
  });
  if (!jawaban.ok) throw new Error(`Jadwal tidak bisa diambil (${jawaban.status}).`);
  return jawaban.json();
}

/** Untuk halaman yang dibuat server. Kalau Supabase tidak menjawab saat situs tayang, halaman lama tetap dipakai. */
async function ambilServer<T>(janji: Promise<T[]>): Promise<T[]> {
  try {
    return await janji;
  } catch (galat) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw galat;
    console.warn("Data dari Supabase dilewati:", galat);
    return [];
  }
}

export const jadwalServer = () => ambilServer(ambilJadwal({ next: { revalidate: 60 } }));

/** Anggota yang dicentang untuk tampil umum di Ruang Pengurus. */
export const anggotaServer = () =>
  ambilServer<AnggotaPublik>(
    ambilPublik("anggota_publik"),
  );

const ambilPublik = (fungsi: string) =>
  fetch(`${ALAMAT}/rest/v1/rpc/${fungsi}`, { headers: { apikey: KUNCI }, signal: AbortSignal.timeout(8000), next: { revalidate: 60 } }).then((jawaban) => {
    if (!jawaban.ok) throw new Error(`${fungsi} tidak bisa diambil (${jawaban.status}).`);
    return jawaban.json();
  });

/** Kegiatan yang pendaftaran atau surveinya sedang dibuka. */
export type KegiatanPublik = {
  id: string;
  judul: string;
  bidang: string | null;
  tanggal: string | null;
  selesai: string | null;
  status: string;
  jam: string | null;
  jam_selesai: string | null;
  tempat: string | null;
  uraian: string | null;
  pemateri: string | null;
  /** Kosong kalau pesertanya tidak dibatasi. */
  sisa: number | null;
  daftar: boolean;
  survei: boolean;
};
export const kegiatanServer = () => ambilServer<KegiatanPublik>(ambilPublik("kegiatan_publik"));

export type PeluangPublik = {
  id: string;
  judul: string;
  tenggat: string | null;
  kategori: string | null;
  penyelenggara: string | null;
  lokasi: string | null;
  uraian: string | null;
  syarat: string | null;
  tautan: string | null;
};
export const peluangServer = () => ambilServer<PeluangPublik>(ambilPublik("peluang_publik"));

/** Proker dari berkas, dengan perubahan dan jadwal tambahan dari kalender. */
export function gabungJadwal(berkas: Proker[], baris: BarisJadwal[]): Proker[] {
  const ubahan = new Map(baris.map((b) => [b.proker, b]));
  return [
    ...berkas.flatMap((p) => {
      const b = ubahan.get(p.id);
      return b ? (b.dihapus ? [] : [jadiProker(b, p)]) : [p];
    }),
    ...baris.filter((b) => !b.proker).map((b) => jadiProker(b)),
  ];
}

function jadiProker(b: BarisJadwal, berkas?: Proker): Proker {
  const hariIni = hariIniKairo();
  const mulai = b.tanggal_mulai!;
  const selesai = b.tanggal_selesai!;
  return {
    id: berkas?.id ?? b.id,
    nama: b.nama,
    bidang: cariAsal(b.asal),
    jenis: cariJenis(b.jenis!),
    deskripsi: b.keterangan ?? "",
    tanggalMulai: mulai,
    tanggalSelesai: selesai,
    sesi: b.pertemuan?.map((tanggal, i) => ({ tanggal, judul: berkas?.sesi?.[i]?.judul ?? `Pertemuan ${i + 1}` })),
    jam: [b.jam_mulai, b.jam_selesai].flatMap((j) => (j ? [j.slice(0, 5)] : [])).join("-") || undefined,
    tempat: b.tempat ?? undefined,
    status: selesai < hariIni ? "selesai" : mulai <= hariIni ? "berjalan" : "rencana",
    pic: berkas?.pic ?? [],
    dokumentasi: berkas?.dokumentasi ?? [],
    dariForm: !berkas,
  };
}

/** Pesan untuk setiap `galat` yang dikembalikan fungsi di database. */
const PESAN = {
  koneksi: "Tidak bisa terhubung. Cek internetmu, lalu coba lagi.",
  gangguan: "Penyimpanannya sedang bermasalah. Coba lagi beberapa menit lagi.",
  "pilihan-salah": "Pilihannya belum lengkap. Muat ulang halamannya, lalu coba lagi.",
  "kode-salah": "Kodenya tidak cocok. Cek lagi pilihan di atas dan kodenya.",
  "nama-salah": "Tulis namamu, 2 sampai 80 huruf.",
  "kode-lemah": "Kodenya belum bisa dipakai. Tulis 3 sampai 60 karakter dengan huruf. Nomor saja tidak bisa.",
  "kode-direktur-lemah": "Kode Direktur membuka semua kode lain. Tulis minimal 8 karakter dengan huruf dan angka.",
  "kode-admin-lemah": "Kode Administrator bisa membuka semua kode bidang. Tulis minimal 8 karakter dengan huruf.",
  "kode-sama": "Kode Direktur harus berbeda dari kode lainnya.",
  "terlalu-sering": "Terlalu banyak percobaan. Coba lagi nanti.",
  "sesi-habis": "Kamu perlu masuk lagi.",
  "tidak-ada": "Ini tidak ada lagi, mungkin baru saja dihapus. Muat ulang halamannya.",
  "sudah-sama": "Jadwalnya sudah sama seperti sebelum perubahan ini.",
  "isian-salah": "Ada isian yang tidak bisa disimpan. Cek lagi tanggal, jam, dan tautannya.",
  penuh: "Tempat penyimpanannya sudah penuh. Hapus dulu yang lama.",
  "tidak-boleh": "Bagian ini tidak bisa diubah dengan jabatanmu.",
  "perlu-catatan": "Tulis dulu alasannya di catatan.",
  terkunci: "Isinya sudah terkunci, jadi tidak bisa diubah lagi.",
  "laporan-kosong": "Isi dulu kegiatan atau capaiannya, baru laporannya bisa diajukan.",
  "tautan-salah": "Tautannya harus lengkap, diawali https://.",
  "berkas-salah": "Berkasnya harus PDF, Word, Excel, PowerPoint, teks, atau gambar, paling besar 4 MB.",
  "perlu-tanggal": "Isi dulu tanggal kegiatannya, karena tanggal itu ditulis di sertifikat.",
  "pendaftaran-tutup": "Pendaftarannya sudah ditutup.",
  "kursi-habis": "Tempatnya sudah penuh.",
  "kontak-salah": "Tulis nomor WhatsApp atau email yang bisa dihubungi.",
  "sudah-daftar": "Nama dan kontak ini sudah terdaftar.",
  "survei-tutup": "Surveinya sudah ditutup.",
  "masukan-pendek": "Tulis masukannya sedikit lebih panjang, minimal 10 huruf.",
};

export type Galat = keyof typeof PESAN;
export const tulisGalat = (galat: Galat) => PESAN[galat] ?? PESAN.gangguan;

/** Memanggil satu fungsi di database. Hasilnya isi jawaban, atau { galat } kalau ditolak. */
export async function panggil<T extends object>(fungsi: string, isi: object, batas = 15000): Promise<(T & { galat?: undefined }) | { galat: Galat }> {
  try {
    const jawaban = await fetch(`${ALAMAT}/rest/v1/rpc/${fungsi}`, {
      method: "POST",
      headers: { apikey: KUNCI, "Content-Type": "application/json" },
      body: JSON.stringify(isi),
      signal: AbortSignal.timeout(batas),
    });
    return jawaban.ok ? await jawaban.json() : { galat: "gangguan" };
  } catch {
    return { galat: "koneksi" };
  }
}
