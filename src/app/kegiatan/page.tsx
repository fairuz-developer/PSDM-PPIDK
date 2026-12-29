import type { Metadata } from "next";
import { KegiatanUmum } from "@/components/KegiatanUmum";
import { Panggung } from "@/components/Panggung";
import { kegiatanServer } from "@/lib/jadwal";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Kegiatan",
  description: "Daftar kegiatan dan pelatihan Direktorat PSDM yang sedang dibuka, lalu isi surveinya setelah ikut.",
};

export default async function HalamanKegiatan() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Kegiatan PSDM" ikon="kalender">
        Daftar kegiatan yang sedang dibuka. Tidak perlu membuat akun.
      </Panggung>
      <KegiatanUmum awal={await kegiatanServer()} />
    </main>
  );
}
