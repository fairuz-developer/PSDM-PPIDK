import type { Metadata } from "next";
import { Panggung } from "@/components/Panggung";
import { RuangPengurus } from "@/components/RuangPengurus";
import { direktur, kepalaBidang, semuaBidang } from "@/lib/konten";
import { belumDiisi } from "@/lib/tampilan";

export const metadata: Metadata = {
  title: "Ruang Pengurus",
  description: "Tempat pengurus Direktorat PSDM masuk atau mendaftar untuk menambah jadwal di kalender.",
};

const kepala = semuaBidang.flatMap(({ slug, nama: bidang }) => {
  const { nama, whatsapp } = kepalaBidang(slug);
  return belumDiisi(nama) ? [] : [{ asal: slug, bidang, nama, whatsapp }];
});

export default function HalamanPengurus() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Ruang pengurus" ikon="orang">
        Pengurus PSDM masuk di sini untuk menambah dan mengatur jadwal di kalender.
      </Panggung>
      <RuangPengurus namaDirektur={direktur.nama} kepala={kepala} />
    </main>
  );
}
