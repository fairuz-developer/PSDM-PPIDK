import type { Metadata } from "next";
import { HalamanKinerja } from "@/components/kerja/Kinerja";

export const metadata: Metadata = { title: "Kinerja dan analitik" };

export default function Halaman() {
  return <HalamanKinerja />;
}
