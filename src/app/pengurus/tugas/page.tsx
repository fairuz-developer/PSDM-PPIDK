import type { Metadata } from "next";
import { HalamanTugas } from "@/components/kerja/Tugas";

export const metadata: Metadata = { title: "Tugas" };

export default function Halaman() {
  return <HalamanTugas />;
}
