import type { ReactNode } from "react";
import { belumDiisi } from "@/lib/tampilan";

/** Paragraf biasa, atau kotak bergaris putus-putus kalau isinya masih "[...]". */
export function Isian({ teks, className = "" }: { teks: string; className?: string }) {
  return <p className={`${belumDiisi(teks) ? KOTAK : ""} ${className}`}>{teks}</p>;
}

export function DaftarIsian({ isi, render }: { isi: string[]; render: (teks: string) => ReactNode }) {
  return <ol className={`list-decimal pl-6 ${isi.some(belumDiisi) ? `${KOTAK} pl-10` : ""}`}>{isi.map(render)}</ol>;
}

const KOTAK = "rounded-kartu border-[1.5px] border-dashed border-putus px-4 py-3";
