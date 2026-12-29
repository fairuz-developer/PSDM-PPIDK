"use client";

import { useLatar } from "@/lib/useLatar";
import { KodeMasuk } from "../KodeMasuk";
import { Panggung } from "../Panggung";

export function HalamanKode() {
  const { sesi, kepala } = useLatar();
  return (
    <>
      <Panggung judul="Kode masuk" ikon="kunci" ringkas>
        {sesi.peran === "admin" ? "Kode Direktur dan Administrator hanya bisa diatur Direktur." : "Hanya Direktur dan Administrator yang bisa membuka halaman ini."}
      </Panggung>
      <KodeMasuk sesi={sesi} kepala={kepala} />
    </>
  );
}
