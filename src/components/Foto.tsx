import Image from "next/image";
import type { Pengurus } from "@/lib/tipe";

/** Huruf pertama dari dua kata pertama sebuah nama. */
export const hurufAwal = (nama: string) => nama.replace(/[^\p{L}\s]/gu, "").trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();

/** Foto pengurus dalam bingkai emas, atau huruf awal namanya selama fotonya belum ada. */
export function Foto({ orang, ukuran, className, kecil = false }: { orang: Pengurus; ukuran: string; className: string; kecil?: boolean }) {
  return (
    <span className={`logam block flex-none rounded-[4px] shadow-[0_2px_6px_rgb(30_20_10/0.35)] ${kecil ? "p-0.5" : "p-1"} ${ukuran}`}>
      <span className={`relative flex size-full items-center justify-center overflow-hidden rounded-[2px] ${className}`}>
        {orang.foto ? (
          <Image src={orang.foto} alt="" fill sizes="110px" className="object-cover object-top" />
        ) : (
          <span aria-hidden="true" className={kecil ? "text-sm font-bold" : "judul text-[1.75rem] sm:text-3xl"}>
            {hurufAwal(orang.nama)}
          </span>
        )}
      </span>
    </span>
  );
}
