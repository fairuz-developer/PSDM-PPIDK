import type { Metadata } from "next";
import { HalamanKompetensi } from "@/components/kerja/Kompetensi";

export const metadata: Metadata = { title: "Kompetensi anggota" };

export default function Halaman() {
  return <HalamanKompetensi />;
}
