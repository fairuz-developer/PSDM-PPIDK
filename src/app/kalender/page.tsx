import type { Metadata } from "next";
import { Kalender } from "@/components/Kalender";
import { Panggung } from "@/components/Panggung";
import { semuaBidang, semuaProker } from "@/lib/konten";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Kalender",
  description: "Semua proker Kaderisasi, Pengembangan Kompetensi dan Karir, serta Event dan Komunitas dalam satu kalender.",
};

export default function HalamanKalender() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Kalender PSDM" ikon="kalender">
        Semua jam memakai waktu Kairo: UTC+2, dan UTC+3 saat musim panas Mesir. Peserta tersebar di banyak zona waktu, jadi
        cocokkan dulu dengan jam di kotamu.
      </Panggung>
      <Kalender proker={semuaProker} bidang={semuaBidang} hariIni={hariIniKairo()} />
    </main>
  );
}
