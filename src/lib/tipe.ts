export type Status = "rencana" | "berjalan" | "selesai";

export type Situs = {
  nama: string;
  /** `nama` yang dipotong per baris untuk judul besar di Beranda. */
  judulBeranda: string[];
  namaPendek: string;
  organisasi: string;
  organisasiLengkap: string;
  periode: string;
  tagline: string;
  /** Tulisan berjalan di Beranda. */
  sambutan: string;
  /** Jam yang tampil di Beranda. `zona` memakai nama IANA, misalnya "Africa/Cairo". */
  jamNegara: { negara: string; zona: string; siapa: string }[];
  logo: string;
  warnaUtama: string;
  warnaSorotan: string;
  warnaLatar: string;
  /** Warna jadwal yang dibuat Direktur di kalender. */
  warnaDirektur: string;
  /** Warna jadwal dari Badan Pengurus Harian. */
  warnaBph: string;
  kontak: { email: string; instagram: string };
};

export type Tentang = {
  /** Paragraf pertama dan kedua dari deskripsi direktorat. */
  pengantar: string;
  fokus: string;
  /** Profil PPIDK Timtengka, satu isi per paragraf. */
  profil: string[];
  visi: string;
  misi: string[];
  programUnggulan: { nama: string; ikon?: string; deskripsi: string; fokus?: string[] }[];
};

export type Bidang = {
  slug: string;
  nama: string;
  /** Dipakai di tombol yang sempit. */
  namaPendek?: string;
  warna: string;
  ikon?: string;
  deskripsi: string;
  tupoksi: string[];
};

export type JenisAcara = { id: string; nama: string };

/** Peran yang dipilih saat masuk. Daftarnya harus sama dengan yang diizinkan di supabase/migrations. */
export type Peran = "direktur" | "bph" | "kepala" | "sekretaris" | "anggota" | "admin";

export type Sesi = { tanggal: string; judul?: string };

export type DataProker = {
  id: string;
  nama: string;
  bidang: string;
  /** `id` di jenis-acara.json. */
  jenis?: string;
  deskripsi: string;
  tanggalMulai?: string;
  tanggalSelesai?: string;
  jam?: string;
  tempat?: string;
  status: Status;
  pic?: string[];
  sesi?: Sesi[];
  /** "proker": nama dan tanggalnya contoh. "tanggal": hanya tanggalnya yang contoh. */
  contoh?: "proker" | "tanggal";
};

export type Pengurus = {
  id: string;
  nama: string;
  jabatan: string;
  bidang?: string;
  asalPPI: string;
  foto?: string;
  /** Nomor WhatsApp dengan kode negara, misalnya "+62 812-3456-7890". */
  whatsapp?: string;
  tugas: string[];
  tugasDraf?: boolean;
};

/** Pengurus yang datanya sudah digabung dengan yang diisi di website. */
export type Orang = Pengurus & {
  /** Kodenya di database. Kosong kalau hanya ada di struktur.json. */
  data?: string;
  /** Berganti setiap fotonya diperbarui. Kosong kalau belum ada foto. */
  versi?: number | null;
};

export type Struktur = { direktur: Orang; bidang: { bidang: Bidang; kabid: Orang; anggota: Orang[] }[] };

/** Proker yang sudah digabung dengan data bidang dan nama penanggung jawabnya. */
export type Proker = Omit<DataProker, "bidang" | "pic" | "jenis"> & {
  /** Asal jadwalnya. Untuk jadwal dari Direktur dan BPH, isinya dari lib/asal.ts. */
  bidang: Bidang;
  jenis?: JenisAcara;
  pic: { id: string; nama: string }[];
  /** Dokumentasi yang sudah ada, untuk tautan ke halaman Dokumentasi. */
  dokumentasi: { tanggal: string; jangkar: string }[];
  /** Ditambahkan lewat kalender, bukan dari proker.json. */
  dariForm?: boolean;
};

export type FotoKegiatan = { berkas: string; keterangan: string };

export type DataDokumentasi = {
  /** `id` proker di proker.json. */
  proker: string;
  /** Tanggal pertemuan yang didokumentasikan. Kalau kosong, dipakai tanggal selesai prokernya. */
  tanggal?: string;
  ringkasan: string;
  foto?: FotoKegiatan[];
  materi?: { nama: string; tautan: string }[];
};

/** Satu kotak di kalender. Proker dengan `sesi` menghasilkan beberapa acara. */
export type Acara = {
  kunci: string;
  proker: Proker;
  mulai: string;
  selesai: string;
};
