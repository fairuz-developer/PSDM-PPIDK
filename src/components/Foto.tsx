import Image from "next/image";
import type { Pengurus } from "@/lib/tipe";

/** Foto pengurus dalam bingkai emas, atau siluet bertulisan "Foto" selama berkasnya belum ada. */
export function Foto({ orang, ukuran, className, kecil = false }: { orang: Pengurus; ukuran: string; className: string; kecil?: boolean }) {
  return (
    <span className={`logam block flex-none rounded-[4px] shadow-[0_2px_6px_rgb(30_20_10/0.35)] ${kecil ? "p-0.5" : "p-1"} ${ukuran}`}>
      <span className={`relative flex size-full justify-center overflow-hidden rounded-[2px] ${kecil ? "items-center" : "items-end"} ${className}`}>
        {orang.foto ? (
          <Image src={orang.foto} alt="" fill sizes="110px" className="object-cover object-top" />
        ) : kecil ? (
          <span className="text-sm font-bold">Foto</span>
        ) : (
          <>
            <svg viewBox="0 0 92 84" aria-hidden="true" className="w-full opacity-30">
              <circle cx="46" cy="24" r="17" fill="currentColor" />
              <path d="M10 84C10 34 82 34 82 84Z" fill="currentColor" />
            </svg>
            <span className="absolute bottom-1 text-sm leading-tight font-bold max-sm:hidden">Foto</span>
          </>
        )}
      </span>
    </span>
  );
}
