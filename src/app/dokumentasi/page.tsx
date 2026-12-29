import type { Metadata } from "next";
import { DokumentasiKegiatan } from "@/components/DokumentasiKegiatan";
import { Panggung } from "@/components/Panggung";
import { dokumentasiServer } from "@/lib/jadwal";
import { semuaDokumentasi } from "@/lib/konten";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Dokumentasi",
  description: "Foto dan cerita kegiatan Direktorat PSDM dari setiap bidang.",
};

export default async function HalamanDokumentasi() {
  const berkas = semuaDokumentasi.map(({ proker: p, ...d }) => ({
    jangkar: d.jangkar,
    judul: p.nama,
    bidang: p.bidang.slug,
    tanggal: d.tanggal,
    ket: p.sesi?.find((s) => s.tanggal === d.tanggal)?.judul ?? "",
    cerita: d.ringkasan,
    foto: d.foto ?? [],
    materi: d.materi ?? [],
  }));
  return (
    <main className="flex flex-col gap-3.5 pb-7 sm:gap-6 sm:pb-10">
      <Panggung judul="Dokumentasi" ikon="kamera">
        Foto dan cerita kegiatan dari setiap bidang. Yang terbaru ada di atas.
      </Panggung>
      <DokumentasiKegiatan unggahan={await dokumentasiServer()} berkas={berkas} hariIni={hariIniKairo()} />
    </main>
  );
}
