import type { Metadata } from "next";
import { BaganStruktur } from "@/components/BaganStruktur";
import { Panggung } from "@/components/Panggung";
import { anggotaServer, gabungJadwal, jadwalServer } from "@/lib/jadwal";
import { anggotaBidang, direktur, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Struktur",
  description: "Bagan pengurus Direktorat PSDM: Direktur, tiga Kepala Bidang, dan anggotanya, beserta tugas dan proker yang dipegang.",
};

export default async function HalamanStruktur() {
  const [jadwal, publik] = await Promise.all([jadwalServer(), anggotaServer()]);
  const kolom = semuaBidang.map((bidang) => ({
    bidang,
    kabid: kepalaBidang(bidang.slug),
    anggota: anggotaBidang(bidang.slug),
    publik: publik.filter((a) => a.bidang === bidang.slug),
  }));
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Struktur PSDM" ikon="bagan">
        Pilih kartu untuk melihat tugas dan proker yang dipegang.
      </Panggung>
      <BaganStruktur direktur={direktur} kolom={kolom} proker={gabungJadwal(semuaProker, jadwal)} />
    </main>
  );
}
