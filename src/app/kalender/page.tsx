import type { Metadata } from "next";
import { Kalender } from "@/components/Kalender";
import { Panggung } from "@/components/Panggung";
import { jadwalServer } from "@/lib/jadwal";
import { prokerServer } from "@/lib/konten";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Kalender",
  description: "Semua jadwal Direktur, BPH, Kaderisasi, Pengembangan Kompetensi dan Karir, serta Event dan Komunitas dalam satu kalender.",
};

export default async function HalamanKalender() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Kalender PSDM" ikon="kalender">
        Jam ditulis dalam waktu Kairo. Kalau kamu berada di zona waktu lain, jam di tempatmu ikut ditulis di agenda dan detail
        acara.
      </Panggung>
      <Kalender proker={await prokerServer()} jadwal={await jadwalServer()} hariIni={hariIniKairo()} />
    </main>
  );
}
