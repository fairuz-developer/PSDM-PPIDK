const GAMBAR = {
  panah: "M4 12H20M13.5 5.5L20 12L13.5 18.5",
  serong: "M5.5 18.5L18.5 5.5M8 5.5H18.5V16",
  kiri: "M15 4L7 12L15 20",
  kanan: "M9 4L17 12L9 20",
  tutup: "M5 5L19 19M19 5L5 19",
  bagan: "M9 3H15V8H9ZM2 16H8V21H2ZM16 16H22V21H16ZM12 8V12M5 16V12H19V16",
  tunas: "M12 21V11M12 13C12 8 8 6 4 6C4 11 7 13 12 13ZM12 11C12 6 15 3 20 3C20 8 17 11 12 11Z",
  toga: "M2 9L12 4L22 9L12 14ZM6 11.5V16C9 19 15 19 18 16V11.5M22 9V15",
  orang:
    "M9 4.6A3.4 3.4 0 1 0 9 11.4A3.4 3.4 0 1 0 9 4.6M2.5 20C2.5 13 15.5 13 15.5 20M15.5 4.9A3.4 3.4 0 0 1 15.5 11.2M18 14.6C20.4 15.4 21.5 17.4 21.5 20",
  kalender: "M4 6H20V20H4ZM4 10.5H20M8 3.5V7.5M16 3.5V7.5M8 14.5H9M12 14.5H13M16 14.5H17",
  simpan: "M20 12V6H4V20H12M4 10.5H20M8 3.5V7.5M16 3.5V7.5M18 15V21M15 18H21",
  menu: "M4 6.5H20M4 12H20M4 17.5H20",
  kamera: "M3 7.5H7.5L9 5H15L16.5 7.5H21V19.5H3ZM12 9.6A3.6 3.6 0 1 0 12 16.8A3.6 3.6 0 1 0 12 9.6",
  peta: "M12 21C12 21 5 14.6 5 9.6A7 7 0 0 1 19 9.6C19 14.6 12 21 12 21ZM12 7A2.7 2.7 0 1 0 12 12.4A2.7 2.7 0 1 0 12 7",
  panji: "M3 21L9.5 9L13 15L15 12L21 21ZM9.5 9V3H15L13.5 5L15 7H9.5",
  jembatan: "M2 15H22M5 15V19M19 15V19M5 15C5 8 19 8 19 15M9 15V10.6M15 15V10.6M12 15V9.8",
  jeda: "M8.5 5V19M15.5 5V19",
  putar: "M7.5 4.5L19 12L7.5 19.5Z",
  papan: "M4 4H10.5V12H4ZM13.5 4H20V8.5H13.5ZM13.5 11.5H20V20H13.5ZM4 15H10.5V20H4Z",
  tugas: "M10 6H20M10 12H20M10 18H20M3.5 6L5 7.5L7.5 4.5M3.5 12L5 13.5L7.5 10.5M3.5 18L5 19.5L7.5 16.5",
  laporan: "M6 3H14.5L19 7.5V21H6ZM14 3.5V8H18.5M9 12.5H16M9 16.5H14",
  lonceng: "M12 3.5C8 3.5 6.5 6.5 6.5 10C6.5 14.5 4.5 15.5 4.5 17H19.5C19.5 15.5 17.5 14.5 17.5 10C17.5 6.5 16 3.5 12 3.5ZM10 20C10.5 21.3 13.5 21.3 14 20",
  kunci: "M8 10.5A4.5 4.5 0 1 0 8 19.5A4.5 4.5 0 1 0 8 10.5M11.3 12L20 3.5M16.5 7L19.5 10",
  unduh: "M12 4V15M7 10.5L12 15.5L17 10.5M4.5 20H19.5",
  matahari: "M12 7.5A4.5 4.5 0 1 0 12 16.5A4.5 4.5 0 1 0 12 7.5M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.4 6.4M17.6 17.6L19 19M5 19L6.4 17.6M17.6 6.4L19 5",
  bulan: "M19.5 14.5A8 8 0 1 1 9.5 4.5A6.5 6.5 0 0 0 19.5 14.5Z",
  perisai: "M12 3L19.5 5.5V11.5C19.5 16.5 16 19.8 12 21.5C8 19.8 4.5 16.5 4.5 11.5V5.5ZM9 12L11.2 14.2L15.2 9.8",
  uang: "M3 6.5H21V17.5H3ZM12 9.5A2.5 2.5 0 1 0 12 14.5A2.5 2.5 0 1 0 12 9.5M6.5 10V14M17.5 10V14",
  surat: "M3.5 5.5H20.5V18.5H3.5ZM3.5 6.5L12 13.5L20.5 6.5",
  pensil: "M4 20L5 15.5L16 4.5L19.5 8L8.5 19ZM13.5 7L17 10.5",
  unggah: "M12 15.5V4.5M7 9.5L12 4.5L17 9.5M4.5 20H19.5",
  berkas: "M6 3H14.5L19 7.5V21H6ZM14 3.5V8H18.5M12.5 18V11.5M9.5 14.5L12.5 11.5L15.5 14.5",
  ponsel: "M7 2.5H17V21.5H7ZM10.5 18.5H13.5",
  buku: "M12 6C9.5 4 6 4 3 5V19C6 18 9.5 18 12 20C14.5 18 18 18 21 19V5C18 4 14.5 4 12 6ZM12 6V20",
  bintang: "M12 2L15 5H19V9L22 12L19 15V19H15L12 22L9 19H5V15L2 12L5 9V5H9Z",
};

export type NamaIkon = keyof typeof GAMBAR;

export function Ikon({
  nama,
  ukuran = 20,
  tebal = 1.8,
  className = "",
  gambar = false,
}: {
  nama: string;
  ukuran?: number;
  tebal?: number;
  className?: string;
  /** Garisnya tergambar sendiri saat pertama tampil. */
  gambar?: boolean;
}) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={tebal}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`flex-none ${className}`}
    >
      <path d={GAMBAR[nama as NamaIkon] ?? GAMBAR.bintang} pathLength={gambar ? 1 : undefined} className={gambar ? "gambar [--lama:0.5s] [--tunda:500ms]" : undefined} />
    </svg>
  );
}
