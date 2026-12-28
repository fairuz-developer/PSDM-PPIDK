import type { Metadata } from "next";
import { HalamanProker } from "@/components/kerja/Pantauan";

export const metadata: Metadata = { title: "Program kerja" };

export default function Halaman() {
  return <HalamanProker />;
}
