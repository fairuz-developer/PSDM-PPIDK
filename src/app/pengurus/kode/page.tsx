import type { Metadata } from "next";
import { HalamanKode } from "@/components/kerja/Kode";

export const metadata: Metadata = { title: "Kode masuk" };

export default function Halaman() {
  return <HalamanKode />;
}
