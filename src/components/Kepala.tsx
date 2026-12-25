import Image from "next/image";
import Link from "next/link";
import { semuaBidang, situs } from "@/lib/konten";
import { Ikon } from "./Ikon";
import { MenuUtama } from "./MenuUtama";

export function Kepala({ terang = false }: { terang?: boolean }) {
  return (
    <header
      className={`relative flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-[clamp(12px,2vw,26px)] py-[clamp(12px,1.6vw,20px)] ${terang ? "di-gelap text-white" : ""}`}
    >
      <Link href="/" className="flex min-h-12 items-center gap-3">
        <Image src={situs.logo} alt="" width={46} height={46} loading="eager" className="size-[46px] object-contain" />
        <span className="flex flex-col leading-tight">
          <span className="font-bold">{situs.namaPendek}</span>
          <span className="text-sm">
            {situs.organisasi} {situs.periode}
          </span>
        </span>
      </Link>
      <MenuUtama
        menu={[
          { nama: "Beranda", href: "/", awalan: "/" },
          { nama: "Kalender", href: "/kalender", awalan: "/kalender" },
          { nama: "Bidang", href: `/bidang/${semuaBidang[0].slug}`, awalan: "/bidang" },
          { nama: "Struktur", href: "/struktur", awalan: "/struktur" },
          { nama: "Tentang", href: "/tentang", awalan: "/tentang" },
        ]}
      />
      <Link
        href="/kalender"
        className="hidden min-h-[54px] items-center gap-3.5 rounded-full bg-utama pr-1.5 pl-[22px] text-base font-semibold text-white min-[761px]:flex"
      >
        Lihat jadwal
        <span className="grid size-[42px] place-items-center rounded-full bg-white text-utama">
          <Ikon nama="panah" />
        </span>
      </Link>
    </header>
  );
}
