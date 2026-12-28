"use client";

import { useLatar } from "@/lib/useLatar";
import { KodeMasuk } from "../KodeMasuk";
import { Panggung } from "../Panggung";

export function HalamanKode() {
  const { sesi, kepala } = useLatar();
  return (
    <>
      <Panggung judul="Kode masuk" ikon="kunci" ringkas>
        Hanya Direktur yang bisa membuka halaman ini.
      </Panggung>
      <KodeMasuk sesi={sesi} kepala={kepala} />
    </>
  );
}
