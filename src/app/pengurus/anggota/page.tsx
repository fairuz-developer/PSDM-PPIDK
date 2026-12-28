import type { Metadata } from "next";
import { HalamanAnggota } from "@/components/kerja/Anggota";

export const metadata: Metadata = { title: "Database anggota" };

export default function Halaman() {
  return <HalamanAnggota />;
}
