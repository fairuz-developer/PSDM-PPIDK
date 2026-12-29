import { angkaHari, bulanPendek } from "@/lib/tanggal";

/** Tanggal dan bulan di kotak berwarna `--aksen`, atau kotak putus-putus kalau tanggalnya belum ada. */
export function KotakTanggal({ tanggal }: { tanggal?: string }) {
  return (
    <span
      className={`grid size-14 sm:size-[4.25rem] flex-none place-content-center rounded-tombol text-center leading-none ${tanggal ? "pejal-aksen-tua bg-aksen text-kertas [--tebal:4px]" : "border-2 border-dashed border-aksen text-aksen-tua"}`}
    >
      <span className="judul text-[1.375rem] sm:text-[1.6875rem] leading-none">{tanggal ? angkaHari(tanggal) : "–"}</span>
      <span className="mt-1 text-sm font-semibold">{tanggal ? bulanPendek(tanggal) : "Nanti"}</span>
    </span>
  );
}
