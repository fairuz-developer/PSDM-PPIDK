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
  panji: "M3 21L9.5 9L13 15L15 12L21 21ZM9.5 9V3H15L13.5 5L15 7H9.5",
  jembatan: "M2 15H22M5 15V19M19 15V19M5 15C5 8 19 8 19 15M9 15V10.6M15 15V10.6M12 15V9.8",
  jeda: "M8.5 5V19M15.5 5V19",
  putar: "M7.5 4.5L19 12L7.5 19.5Z",
  bintang: "M12 2L15 5H19V9L22 12L19 15V19H15L12 22L9 19H5V15L2 12L5 9V5H9Z",
};

export type NamaIkon = keyof typeof GAMBAR;

export function Ikon({
  nama,
  ukuran = 20,
  tebal = 1.8,
  className = "",
}: {
  nama: string;
  ukuran?: number;
  tebal?: number;
  className?: string;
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
      <path d={GAMBAR[nama as NamaIkon] ?? GAMBAR.bintang} />
    </svg>
  );
}
