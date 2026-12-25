import Image from "next/image";
import type { ReactNode } from "react";
import { Kepala } from "./Kepala";

/** Bagian atas halaman dengan pemandangan. Letakkan `<div className="jarak" />` di tempat gambar harus terlihat. */
export function Panggung({ jenis, children }: { jenis: "beranda" | "lebar" | "tentang"; children: ReactNode }) {
  return (
    <section className={`panggung panggung-${jenis}`}>
      <div className="adegan">
        <Image src="/ilustrasi/lanskap.svg" alt="" fill preload sizes="100vw" className="object-cover object-right-bottom" />
      </div>
      <Kepala />
      {children}
    </section>
  );
}
