"use client";

import { useEffect, useState } from "react";
import { panggil } from "@/lib/jadwal";

/** Foto anggota dari database, atau huruf awal namanya. */
export function FotoData({ isi, nama, ukuran, className }: { isi?: string | null; nama: string; ukuran: string; className: string }) {
  const awal = nama.split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
  return (
    <span className={`logam block flex-none rounded-[4px] p-0.5 shadow-[0_2px_6px_rgb(30_20_10/0.35)] ${ukuran}`}>
      <span className={`flex size-full items-center justify-center overflow-hidden rounded-[2px] ${className}`}>
        {/* Fotonya sudah kecil dan tersimpan sebagai teks, jadi tidak perlu diolah lagi oleh next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {isi ? <img src={isi} alt="" className="size-full object-cover object-top" /> : <span aria-hidden="true" className="font-bold">{awal}</span>}
      </span>
    </span>
  );
}

/** Foto anggota yang diizinkan tampil untuk umum. `versi` berganti setiap datanya diperbarui. */
export function FotoPublik({ id, versi, ...sisa }: { id: string; versi: number | null; nama: string; ukuran: string; className: string }) {
  const [isi, setIsi] = useState<string | null>(null);
  useEffect(() => {
    if (!versi) return;
    let batal = false;
    panggil<{ foto: string | null }>("foto_publik", { p_id: id }).then((h) => !batal && !h.galat && setIsi(h.foto));
    return () => {
      batal = true;
    };
  }, [id, versi]);
  return <FotoData isi={versi ? isi : null} {...sisa} />;
}
