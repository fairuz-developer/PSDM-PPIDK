import { alamatModul, MODUL, type NamaModul } from "./modul";
import type { Peran } from "./tipe";
import type { Sesi } from "./useSesi";

export type Menu = {
  nama: string;
  /** Nama di baris menu, kalau nama lengkapnya terlalu panjang. */
  pendek?: string;
  href: string;
  ikon: string;
  ket: string;
  /** Kosong berarti untuk semua peran selain Administrator. */
  boleh?: (sesi: Sesi) => boolean;
  /** Selalu tampil di baris menu. Yang lain dibuka dari "Semua menu". */
  utama?: true;
};

const untuk =
  (...peran: Peran[]) =>
  (s: Sesi) =>
    peran.includes(s.peran);
const modul = (id: NamaModul, pendek?: string): Menu => {
  const { nama, ikon, ket, boleh } = MODUL[id];
  return { nama, ikon, ket, boleh, href: alamatModul(id), pendek, utama: pendek ? true : undefined };
};
const semua = () => true;

/** Semua halaman Ruang Pengurus, dikelompokkan untuk halaman "Semua menu". */
export const KELOMPOK_MENU: { nama: string; menu: Menu[] }[] = [
  {
    nama: "Setiap hari",
    menu: [
      { nama: "Dashboard", href: "/pengurus", ikon: "papan", ket: "Ringkasan seluruh kegiatan.", boleh: semua, utama: true },
      { nama: "Semua menu", href: "/pengurus/menu", ikon: "menu", ket: "Daftar halaman yang bisa kamu buka.", utama: true },
      { nama: "Kabar", href: "/pengurus/kabar", ikon: "lonceng", ket: "Pengingat, pengumuman, dan siapa melakukan apa.", boleh: semua, utama: true },
      { nama: "Tugas", href: "/pengurus/tugas", ikon: "tugas", ket: "Tugas dari Direktur dan pembagiannya ke anggota.", utama: true },
      { nama: "Proker", href: "/pengurus/proker", ikon: "panji", ket: "Target, realisasi, dan progres setiap proker.", utama: true },
      { nama: "Laporan", href: "/pengurus/laporan", ikon: "laporan", ket: "Laporan mingguan, bulanan, dan pelaksanaan proker.", boleh: untuk("direktur", "bph", "kepala", "sekretaris"), utama: true },
      { nama: "Cara pakai", href: "/panduan", ikon: "buku", ket: "Tutorial bergerak untuk setiap fitur.", boleh: semua },
    ],
  },
  { nama: "Koordinasi", menu: [modul("pengajuan", "Persetujuan"), modul("instruksi"), modul("rapat", "Rapat"), modul("koordinasi"), modul("kendala"), modul("keputusan")] },
  { nama: "Kegiatan dan keuangan", menu: [modul("kegiatan"), modul("keuangan"), modul("anggaran")] },
  { nama: "Kaderisasi", menu: [modul("tahap"), modul("peserta")] },
  { nama: "Event dan komunitas", menu: [modul("komunitas"), modul("mitra")] },
  {
    nama: "Kompetensi dan karir",
    menu: [
      { nama: "Kompetensi anggota", href: "/pengurus/kompetensi", ikon: "toga", ket: "Keahlian, sertifikasi, dan prestasi anggota, bisa dicari.", boleh: untuk("direktur", "kepala", "sekretaris") },
      modul("sertifikasi"),
      modul("mentoring"),
      modul("portofolio"),
      modul("peluang"),
    ],
  },
  {
    nama: "Data dan penilaian",
    menu: [
      { nama: "Kinerja dan analitik", href: "/pengurus/kinerja", ikon: "bintang", ket: "Tugas, laporan, kegiatan, kepuasan peserta, dan beban kerja enam bulan terakhir.", boleh: untuk("direktur", "bph", "kepala", "sekretaris") },
      modul("evaluasi"),
      modul("regenerasi"),
      modul("dokumen"),
      modul("sop"),
      { nama: "Anggota", href: "/pengurus/anggota", ikon: "orang", ket: "Database anggota dan riwayat jabatan.", boleh: untuk("direktur", "kepala", "sekretaris") },
      modul("masukan"),
    ],
  },
  {
    nama: "Akun dan sistem",
    menu: [
      { nama: "Kode masuk", href: "/pengurus/kode", ikon: "kunci", ket: "Kode setiap jabatan, dikirim atau diganti dari sini.", boleh: untuk("direktur", "admin") },
      { nama: "Sistem", href: "/pengurus/sistem", ikon: "perisai", ket: "Siapa yang sedang masuk, catatan aktivitas, dan sisa penyimpanan.", boleh: untuk("direktur", "admin") },
    ],
  },
];
export const SEMUA_MENU = KELOMPOK_MENU.flatMap((k) => k.menu);

export const bolehMenu = (sesi: Sesi, m: Menu) => (m.boleh ? m.boleh(sesi) : sesi.peran !== "admin");
