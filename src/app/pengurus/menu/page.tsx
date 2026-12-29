import type { Metadata } from "next";
import { HalamanMenu } from "@/components/kerja/SemuaMenu";

export const metadata: Metadata = { title: "Semua menu" };

export default function Halaman() {
  return <HalamanMenu />;
}
