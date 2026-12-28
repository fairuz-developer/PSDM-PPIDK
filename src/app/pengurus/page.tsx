import type { Metadata } from "next";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Panggung } from "@/components/Panggung";
import { RuangPengurus } from "@/components/RuangPengurus";
import { jadwalServer } from "@/lib/jadwal";
import { direktur, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";
import { belumDiisi } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Ruang Pengurus",
  description: "Tempat koordinasi Direktur, BPH, Kepala Bidang, Sekretaris, dan Anggota Direktorat PSDM.",
};

const kepala = semuaBidang.flatMap(({ slug, nama: bidang }) => {
  const { nama, whatsapp } = kepalaBidang(slug);
  return belumDiisi(nama) ? [] : [{ asal: slug, bidang, nama, whatsapp }];
});

export default async function HalamanPengurus() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Ruang pengurus" ikon="orang">
        Tempat Direktur, BPH, Kepala Bidang, Sekretaris, dan Anggota mengatur jadwal bersama.
      </Panggung>
      <RuangPengurus
        namaDirektur={direktur.nama}
        kepala={kepala}
        terdekat={<KegiatanTerdekat proker={semuaProker} jadwal={await jadwalServer()} hariIni={hariIniKairo()} />}
      />
    </main>
  );
}
