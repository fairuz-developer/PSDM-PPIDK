import type { Metadata } from "next";
import { HalamanModul } from "@/components/kerja/Modul";
import { alamatModul, MODUL } from "@/lib/modul";

// Satu halaman untuk setiap modul di lib/modul.ts. Alamat lain di /pengurus punya halamannya sendiri.
const daftar = Object.values(MODUL).map((m) => ({ id: m.id, nama: m.nama, modul: alamatModul(m.id).split("/")[2] }));
type Isi = { params: Promise<{ modul: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => daftar.map(({ modul }) => ({ modul }));

export async function generateMetadata({ params }: Isi): Promise<Metadata> {
  const { modul } = await params;
  return { title: daftar.find((m) => m.modul === modul)!.nama };
}

export default async function Halaman({ params }: Isi) {
  const { modul } = await params;
  return <HalamanModul id={daftar.find((m) => m.modul === modul)!.id} />;
}
