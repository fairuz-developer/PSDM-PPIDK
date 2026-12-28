import type { Metadata } from "next";
import { HalamanLaporan } from "@/components/kerja/Laporan";

export const metadata: Metadata = { title: "Laporan kegiatan" };

export default function Halaman() {
  return <HalamanLaporan />;
}
