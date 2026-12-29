import type { Metadata } from "next";
import { Panggung } from "@/components/Panggung";
import { PeluangUmum } from "@/components/PeluangUmum";
import { peluangServer } from "@/lib/jadwal";
import { cariBidang } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Peluang",
  description: "Beasiswa, magang, dan lowongan kerja yang dikumpulkan Bidang Pengembangan Kompetensi dan Karir.",
};

export default async function HalamanPeluang() {
  return (
    <main style={gayaBidang(cariBidang("kompetensi-karir")!)} className="flex flex-col gap-6 pb-10">
      <Panggung judul="Peluang untuk pelajar" ikon="toga">
        Beasiswa, magang, dan lowongan yang dikumpulkan Bidang Pengembangan Kompetensi dan Karir. Periksa lagi syaratnya di halaman resmi sebelum mendaftar.
      </Panggung>
      <PeluangUmum awal={await peluangServer()} hariIni={hariIniKairo()} />
    </main>
  );
}
