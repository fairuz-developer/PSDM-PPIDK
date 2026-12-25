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
  logo: string;
  warnaUtama: string;
  warnaSorotan: string;
  warnaLatar: string;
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
  warna: string;
  ikon?: string;
  deskripsi: string;
  tupoksi: string[];
};

export type Sesi = { tanggal: string; judul?: string };

export type DataProker = {
  id: string;
  nama: string;
  bidang: string;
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
  tugas: string[];
  tugasDraf?: boolean;
};

/** Proker yang sudah digabung dengan data bidang dan nama penanggung jawabnya. */
export type Proker = Omit<DataProker, "bidang" | "pic"> & {
  bidang: Bidang;
  pic: { id: string; nama: string }[];
};

/** Satu kotak di kalender. Proker dengan `sesi` menghasilkan beberapa acara. */
export type Acara = {
  kunci: string;
  proker: Proker;
  mulai: string;
  selesai: string;
};
