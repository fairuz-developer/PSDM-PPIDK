import type { Metadata } from "next";
import { BaganStruktur } from "@/components/BaganStruktur";
import { Panggung } from "@/components/Panggung";
import { anggotaServer, gabungJadwal, jadwalServer } from "@/lib/jadwal";
import { prokerServer, semuaBidang, semuaPengurus } from "@/lib/konten";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Struktur",
  description: "Bagan pengurus Direktorat PSDM: Direktur, tiga Kepala Bidang, dan anggotanya, beserta tugas dan proker yang dipegang.",
};

export default async function HalamanStruktur() {
  const [jadwal, publik, proker] = await Promise.all([jadwalServer(), anggotaServer(), prokerServer()]);
  return (
    <main className="flex flex-col gap-3.5 sm:gap-6 pb-10">
      <Panggung judul="Struktur PSDM" ikon="bagan">
        Pilih kartu untuk melihat tugas dan proker yang dipegang.
      </Panggung>
      <BaganStruktur berkas={semuaPengurus} semuaBidang={semuaBidang} publik={publik} proker={gabungJadwal(proker, jadwal)} />
    </main>
  );
}
