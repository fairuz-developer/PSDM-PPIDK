import type { Metadata } from "next";
import { BaganStruktur } from "@/components/BaganStruktur";
import { JudulPanggung } from "@/components/JudulPanggung";
import { Panggung } from "@/components/Panggung";
import { anggotaBidang, direktur, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";

export const metadata: Metadata = {
  title: "Struktur",
  description: "Bagan pengurus Direktorat PSDM: Direktur, tiga Kepala Bidang, dan anggotanya, beserta tugas dan proker yang dipegang.",
};

export default function HalamanStruktur() {
  const kolom = semuaBidang.map((bidang) => ({ bidang, kabid: kepalaBidang(bidang.slug), anggota: anggotaBidang(bidang.slug) }));
  return (
    <main className="flex flex-col gap-tepi">
      <Panggung jenis="lebar">
        <div className="jarak" aria-hidden="true" />
        <div className="flex p-[clamp(10px,1.6vw,20px)]">
          <JudulPanggung judul="Struktur PSDM" className="flex-[0_1_560px]">
            Pilih kartu untuk melihat tugas dan proker yang dipegang.
          </JudulPanggung>
        </div>
      </Panggung>
      <BaganStruktur direktur={direktur} kolom={kolom} proker={semuaProker} />
    </main>
  );
}
