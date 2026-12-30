import type { Metadata } from "next";
import { Panggung } from "@/components/Panggung";
import { PetaSebaran } from "@/components/peta/PetaSebaran";
import { anggotaServer, gabungJadwal, jadwalServer } from "@/lib/jadwal";
import { prokerServer, semuaBidang, semuaPengurus } from "@/lib/konten";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Peta sebaran",
  description: "Peta asal pengurus Direktorat PSDM di Timur Tengah dan Afrika, beserta jabatan dan bidangnya.",
};

export default async function HalamanPeta() {
  const [jadwal, publik, proker] = await Promise.all([jadwalServer(), anggotaServer(), prokerServer()]);
  return (
    <main className="flex flex-col gap-3.5 pb-10 sm:gap-6">
      <Panggung judul="Peta sebaran" ikon="peta">
        Lihat dari negara mana saja pengurus PSDM berasal.
      </Panggung>
      <PetaSebaran berkas={semuaPengurus} semuaBidang={semuaBidang} publik={publik} proker={gabungJadwal(proker, jadwal)} />
    </main>
  );
}
