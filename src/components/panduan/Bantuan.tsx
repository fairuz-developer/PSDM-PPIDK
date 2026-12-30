"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

// Demonya baru diunduh saat tombolnya ditekan.
const JendelaBantuan = dynamic(() => import("./JendelaBantuan").then((x) => x.JendelaBantuan));

const NAMA = { kalender: "kalender", peta: "peta", struktur: "struktur", bidang: "halaman bidang" };

/** Tombol "?" kecil di pojok sebuah fitur. Membuka demo singkat dan penjelasannya. */
export function Bantuan({ id, className = "" }: { id: keyof typeof NAMA; className?: string }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`Cara pakai ${NAMA[id]}`}
        title="Cara pakai"
        onClick={() => setBuka(true)}
        className={`judul grid size-11 flex-none place-items-center rounded-full border-[1.5px] border-emas bg-kertas text-xl leading-none text-tinta not-italic! shadow-[0_3px_0_var(--sisi-emas)] transition-[scale,background-color] duration-200 hover:scale-106 hover:bg-emas-muda active:scale-95 ${className}`}
      >
        ?
      </button>
      {buka && <JendelaBantuan id={id} onTutup={() => setBuka(false)} />}
    </>
  );
}
