"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MenuUtama({ menu }: { menu: { nama: string; href: string; awalan: string }[] }) {
  const alamat = usePathname();
  return (
    <nav aria-label="Menu utama" className="tanpa-gulir flex max-w-full gap-0.5 overflow-x-auto py-2 max-md:-mx-2 max-md:w-[calc(100%+16px)] max-md:justify-between max-[389px]:gap-0 md:ml-auto">
      {menu.map((m) => {
        const aktif = m.awalan === "/" ? alamat === "/" : alamat.startsWith(m.awalan);
        return (
          <Link
            key={m.awalan}
            href={m.href}
            aria-current={aktif ? (alamat === m.href ? "page" : "true") : undefined}
            className={`flex min-h-11 flex-none items-center rounded-tombol px-[clamp(7px,1.3vw,18px)] text-[clamp(14px,1.25vw,16px)] max-[389px]:px-[5px] max-[359px]:px-[3px] max-[359px]:text-[13px] font-semibold -outline-offset-2 ${aktif ? "bg-lembut text-tinta focus-visible:outline-utama!" : "hover:bg-kertas/12"}`}
          >
            {m.nama}
          </Link>
        );
      })}
    </nav>
  );
}
