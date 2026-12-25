import Image from "next/image";
import Link from "next/link";
import { semuaBidang, situs } from "@/lib/konten";
import { Ikon } from "./Ikon";
import { MenuUtama } from "./MenuUtama";

/** Bilah cokelat bergaris emas dengan logo di label yang menggantung. */
export function Kepala() {
  return (
    <header className="di-gelap relative z-10 bg-utama text-kertas">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 110 76" className="absolute top-0 right-0 h-full stroke-emas max-[1140px]:hidden">
          <path d="M34 78L112 0V78Z" className="fill-utama-tua" strokeWidth="1.5" />
          <path d="M34 78L112 0V26L60 78Z" className="fill-perunggu" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="logam absolute inset-x-0 bottom-0 h-[3px]" aria-hidden="true" />
      <div className="relative flex items-center gap-x-4 px-pinggir pb-[3px] md:min-h-[76px] md:gap-x-6 min-[1141px]:pr-[max(136px,var(--spacing-pinggir))]">
        <Link href="/" className="flex min-w-0 items-center gap-3 self-start md:min-h-[73px] md:gap-4">
          <span className="grid h-[70px] w-[64px] flex-none place-items-center self-start border-b-[5px] border-perunggu bg-lembut shadow-[0_6px_16px_rgb(30_20_10/0.4)] md:-mb-10 md:h-[112px] md:w-[96px] md:border-b-[7px]">
            <Image src={situs.logo} alt="" width={76} height={76} loading="eager" className="size-[52px] object-contain md:size-[80px]" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="judul text-lg max-[380px]:text-base">{situs.namaPendek}</span>
            <span className="text-sm text-kertas/85">
              {situs.organisasi} <span className="max-[430px]:hidden">{situs.periode}</span>
            </span>
          </span>
        </Link>
        <MenuUtama
          menu={[
            { nama: "Beranda", href: "/", awalan: "/" },
            { nama: "Kalender", href: "/kalender", awalan: "/kalender" },
            { nama: "Bidang", href: `/bidang/${semuaBidang[0].slug}`, awalan: "/bidang" },
            { nama: "Struktur", href: "/struktur", awalan: "/struktur" },
            { nama: "Dokumentasi", href: "/dokumentasi", awalan: "/dokumentasi" },
            { nama: "Tentang", href: "/tentang", awalan: "/tentang" },
          ]}
        />
        <Link
          href="/kalender"
          className="hidden min-h-11 flex-none items-center gap-2.5 rounded-tombol border-[1.5px] border-emas px-4 text-base font-semibold hover:bg-kertas/10 min-[1400px]:flex"
        >
          Lihat jadwal
          <Ikon nama="panah" ukuran={18} />
        </Link>
      </div>
    </header>
  );
}
