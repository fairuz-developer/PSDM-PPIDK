import type { Metadata } from "next";
import { HalamanSistem } from "@/components/kerja/Sistem";

export const metadata: Metadata = { title: "Sistem" };

export default function Halaman() {
  return <HalamanSistem />;
}
