import type { ReactNode } from "react";

// Bentuk isian dan tombol yang dipakai bersama oleh jendela pengurus.
export const ISIAN = "min-h-12 w-full min-w-0 rounded-tombol border border-putus bg-white px-3.5 py-2 text-[17px]";
export const TOMBOL_UTAMA =
  "flex min-h-12 items-center justify-center gap-2.5 rounded-tombol bg-utama px-5 font-semibold text-kertas hover:bg-utama-tua disabled:opacity-70";
export const TOMBOL_BIASA =
  "flex min-h-12 items-center justify-center gap-2.5 rounded-tombol border-[1.5px] border-utama px-4 font-semibold hover:bg-lembut";

export function Kolom({ nama, bantuan, children }: { nama: string; bantuan?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="font-semibold">{nama}</span>
      {children}
      {bantuan && <span className="text-[15px] leading-snug text-redup">{bantuan}</span>}
    </label>
  );
}

export function PesanGalat({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={children ? "rounded-tombol border-[1.5px] border-[#A81E22] bg-[#fbeceb] px-3.5 py-2.5 font-semibold text-[#8a171b]" : "hidden"}>
      {children}
    </p>
  );
}
