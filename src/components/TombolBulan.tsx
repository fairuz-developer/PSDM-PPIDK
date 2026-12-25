import { Ikon } from "./Ikon";

export function TombolBulan({ arah, onClick, className }: { arah: "kiri" | "kanan"; onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={arah === "kiri" ? "Bulan sebelumnya" : "Bulan berikutnya"}
      className={`grid size-11 flex-none place-items-center rounded-tombol ${className}`}
    >
      <Ikon nama={arah} tebal={2.4} />
    </button>
  );
}
