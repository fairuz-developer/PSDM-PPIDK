import type { Metadata } from "next";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Dashboard } from "@/components/kerja/Dashboard";
import { jadwalServer } from "@/lib/jadwal";
import { prokerServer } from "@/lib/konten";
import { hariIniKairo } from "@/lib/tanggal";

export const metadata: Metadata = {
  title: "Ruang Pengurus",
  description: "Tempat koordinasi Direktur, BPH, Kepala Bidang, Sekretaris, dan Anggota Direktorat PSDM.",
};

export default async function HalamanPengurus() {
  return <Dashboard agenda={<KegiatanTerdekat proker={await prokerServer()} jadwal={await jadwalServer()} hariIni={hariIniKairo()} />} />;
}
