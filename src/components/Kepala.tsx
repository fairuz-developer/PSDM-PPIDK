import Image from "next/image";
import Link from "next/link";
import { semuaBidang, situs } from "@/lib/konten";
import { LAYANAN } from "@/lib/layanan";
import { MenuUtama } from "./MenuUtama";

/** Bilah cokelat bergaris emas dengan logo di label yang menggantung. */
export function Kepala() {
  return (
    <header className="di-gelap relative z-10 bg-utama text-kertas">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 110 76" className="absolute top-0 right-0 h-full stroke-emas max-[1679px]:hidden">
          <path d="M34 78L112 0V78Z" className="fill-utama-tua" strokeWidth="1.5" />
          <path d="M34 78L112 0V26L60 78Z" className="fill-perunggu" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="gerak-[tarik] logam absolute inset-x-0 bottom-0 h-[3px] origin-left" aria-hidden="true" />
      <div className="relative flex items-center gap-x-4 px-pinggir pb-[3px] md:min-h-[4.75rem] md:gap-x-6">
        <Link href="/" className="flex min-w-0 items-center gap-3 self-start md:min-h-[4.5625rem] md:gap-4">
          <span className="gerak-[jatuh] grid h-[3.75rem] w-[3.5rem] sm:h-[4.375rem] sm:w-[4rem] flex-none place-items-center self-start border-b-[5px] border-perunggu bg-lembut shadow-[0_6px_16px_rgb(30_20_10/0.4)] md:-mb-10 md:h-[7rem] md:w-[6rem] md:border-b-[7px]">
            <Image src={situs.logo} alt="" width={76} height={76} loading="eager" className="size-[2.75rem] object-contain sm:size-[3.25rem] md:size-[5rem]" />
          </span>
          <span className="flex flex-col leading-tight min-[1240px]:whitespace-nowrap min-[1240px]:max-[1360px]:mr-1">
            <span className="judul text-lg max-[380px]:text-base">{situs.namaPendek}</span>
            <span className="text-sm text-kertas/85">
              {situs.organisasi} <span className="max-[430px]:hidden min-[1240px]:max-[1360px]:hidden">{situs.periode}</span>
            </span>
          </span>
        </Link>
        <MenuUtama
          menu={[
            { nama: "Beranda", href: "/", awalan: "/" },
            { nama: "Kalender", href: "/kalender", awalan: "/kalender" },
            { nama: "Bidang", href: `/bidang/${semuaBidang[0].slug}`, awalan: "/bidang" },
            { nama: "Kegiatan", href: "/kegiatan", awalan: "/kegiatan" },
            { nama: "Struktur", href: "/struktur", awalan: "/struktur" },
            { nama: "Peta", href: "/peta", awalan: "/peta" },
            { nama: "Dokumentasi", href: "/dokumentasi", awalan: "/dokumentasi" },
            { nama: "Tentang", href: "/tentang", awalan: "/tentang" },
            { nama: "Panduan", href: "/panduan", awalan: "/panduan" },
            ...LAYANAN.filter((l) => l.href !== "/kegiatan").map((l) => ({ nama: l.nama, href: l.href, awalan: l.href, sempit: true })),
            { nama: "Unduh aplikasi", href: "/unduh", awalan: "/unduh", sempit: true },
          ]}
        />
      </div>
    </header>
  );
}
