import Image from "next/image";
import type { Pengurus } from "@/lib/tipe";

/** Foto pengurus, atau siluet bertulisan "Foto" selama berkasnya belum ada. Ukuran dan warnanya ikut `className`. */
export function Foto({ orang, className, kecil = false }: { orang: Pengurus; className: string; kecil?: boolean }) {
  return (
    <span className={`relative flex flex-none justify-center overflow-hidden ${kecil ? "items-center" : "items-end"} ${className}`}>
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
          <span className="absolute bottom-1 text-sm leading-tight font-bold">Foto</span>
        </>
      )}
    </span>
  );
}
