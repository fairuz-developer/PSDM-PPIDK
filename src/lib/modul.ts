import { namaBulan, tulisTanggal } from "./tanggal";
import type { Peran } from "./tipe";
import type { Sesi } from "./useSesi";

// Isi setiap modul Ruang Pengurus: nama, isian, dan statusnya.
// Siapa boleh melihat dan mengubahnya ditentukan rahasia.jenis di supabase/migrations. Kalau menambah isian, tambahkan juga di kolomnya di sana.

export type NamaModul =
  | "instruksi"
  | "keputusan"
  | "pengajuan"
  | "kendala"
  | "koordinasi"
  | "rapat"
  | "dokumen"
  | "sop"
  | "evaluasi"
  | "kegiatan"
  | "tahap"
  | "peserta"
  | "komunitas"
  | "mitra"
  | "peluang"
  | "sertifikasi"
  | "mentoring"
  | "portofolio"
  | "keuangan"
  | "anggaran"
  | "regenerasi"
  | "masukan";

export type Data = {
  id: string;
  jenis: NamaModul;
  nomor: number | null;
  /** Kosong berarti seluruh direktorat. */
  bidang: string | null;
  /** Bidang lain yang ikut melihat dan berkomentar. */
  terlibat: string[];
  judul: string;
  status: string;
  tanggal: string | null;
  selesai: string | null;
  jumlah: number | null;
  orang: string | null;
  nama_orang: string | null;
  /** Bisa dilihat anggota, yang masuk tanpa kode. */
  umum: boolean;
  isi: Record<string, unknown>;
  pembuat: { peran?: Peran; asal?: string; nama?: string };
  dibuat: string;
  diubah: string;
  komentar: number;
  berkas: number;
  hadir: { semua: number; hadir: number; nilai?: number | null } | null;
  survei: { n: number; rata: number | null } | null;
};

export type StatusHadir = "terdaftar" | "hadir" | "izin" | "sakit" | "alpa";
export const STATUS_HADIR: Record<StatusHadir, string> = { terdaftar: "Belum dicatat", hadir: "Hadir", izin: "Izin", sakit: "Sakit", alpa: "Tanpa kabar" };

export type Hadir = {
  id: string;
  nama: string;
  status: StatusHadir;
  peserta?: string | null;
  anggota?: string | null;
  kontak?: string | null;
  asal?: string | null;
  nilai?: number | null;
  catatan?: string | null;
  mandiri?: boolean;
};

export type Sertifikat = { kode: string; nama: string; sebagai: string; kegiatan: string; bidang: string | null; mulai: string; selesai: string | null; penerbit: "direktur" | "kepala"; dibuat: string };

export type Pilihan = Record<string, string>;

export type Isian = {
  /** Kolom di tabel kalau termasuk KOLOM_DATA, selain itu di dalam `isi`. */
  kolom: string;
  nama: string;
  bantuan?: string;
  macam: "teks" | "paragraf" | "tanggal" | "jam" | "angka" | "bulan" | "pilihan" | "tautan" | "orang" | "terlibat" | "centang" | "baris";
  wajib?: boolean;
  pilihan?: Pilihan;
  /** Isi awal untuk data baru. "hari-ini" untuk tanggal. */
  awal?: string;
  /** Isian setiap barisnya, untuk macam "baris". */
  baris?: Isian[];
  tambah?: string;
  /** Judul kecil di atas isian ini, untuk memisahkan formulir yang panjang. */
  bagian?: string;
  /** Saran ketikan dari judul data jenis lain. */
  saran?: NamaModul;
  /** Ditulis di bawah judul kartu. */
  kartu?: boolean;
};

export type Nada = "biasa" | "kuat" | "tenang" | "bahaya";
type Langkah = { ke: string; tombol: string; siapa: "direktur" | "bidang" | "semua"; dari?: string[]; catatan?: true };

export type Modul = {
  id: NamaModul;
  /** Nama menu dan judul halaman. */
  nama: string;
  ikon: string;
  ket: string;
  pengantar: (sesi: Sesi) => string;
  /** Kata bendanya, misalnya "instruksi". */
  satu: string;
  tombol: string;
  tulis: "direktur" | "bidang" | "kepala" | "tidak";
  /** Modul milik satu bidang. */
  hanya?: string;
  /** Boleh dibuat untuk seluruh direktorat, tanpa bidang. */
  tanpaBidang?: true;
  /** Direktur bisa mengirimnya ke beberapa bidang sekaligus. */
  banyakBidang?: true;
  /** Judulnya disusun dari isian lain, jadi tidak ditanyakan. */
  judul: Pick<Isian, "nama" | "bantuan" | "saran"> | ((d: { isi: Record<string, unknown>; tanggal: string | null }, namaOrang: string) => string);
  isian: Isian[];
  status: Record<string, { nama: string; nada: Nada }>;
  /** Tombol pengubah status di halaman detail. */
  langkah?: Langkah[];
  /** Status dipilih di formulir. Kalau tidak, hanya berubah lewat `langkah`. */
  statusBebas?: true;
  /** Status yang ditampilkan lebih dulu saat halaman dibuka. */
  saring?: string;
  /** Kolom pilihan yang menjadi saringan tambahan. */
  saringKolom?: string;
  kelompok?: { nama: string; kolom: string };
  /** Tulisan untuk centang "umum". Kosong berarti tidak pernah terlihat anggota. */
  umum?: { nama: string; bantuan: string };
  urut?: "mendatang" | "urutan" | "judul";
  boleh: (sesi: Sesi) => boolean;
};

const KOLOM_DATA = ["tanggal", "selesai", "jumlah", "orang", "terlibat"];
export const kolomData = (kolom: string) => KOLOM_DATA.includes(kolom);

