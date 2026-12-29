import type { Metadata } from "next";
import { Panduan } from "@/components/panduan/Panduan";
import { Panggung } from "@/components/Panggung";

export const metadata: Metadata = {
  title: "Cara pakai",
  description: "Tutorial bergerak cara memakai website Direktorat PSDM: masuk, mengisi data, menambah jadwal, proker, dokumentasi, dan arsip.",
};

export default function HalamanPanduan() {
  return (
    <main className="flex flex-col gap-3.5 pb-7 sm:gap-6 sm:pb-10">
      <Panggung judul="Cara pakai" ikon="buku">
        Pilih yang ingin dipelajari, lalu ikuti jarinya. Setiap tutorial kurang dari setengah menit.
      </Panggung>
      <Panduan />
    </main>
  );
}
