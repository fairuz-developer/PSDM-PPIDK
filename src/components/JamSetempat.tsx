"use client";

import { tulisJamSetempat } from "@/lib/tanggal";
import { useZona } from "@/lib/useZona";

/** Jam acara menurut zona waktu pengunjung. Tidak tampil kalau jamnya sama dengan Kairo. */
export function JamSetempat({
  jam,
  tanggal,
  denganUtc,
  className,
}: {
  jam: string;
  tanggal: string;
  denganUtc?: boolean;
  className: string;
}) {
  const zona = useZona();
  const teks = zona && tulisJamSetempat(jam, tanggal, zona, denganUtc);
  return teks ? <span className={`block ${className}`}>{teks}</span> : null;
}