const bidangnya = (s: Sesi) => s.peran === "kepala" || s.peran === "sekretaris";
const bukanAnggota = (s: Sesi) => s.peran === "direktur" || s.peran === "bph" || bidangnya(s);
const semuaOrang = (s: Sesi) => s.peran !== "admin";
const milik = (bidang: string) => (s: Sesi) => s.peran === "direktur" || (bidangnya(s) && s.asal === bidang);

const UMUM = { nama: "Boleh dilihat anggota", bantuan: "Anggota masuk tanpa kode, jadi anggap isinya terbuka untuk umum." };
const TAUTAN: Isian = { kolom: "tautan", nama: "Tautan", macam: "tautan", bantuan: "Misalnya berkas di Google Drive. Pastikan yang perlu membukanya sudah diberi izin." };
export const MATA_UANG: Pilihan = { IDR: "Rupiah (IDR)", USD: "Dolar AS (USD)", EGP: "Pound Mesir (EGP)", MAD: "Dirham Maroko (MAD)", YER: "Rial Yaman (YER)", LYD: "Dinar Libya (LYD)" };

const DAFTAR: Modul[] = [
  {
    id: "instruksi",
    nama: "Instruksi Direktur",
    ikon: "panah",
    ket: "Instruksi resmi ke Kepala Bidang, dari dikirim sampai selesai.",
    pengantar: (s) => (s.peran === "direktur" ? "Kirim instruksi resmi ke satu bidang atau lebih, lalu ikuti pelaksanaannya." : "Instruksi resmi dari Direktur untuk bidangmu. Tandai kalau sudah diterima, dikerjakan, dan selesai."),
    satu: "instruksi",
    tombol: "Kirim instruksi",
    tulis: "direktur",
    banyakBidang: true,
    judul: { nama: "Judul instruksi" },
    isian: [
      { kolom: "uraian", nama: "Isi instruksi", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "prioritas", nama: "Prioritas", macam: "pilihan", pilihan: { tinggi: "Tinggi", sedang: "Sedang", rendah: "Rendah" }, awal: "sedang" },
      { kolom: "selesai", nama: "Tenggat", macam: "tanggal" },
      TAUTAN,
    ],
    status: { terkirim: { nama: "Belum dibaca", nada: "bahaya" }, diterima: { nama: "Diterima", nada: "biasa" }, dikerjakan: { nama: "Dikerjakan", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" } },
    langkah: [
      { ke: "diterima", tombol: "Tandai diterima", siapa: "bidang", dari: ["terkirim"] },
      { ke: "dikerjakan", tombol: "Mulai kerjakan", siapa: "bidang", dari: ["terkirim", "diterima"] },
      { ke: "selesai", tombol: "Tandai selesai", siapa: "semua", dari: ["diterima", "dikerjakan"] },
      { ke: "dikerjakan", tombol: "Minta dilanjutkan", siapa: "direktur", dari: ["selesai"] },
    ],
    saringKolom: "prioritas",
    boleh: bukanAnggota,
  },
  {
    id: "pengajuan",
    nama: "Pusat persetujuan",
    ikon: "laporan",
    ket: "Proposal, program kerja, laporan, dan tugas yang menunggu disetujui.",
    pengantar: (s) =>
      s.peran === "direktur" ? "Semua yang menunggu keputusanmu ada di sini." : s.peran === "bph" ? "Proposal dan program kerja yang sudah disetujui Direktur." : "Ajukan proposal dan program kerja bidangmu, lalu lihat hasil pemeriksaannya.",
    satu: "pengajuan",
    tombol: "Ajukan",
    tulis: "kepala",
    judul: { nama: "Judul" },
    isian: [
      { kolom: "macam", nama: "Yang diajukan", macam: "pilihan", wajib: true, pilihan: { proposal: "Proposal kegiatan", proker: "Program kerja baru" }, awal: "proposal", bantuan: "Program kerja yang disetujui langsung masuk ke halaman Proker.", kartu: true },
      { kolom: "latar", nama: "Latar belakang", macam: "paragraf" },
      { kolom: "tujuan", nama: "Tujuan dan target", macam: "paragraf", wajib: true },
      { kolom: "rencana", nama: "Rencana pelaksanaan", macam: "paragraf", bantuan: "Bentuk kegiatan, sasaran peserta, dan pembagian kerjanya." },
      { kolom: "tanggal", nama: "Mulai", macam: "tanggal" },
      { kolom: "selesai", nama: "Selesai", macam: "tanggal" },
      { kolom: "jumlah", nama: "Anggaran yang diajukan", macam: "angka" },
      { kolom: "mata_uang", nama: "Mata uang", macam: "pilihan", pilihan: MATA_UANG, awal: "IDR" },
      TAUTAN,
    ],
    status: { diajukan: { nama: "Menunggu diperiksa", nada: "kuat" }, revisi: { nama: "Perlu revisi", nada: "bahaya" }, disetujui: { nama: "Disetujui", nada: "tenang" }, ditolak: { nama: "Ditolak", nada: "tenang" } },
    langkah: [
      { ke: "disetujui", tombol: "Setujui", siapa: "direktur", dari: ["diajukan", "revisi"] },
      { ke: "revisi", tombol: "Minta revisi", siapa: "direktur", dari: ["diajukan"], catatan: true },
      { ke: "ditolak", tombol: "Tolak", siapa: "direktur", dari: ["diajukan", "revisi"], catatan: true },
      { ke: "diajukan", tombol: "Buka lagi", siapa: "direktur", dari: ["disetujui", "ditolak"] },
    ],
    saringKolom: "macam",
    boleh: bukanAnggota,
  },
  {
    id: "kendala",
    nama: "Kendala",
    ikon: "lonceng",
    ket: "Hambatan bidang yang perlu diketahui atau dibantu Direktur.",
    pengantar: (s) => (bidangnya(s) ? "Laporkan hambatan bidangmu, supaya Direktur bisa membantu." : "Hambatan yang dilaporkan setiap bidang dan penanganannya."),
    satu: "kendala",
    tombol: "Laporkan kendala",
    tulis: "kepala",
    judul: { nama: "Kendalanya apa" },
    isian: [
      { kolom: "uraian", nama: "Penjelasan", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "dampak", nama: "Dampaknya", macam: "paragraf", bantuan: "Apa yang terhambat, dan sampai kapan masih bisa ditunggu." },
      { kolom: "usulan", nama: "Bantuan yang diharapkan", macam: "paragraf" },
      TAUTAN,
    ],
    status: { terbuka: { nama: "Belum ditangani", nada: "bahaya" }, ditangani: { nama: "Sedang ditangani", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" } },
    langkah: [
      { ke: "ditangani", tombol: "Tangani", siapa: "direktur", dari: ["terbuka"] },
      { ke: "selesai", tombol: "Tandai selesai", siapa: "semua", dari: ["terbuka", "ditangani"] },
      { ke: "terbuka", tombol: "Buka lagi", siapa: "semua", dari: ["selesai"] },
    ],
    boleh: bukanAnggota,
  },
  {
    id: "koordinasi",
    nama: "Kerja lintas bidang",
    ikon: "jembatan",
    ket: "Program yang dikerjakan lebih dari satu bidang.",
    pengantar: () => "Program yang melibatkan lebih dari satu bidang, dengan pembagian kerjanya. Semua bidang yang terlibat bisa berkomentar.",
    satu: "kerja lintas bidang",
    tombol: "Tambah program",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Nama program" },
    isian: [
      { kolom: "terlibat", nama: "Bidang yang ikut", macam: "terlibat", wajib: true },
      { kolom: "tujuan", nama: "Tujuan", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "tanggal", nama: "Mulai", macam: "tanggal" },
      { kolom: "selesai", nama: "Selesai", macam: "tanggal" },
      {
        kolom: "pembagian",
        nama: "Pembagian kerja",
        macam: "baris",
        tambah: "Tambah bagian",
        baris: [
          { kolom: "tugas", nama: "Yang dikerjakan", macam: "teks", wajib: true },
          { kolom: "pj", nama: "Bidang atau orang", macam: "teks" },
          { kolom: "tenggat", nama: "Tenggat", macam: "tanggal" },
        ],
      },
      TAUTAN,
    ],
    status: { rencana: { nama: "Rencana", nada: "biasa" }, berjalan: { nama: "Berjalan", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" }, batal: { nama: "Dibatalkan", nada: "tenang" } },
    statusBebas: true,
    umum: UMUM,
    boleh: semuaOrang,
  },
  {
    id: "rapat",
    nama: "Rapat dan notulensi",
    ikon: "kalender",
    ket: "Jadwal, peserta, agenda, notulensi, keputusan, dan tindak lanjutnya.",
    pengantar: (s) => (s.peran === "anggota" ? "Rapat yang dibuka untuk anggota." : "Jadwalkan rapat, catat yang hadir, lalu tulis notulensi dan siapa yang mengerjakan setiap keputusan."),
    satu: "rapat",
    tombol: "Jadwalkan rapat",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Nama rapat" },
    isian: [
      { kolom: "terlibat", nama: "Bidang lain yang diundang", macam: "terlibat" },
      { kolom: "tanggal", nama: "Tanggal", macam: "tanggal", wajib: true },
      { kolom: "jam", nama: "Jam mulai, waktu Kairo", macam: "jam", wajib: true },
      { kolom: "jam_selesai", nama: "Jam selesai", macam: "jam" },
      { kolom: "tempat", nama: "Tempat", macam: "teks", bantuan: "Nama tempat atau aplikasi yang dipakai.", kartu: true },
      { kolom: "agenda", nama: "Agenda pembahasan", macam: "paragraf" },
      { kolom: "tautan", nama: "Tautan rapat", macam: "tautan" },
      { kolom: "kalender", nama: "Tampilkan di kalender", macam: "centang", bantuan: "Kalendernya terbuka untuk umum. Yang tampil hanya nama, waktu, dan tempatnya." },
      { kolom: "notulensi", nama: "Notulensi", macam: "paragraf", bagian: "Diisi setelah rapat" },
      {
        kolom: "putusan",
        nama: "Keputusan dan tindak lanjut",
        macam: "baris",
        tambah: "Tambah keputusan",
        baris: [
          { kolom: "putusan", nama: "Keputusan", macam: "teks", wajib: true },
          { kolom: "lanjut", nama: "Tindak lanjut", macam: "teks" },
          { kolom: "pj", nama: "Penanggung jawab", macam: "teks" },
          { kolom: "tenggat", nama: "Tenggat", macam: "tanggal" },
        ],
      },
    ],
    status: { terjadwal: { nama: "Terjadwal", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" }, batal: { nama: "Dibatalkan", nada: "tenang" } },
    statusBebas: true,
    urut: "mendatang",
    umum: UMUM,
    boleh: semuaOrang,
  },
  {
    id: "keputusan",
    nama: "Keputusan Direktur",
    ikon: "panji",
    ket: "Catatan keputusan resmi, bernomor dan bisa dicari.",
    pengantar: (s) => (s.peran === "direktur" ? "Catat keputusan resmi, supaya mudah dirujuk kapan saja." : "Keputusan resmi Direktur yang berlaku untukmu."),
    satu: "keputusan",
    tombol: "Catat keputusan",
    tulis: "direktur",
    tanpaBidang: true,
    judul: { nama: "Tentang" },
    isian: [
      { kolom: "tanggal", nama: "Tanggal ditetapkan", macam: "tanggal", wajib: true, awal: "hari-ini" },
      { kolom: "uraian", nama: "Isi keputusan", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "latar", nama: "Pertimbangan", macam: "paragraf" },
      TAUTAN,
    ],
    status: { berlaku: { nama: "Berlaku", nada: "kuat" }, dicabut: { nama: "Dicabut", nada: "tenang" } },
    statusBebas: true,
    umum: UMUM,
    boleh: semuaOrang,
  },
  {
    id: "dokumen",
    nama: "Arsip dokumen",
    ikon: "laporan",
    ket: "Proposal, surat, laporan, notulensi, dan dokumen administrasi.",
    pengantar: (s) => (s.peran === "anggota" ? "Dokumen yang dibuka untuk anggota." : "Simpan berkasnya di sini, atau tulis tautannya. Setiap bidang hanya melihat dokumennya sendiri dan dokumen direktorat."),
    satu: "dokumen",
    tombol: "Tambah dokumen",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Nama dokumen" },
    isian: [
      {
        kolom: "kategori",
        nama: "Kategori",
        macam: "pilihan",
        wajib: true,
        pilihan: { proposal: "Proposal", masuk: "Surat masuk", keluar: "Surat keluar", laporan: "Laporan kegiatan", notulensi: "Notulensi rapat", administrasi: "Dokumen administrasi", lainnya: "Lainnya" },
        kartu: true,
      },
      { kolom: "tanggal", nama: "Tanggal dokumen", macam: "tanggal", awal: "hari-ini" },
      { kolom: "nomor_surat", nama: "Nomor surat", macam: "teks", kartu: true },
      { kolom: "pihak", nama: "Dari atau untuk", macam: "teks", kartu: true },
      { kolom: "uraian", nama: "Keterangan", macam: "paragraf" },
      TAUTAN,
    ],
    status: { berlaku: { nama: "Berlaku", nada: "biasa" }, lama: { nama: "Versi lama", nada: "tenang" } },
    statusBebas: true,
    saringKolom: "kategori",
    kelompok: { nama: "bidang", kolom: "bidang" },
    umum: UMUM,
    boleh: semuaOrang,
  },
  {
    id: "sop",
    nama: "SOP dan pedoman",
    ikon: "tugas",
    ket: "Cara kerja yang disepakati, langkah demi langkah.",
    pengantar: () => "Cara kerja yang disepakati, supaya siapa pun bisa mengikutinya.",
    satu: "pedoman",
    tombol: "Tulis pedoman",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Nama pedoman" },
    isian: [
      { kolom: "uraian", nama: "Untuk apa dan kapan dipakai", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "langkah", nama: "Langkah-langkah", macam: "paragraf", wajib: true, bantuan: "Satu langkah per baris." },
      { kolom: "tanggal", nama: "Berlaku sejak", macam: "tanggal", awal: "hari-ini" },
      TAUTAN,
    ],
    status: { berlaku: { nama: "Berlaku", nada: "biasa" }, lama: { nama: "Tidak dipakai lagi", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    kelompok: { nama: "bidang", kolom: "bidang" },
    umum: UMUM,
    boleh: semuaOrang,
  },
  {
    id: "evaluasi",
    nama: "Evaluasi bulanan",
    ikon: "bintang",
    ket: "Penilaian Direktur untuk kinerja setiap bidang, sebulan sekali.",
    pengantar: (s) => (s.peran === "direktur" ? "Nilai kinerja setiap bidang sebulan sekali. Hanya bidangnya sendiri yang bisa membacanya." : "Evaluasi Direktur untuk bidangmu. Bidang lain tidak bisa membacanya."),
    satu: "evaluasi",
    tombol: "Tulis evaluasi",
    tulis: "direktur",
    judul: (d) => `Evaluasi ${d.tanggal ? namaBulan(d.tanggal.slice(0, 7)) : ""}`,
    isian: [
      { kolom: "tanggal", nama: "Bulan", macam: "bulan", wajib: true },
      { kolom: "nilai", nama: "Penilaian", macam: "pilihan", wajib: true, pilihan: { "5": "5, sangat baik", "4": "4, baik", "3": "3, cukup", "2": "2, kurang", "1": "1, sangat kurang" }, kartu: true },
      { kolom: "baik", nama: "Yang sudah baik", macam: "paragraf", wajib: true },
      { kolom: "perbaiki", nama: "Yang perlu diperbaiki", macam: "paragraf" },
      { kolom: "target", nama: "Target bulan berikutnya", macam: "paragraf" },
    ],
    status: { terkirim: { nama: "Terkirim", nada: "biasa" } },
    boleh: (s) => s.peran === "direktur" || bidangnya(s),
  },
  {
    id: "kegiatan",
    nama: "Kegiatan dan pelatihan",
    ikon: "kalender",
    ket: "Event, kelas, dan pelatihan: pendaftaran, presensi, nilai, survei, dan sertifikat.",
    pengantar: (s) => (s.peran === "anggota" ? "Kegiatan yang dibuka untuk umum." : "Atur satu kegiatan dari pendaftaran sampai sertifikatnya."),
    satu: "kegiatan",
    tombol: "Tambah kegiatan",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Nama kegiatan" },
    isian: [
      { kolom: "terlibat", nama: "Bidang lain yang ikut", macam: "terlibat" },
      { kolom: "tanggal", nama: "Mulai", macam: "tanggal" },
      { kolom: "selesai", nama: "Selesai", macam: "tanggal", bantuan: "Kosongkan kalau hanya sehari." },
      { kolom: "jam", nama: "Jam mulai, waktu Kairo", macam: "jam" },
      { kolom: "jam_selesai", nama: "Jam selesai", macam: "jam" },
      { kolom: "tempat", nama: "Tempat", macam: "teks", kartu: true },
      { kolom: "pemateri", nama: "Pemateri", macam: "teks" },
      { kolom: "uraian", nama: "Penjelasan", macam: "paragraf", bantuan: "Ditampilkan di halaman pendaftaran." },
      { kolom: "kalender", nama: "Tampilkan di kalender", macam: "centang", bantuan: "Yang tampil hanya nama, waktu, dan tempatnya." },
      { kolom: "daftar", nama: "Buka pendaftaran", macam: "centang", bagian: "Pendaftaran dan survei", bantuan: "Orang bisa mendaftar sendiri di halaman Kegiatan, sampai kegiatannya selesai." },
      { kolom: "kuota", nama: "Batas peserta", macam: "angka", bantuan: "Kosongkan kalau tidak dibatasi." },
      { kolom: "survei", nama: "Buka survei kepuasan", macam: "centang", bantuan: "Nilai dan pesan peserta masuk tanpa nama." },
      { kolom: "evaluasi", nama: "Evaluasi kegiatan", macam: "paragraf", bagian: "Diisi setelah kegiatan", bantuan: "Tidak terlihat oleh anggota dan pengunjung." },
      TAUTAN,
    ],
    status: { rencana: { nama: "Rencana", nada: "biasa" }, berjalan: { nama: "Berjalan", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" }, batal: { nama: "Dibatalkan", nada: "tenang" } },
    statusBebas: true,
    urut: "mendatang",
    umum: { nama: "Tampilkan di halaman Kegiatan", bantuan: "Harus dicentang supaya pendaftaran dan surveinya bisa dibuka orang luar." },
    boleh: semuaOrang,
  },
  {
    id: "tahap",
    nama: "Kurikulum kaderisasi",
    ikon: "tunas",
    ket: "Tahapan kaderisasi, materi, dan syarat lulusnya.",
    pengantar: () => "Tahapan kaderisasi dari yang pertama, dengan materi dan syarat lulusnya. Anggota Bidang Kaderisasi juga bisa membacanya.",
    satu: "tahap",
    tombol: "Tambah tahap",
    tulis: "bidang",
    hanya: "kaderisasi",
    judul: { nama: "Nama tahap" },
    isian: [
      { kolom: "urutan", nama: "Urutan", macam: "angka", wajib: true },
      { kolom: "tujuan", nama: "Tujuan", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "materi", nama: "Materi", macam: "paragraf", bantuan: "Satu materi per baris." },
      { kolom: "kelulusan", nama: "Syarat lulus", macam: "paragraf" },
      TAUTAN,
    ],
    status: { berlaku: { nama: "Berlaku", nada: "biasa" }, lama: { nama: "Tidak dipakai lagi", nada: "tenang" } },
    statusBebas: true,
    urut: "urutan",
    boleh: (s) => s.peran === "direktur" || s.peran === "bph" || s.asal === "kaderisasi",
  },
  {
    id: "peserta",
    nama: "Peserta dan alumni kaderisasi",
    ikon: "orang",
    ket: "Perkembangan, kehadiran, dan nilai setiap peserta sampai menjadi alumni.",
    pengantar: () => "Perkembangan setiap peserta, dari tahap pertama sampai lulus. Hanya Direktur dan pengurus Bidang Kaderisasi yang bisa membukanya.",
    satu: "peserta",
    tombol: "Tambah peserta",
    tulis: "bidang",
    hanya: "kaderisasi",
    judul: { nama: "Nama lengkap" },
    isian: [
      { kolom: "tahap", nama: "Tahap sekarang", macam: "teks", saran: "tahap", kartu: true },
      { kolom: "angkatan", nama: "Angkatan", macam: "teks", kartu: true },
      { kolom: "asal_ppi", nama: "Asal PPI", macam: "teks", kartu: true },
      { kolom: "studi", nama: "Studi", macam: "teks" },
      { kolom: "kontak", nama: "WhatsApp atau email", macam: "teks" },
      { kolom: "tanggal", nama: "Mulai ikut", macam: "tanggal" },
      { kolom: "selesai", nama: "Lulus", macam: "tanggal" },
      { kolom: "evaluasi", nama: "Catatan perkembangan", macam: "paragraf" },
      { kolom: "kesibukan", nama: "Kegiatan setelah lulus", macam: "paragraf", bantuan: "Untuk alumni." },
    ],
    status: { aktif: { nama: "Peserta aktif", nada: "kuat" }, lulus: { nama: "Alumni", nada: "biasa" }, berhenti: { nama: "Berhenti", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    kelompok: { nama: "tahap", kolom: "tahap" },
    boleh: milik("kaderisasi"),
  },
  {
    id: "komunitas",
    nama: "Database komunitas",
    ikon: "orang",
    ket: "Komunitas pelajar yang dibina atau diajak bekerja sama.",
    pengantar: () => "Komunitas pelajar di kawasan, dengan penanggung jawab dan tautannya.",
    satu: "komunitas",
    tombol: "Tambah komunitas",
    tulis: "bidang",
    hanya: "event-komunitas",
    judul: { nama: "Nama komunitas" },
    isian: [
      { kolom: "uraian", nama: "Tentang komunitas", macam: "paragraf", kartu: true },
      { kolom: "penanggung", nama: "Penanggung jawab", macam: "teks", kartu: true },
      { kolom: "jumlah_anggota", nama: "Jumlah anggota", macam: "angka" },
      TAUTAN,
    ],
    status: { aktif: { nama: "Aktif", nada: "biasa" }, nonaktif: { nama: "Tidak aktif", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    umum: UMUM,
    boleh: (s) => s.peran === "direktur" || s.peran === "bph" || s.asal === "event-komunitas",
  },
  {
    id: "mitra",
    nama: "Mitra dan kolaborasi",
    ikon: "jembatan",
    ket: "Lembaga yang bekerja sama, narahubung, dan bentuk kerja samanya.",
    pengantar: () => "Lembaga yang sedang didekati atau sudah bekerja sama.",
    satu: "mitra",
    tombol: "Tambah mitra",
    tulis: "bidang",
    hanya: "event-komunitas",
    judul: { nama: "Nama mitra" },
    isian: [
      { kolom: "kategori", nama: "Jenis", macam: "pilihan", wajib: true, pilihan: { kampus: "Kampus", organisasi: "Organisasi pelajar", pemerintah: "Lembaga pemerintah", perusahaan: "Perusahaan", media: "Media", lainnya: "Lainnya" }, kartu: true },
      { kolom: "kerja_sama", nama: "Bentuk kerja sama", macam: "paragraf", kartu: true },
      { kolom: "narahubung", nama: "Narahubung", macam: "teks" },
      { kolom: "kontak", nama: "Kontaknya", macam: "teks" },
      { kolom: "tanggal", nama: "Mulai", macam: "tanggal" },
      { kolom: "selesai", nama: "Sampai", macam: "tanggal" },
      TAUTAN,
    ],
    status: { prospek: { nama: "Sedang didekati", nada: "biasa" }, aktif: { nama: "Bekerja sama", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    saringKolom: "kategori",
    boleh: (s) => s.peran === "bph" || milik("event-komunitas")(s),
  },
  {
    id: "peluang",
    nama: "Beasiswa, magang, dan lowongan",
    ikon: "bintang",
    ket: "Peluang yang bisa dibagikan ke halaman umum.",
    pengantar: (s) => (s.peran === "anggota" ? "Peluang yang sedang dibuka." : "Kumpulkan peluang di sini. Yang dicentang tampil di halaman Peluang sampai batas pendaftarannya."),
    satu: "peluang",
    tombol: "Tambah peluang",
    tulis: "bidang",
    hanya: "kompetensi-karir",
    judul: { nama: "Nama peluang" },
    isian: [
      { kolom: "kategori", nama: "Jenis", macam: "pilihan", wajib: true, pilihan: { beasiswa: "Beasiswa", magang: "Magang", lowongan: "Lowongan kerja" }, kartu: true },
      { kolom: "penyelenggara", nama: "Penyelenggara", macam: "teks", wajib: true, kartu: true },
      { kolom: "lokasi", nama: "Lokasi", macam: "teks", kartu: true },
      { kolom: "selesai", nama: "Batas pendaftaran", macam: "tanggal", bantuan: "Setelah tanggal ini, peluangnya hilang sendiri dari halaman umum." },
      { kolom: "uraian", nama: "Penjelasan", macam: "paragraf" },
      { kolom: "syarat", nama: "Syarat", macam: "paragraf", bantuan: "Satu syarat per baris." },
      { kolom: "tautan", nama: "Tautan resmi", macam: "tautan" },
    ],
    status: { buka: { nama: "Dibuka", nada: "kuat" }, tutup: { nama: "Ditutup", nada: "tenang" } },
    statusBebas: true,
    saringKolom: "kategori",
    umum: { nama: "Tampilkan di halaman Peluang", bantuan: "Bisa dilihat semua orang tanpa masuk." },
    boleh: (s) => s.peran === "direktur" || s.peran === "bph" || s.asal === "kompetensi-karir",
  },
  {
    id: "sertifikasi",
    nama: "Sertifikasi anggota",
    ikon: "toga",
    ket: "Sertifikat keahlian yang dimiliki anggota.",
    pengantar: () => "Sertifikat keahlian yang dimiliki anggota, dengan masa berlakunya.",
    satu: "sertifikasi",
    tombol: "Tambah sertifikasi",
    tulis: "bidang",
    hanya: "kompetensi-karir",
    judul: { nama: "Nama sertifikasi" },
    isian: [
      { kolom: "orang", nama: "Pemilik", macam: "orang", wajib: true },
      { kolom: "penerbit", nama: "Penerbit", macam: "teks", wajib: true, kartu: true },
      { kolom: "nomor_sertifikat", nama: "Nomor sertifikat", macam: "teks" },
      { kolom: "tanggal", nama: "Terbit", macam: "tanggal" },
      { kolom: "selesai", nama: "Berlaku sampai", macam: "tanggal", bantuan: "Kosongkan kalau berlaku seterusnya." },
      TAUTAN,
    ],
    status: { berlaku: { nama: "Berlaku", nada: "biasa" }, kedaluwarsa: { nama: "Kedaluwarsa", nada: "tenang" } },
    statusBebas: true,
    boleh: milik("kompetensi-karir"),
  },
  {
    id: "mentoring",
    nama: "Mentoring karier",
    ikon: "toga",
    ket: "Pasangan mentor dan anggota, dengan catatan setiap pertemuan.",
    pengantar: () => "Pasangan mentor dan anggota, dengan catatan setiap pertemuannya.",
    satu: "mentoring",
    tombol: "Tambah mentoring",
    tulis: "bidang",
    hanya: "kompetensi-karir",
    judul: { nama: "Topik" },
    isian: [
      { kolom: "orang", nama: "Anggota yang dibimbing", macam: "orang", wajib: true },
      { kolom: "mentor", nama: "Mentor", macam: "teks", wajib: true, kartu: true },
      { kolom: "tanggal", nama: "Mulai", macam: "tanggal", awal: "hari-ini" },
      { kolom: "selesai", nama: "Selesai", macam: "tanggal" },
      {
        kolom: "pertemuan",
        nama: "Pertemuan",
        macam: "baris",
        tambah: "Tambah pertemuan",
        baris: [
          { kolom: "tanggal", nama: "Tanggal", macam: "tanggal" },
          { kolom: "catatan", nama: "Yang dibahas", macam: "teks", wajib: true },
        ],
      },
      { kolom: "hasil", nama: "Hasil", macam: "paragraf" },
    ],
    status: { berjalan: { nama: "Berjalan", nada: "kuat" }, selesai: { nama: "Selesai", nada: "tenang" }, berhenti: { nama: "Berhenti", nada: "tenang" } },
    statusBebas: true,
    boleh: milik("kompetensi-karir"),
  },
  {
    id: "portofolio",
    nama: "CV dan portofolio",
    ikon: "laporan",
    ket: "Ringkasan, pengalaman, dan CV anggota.",
    pengantar: () => "Ringkasan, pengalaman, dan CV anggota, siap dikirim saat ada peluang yang cocok.",
    satu: "portofolio",
    tombol: "Tambah portofolio",
    tulis: "bidang",
    hanya: "kompetensi-karir",
    judul: (_, orang) => orang,
    isian: [
      { kolom: "orang", nama: "Pemilik", macam: "orang", wajib: true },
      { kolom: "ringkasan", nama: "Ringkasan", macam: "paragraf", wajib: true, kartu: true },
      { kolom: "pendidikan", nama: "Pendidikan", macam: "paragraf", bantuan: "Satu per baris." },
      { kolom: "pengalaman", nama: "Pengalaman", macam: "paragraf", bantuan: "Satu per baris." },
      { kolom: "tautan_cv", nama: "Tautan CV", macam: "tautan" },
      { kolom: "tautan", nama: "Tautan portofolio", macam: "tautan" },
    ],
    status: { aktif: { nama: "Terbaru", nada: "biasa" }, lama: { nama: "Versi lama", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    boleh: milik("kompetensi-karir"),
  },
  {
    id: "keuangan",
    nama: "Keuangan",
    ikon: "uang",
    ket: "Uang masuk dan keluar, saldo, dan sisa anggaran.",
    pengantar: (s) => (s.peran === "direktur" ? "Uang masuk dan keluar seluruh direktorat. Tandai yang buktinya sudah kamu periksa." : s.peran === "bph" ? "Uang masuk dan keluar seluruh direktorat." : "Catat uang masuk dan keluar bidangmu, dengan buktinya."),
    satu: "catatan keuangan",
    tombol: "Catat transaksi",
    tulis: "bidang",
    tanpaBidang: true,
    judul: { nama: "Untuk apa" },
    isian: [
      { kolom: "arah", nama: "Jenis", macam: "pilihan", wajib: true, pilihan: { masuk: "Uang masuk", keluar: "Uang keluar" }, kartu: true },
      { kolom: "jumlah", nama: "Jumlah", macam: "angka", wajib: true },
      { kolom: "mata_uang", nama: "Mata uang", macam: "pilihan", wajib: true, pilihan: MATA_UANG, awal: "IDR" },
      { kolom: "tanggal", nama: "Tanggal", macam: "tanggal", wajib: true, awal: "hari-ini" },
      { kolom: "kategori", nama: "Kategori", macam: "teks", bantuan: "Misalnya konsumsi, cetak, atau iuran.", kartu: true },
      { kolom: "uraian", nama: "Keterangan", macam: "paragraf" },
      { kolom: "tautan", nama: "Tautan bukti", macam: "tautan", bantuan: "Bukti juga bisa dilampirkan setelah catatannya disimpan." },
    ],
    status: { dicatat: { nama: "Belum diperiksa", nada: "biasa" }, diperiksa: { nama: "Sudah diperiksa", nada: "tenang" } },
    langkah: [
      { ke: "diperiksa", tombol: "Tandai sudah diperiksa", siapa: "direktur", dari: ["dicatat"] },
      { ke: "dicatat", tombol: "Buka lagi", siapa: "direktur", dari: ["diperiksa"] },
    ],
    saringKolom: "arah",
    boleh: bukanAnggota,
  },
  {
    id: "anggaran",
    nama: "Anggaran",
    ikon: "uang",
    ket: "Batas pengeluaran setiap bidang, ditetapkan Direktur.",
    pengantar: (s) => (s.peran === "direktur" ? "Tetapkan batas pengeluaran setiap bidang. Sisanya dihitung di halaman Keuangan." : "Batas pengeluaran yang ditetapkan Direktur."),
    satu: "anggaran",
    tombol: "Tetapkan anggaran",
    tulis: "direktur",
    tanpaBidang: true,
    judul: { nama: "Nama anggaran" },
    isian: [
      { kolom: "jumlah", nama: "Jumlah", macam: "angka", wajib: true },
      { kolom: "mata_uang", nama: "Mata uang", macam: "pilihan", wajib: true, pilihan: MATA_UANG, awal: "IDR" },
      { kolom: "tanggal", nama: "Berlaku dari", macam: "tanggal", wajib: true, awal: "hari-ini" },
      { kolom: "selesai", nama: "Sampai", macam: "tanggal", wajib: true },
      { kolom: "uraian", nama: "Keterangan", macam: "paragraf" },
    ],
    status: { berlaku: { nama: "Berlaku", nada: "biasa" }, lama: { nama: "Tidak berlaku", nada: "tenang" } },
    statusBebas: true,
    boleh: bukanAnggota,
  },
  {
    id: "regenerasi",
    nama: "Regenerasi kepemimpinan",
    ikon: "tunas",
    ket: "Anggota yang disiapkan untuk memimpin periode berikutnya.",
    pengantar: (s) => (s.peran === "direktur" ? "Anggota yang disiapkan untuk memimpin. Catatanmu tanpa bidang hanya terlihat olehmu." : "Anggota bidangmu yang disiapkan untuk memimpin. Hanya Direktur, Kepala, dan Sekretaris bidangmu yang bisa membacanya."),
    satu: "calon penerus",
    tombol: "Tambah calon",
    tulis: "bidang",
    tanpaBidang: true,
    judul: (_, orang) => orang,
    isian: [
      { kolom: "orang", nama: "Anggota", macam: "orang", wajib: true },
      { kolom: "jabatan_tujuan", nama: "Disiapkan untuk", macam: "teks", wajib: true, kartu: true },
      { kolom: "kesiapan", nama: "Kesiapan", macam: "pilihan", wajib: true, pilihan: { siap: "Siap sekarang", setahun: "Siap dalam setahun", lama: "Perlu lebih dari setahun" }, kartu: true },
      { kolom: "kekuatan", nama: "Kekuatan", macam: "paragraf" },
      { kolom: "pengembangan", nama: "Yang perlu dikembangkan", macam: "paragraf" },
      { kolom: "pendamping", nama: "Pendamping", macam: "teks" },
    ],
    status: { dibina: { nama: "Dibina", nada: "kuat" }, siap: { nama: "Siap", nada: "biasa" }, selesai: { nama: "Selesai", nada: "tenang" } },
    statusBebas: true,
    urut: "judul",
    saringKolom: "kesiapan",
    boleh: (s) => s.peran === "direktur" || bidangnya(s),
  },
  {
    id: "masukan",
    nama: "Masukan anonim",
    ikon: "surat",
    ket: "Kritik dan saran dari halaman Masukan. Hanya kamu yang membacanya.",
    pengantar: () => "Dikirim lewat halaman Masukan tanpa nama. Hanya Direktur yang bisa membacanya.",
    satu: "masukan",
    tombol: "",
    tulis: "tidak",
    judul: { nama: "Isi" },
    isian: [
      { kolom: "kategori", nama: "Jenis", macam: "pilihan", pilihan: { kritik: "Kritik", saran: "Saran", apresiasi: "Apresiasi", pertanyaan: "Pertanyaan" }, kartu: true },
      { kolom: "uraian", nama: "Isi masukan", macam: "paragraf" },
    ],
    status: { baru: { nama: "Belum dibaca", nada: "bahaya" }, dibaca: { nama: "Sudah dibaca", nada: "biasa" }, ditindak: { nama: "Sudah ditindaklanjuti", nada: "tenang" } },
    langkah: [
      { ke: "dibaca", tombol: "Tandai sudah dibaca", siapa: "direktur", dari: ["baru"] },
      { ke: "ditindak", tombol: "Tandai ditindaklanjuti", siapa: "direktur", dari: ["baru", "dibaca"] },
      { ke: "baru", tombol: "Tandai belum dibaca", siapa: "direktur", dari: ["dibaca", "ditindak"] },
    ],
    saringKolom: "kategori",
    boleh: (s) => s.peran === "direktur",
  },
];

export const MODUL = Object.fromEntries(DAFTAR.map((m) => [m.id, m])) as Record<NamaModul, Modul>;
export const cariModul = (id: string): Modul | undefined => (Object.hasOwn(MODUL, id) ? MODUL[id as NamaModul] : undefined);

/** Pengajuan ditampilkan di Pusat persetujuan, bersama laporan dan tugas. */
export const alamatModul = (id: NamaModul) => `/pengurus/${id === "pengajuan" ? "persetujuan" : id}`;

/** Aturan yang sama dengan rahasia.atur_data, hanya untuk memilih tombol. `bidang` kosong berarti bidang mana pun. */
export function bolehTulis(sesi: Sesi, m: Modul) {
  if (m.tulis === "tidak") return false;
  if (sesi.peran === "direktur") return m.tulis !== "kepala";
  return m.tulis !== "direktur" && bidangnya(sesi) && (!m.hanya || m.hanya === sesi.asal);
}

// Isi data ditulis orang lain, jadi bentuknya dipastikan dulu sebelum ditampilkan.
export const teks = (nilai: unknown) => (typeof nilai === "string" ? nilai : typeof nilai === "number" ? String(nilai) : "");
export const daftarBaris = (nilai: unknown): Record<string, string>[] =>
  Array.isArray(nilai) ? nilai.filter((b) => b && typeof b === "object").map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, teks(v)]))) : [];

export function tulisUang(jumlah: number, mataUang: string) {
  const kode = mataUang in MATA_UANG ? mataUang : "IDR";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: kode, currencyDisplay: kode === "IDR" ? "symbol" : "code", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(jumlah);
}

/** Isi satu kolom sebagai teks: nama pilihannya, tanggalnya, atau apa adanya. */
export function tulisIsian(i: Isian, d: Data) {
  const nilai = i.kolom === "tanggal" || i.kolom === "selesai" ? d[i.kolom] : i.kolom === "jumlah" ? d.jumlah : i.kolom === "orang" ? d.nama_orang : i.kolom === "terlibat" ? null : d.isi[i.kolom];
  if (i.kolom === "jumlah") return d.jumlah === null ? "" : tulisUang(d.jumlah, teks(d.isi.mata_uang));
  const isi = teks(nilai);
  if (!isi) return "";
  if (i.macam === "bulan") return namaBulan(isi.slice(0, 7));
  if (i.macam === "tanggal") return tulisTanggal(isi);
  if (i.macam === "pilihan") return i.pilihan![isi] ?? isi;
  return isi;
}

/** Nama kolom untuk riwayat, dari daftar kolom yang dipisah koma. */
export function tulisUbahan(m: Modul, kolom: string) {
  if (kolom.startsWith("lampiran ")) return kolom;
  const nama: Record<string, string> = { judul: typeof m.judul === "function" ? "judul" : m.judul.nama, bidang: "bidang", umum: "siapa yang bisa melihat" };
  for (const i of m.isian) nama[i.kolom] = i.nama;
  return kolom.split(",").map((k) => (nama[k] ?? k).toLowerCase()).join(", ");
}
