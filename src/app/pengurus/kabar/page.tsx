import type { Metadata } from "next";
import { HalamanKabar } from "@/components/kerja/HalamanKabar";

export const metadata: Metadata = { title: "Kabar" };

export default function Halaman() {
  return <HalamanKabar />;
}
