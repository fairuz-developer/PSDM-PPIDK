"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MenuUtama({ menu }: { menu: { nama: string; href: string; awalan: string }[] }) {
  const alamat = usePathname();
  return (
    <nav aria-label="Menu utama" className="kaca tanpa-gulir flex max-w-full overflow-x-auto rounded-full p-[5px]">
      {menu.map((m) => {
        const aktif = m.awalan === "/" ? alamat === "/" : alamat.startsWith(m.awalan);
        return (
          <Link
            key={m.awalan}
            href={m.href}
            aria-current={aktif ? (alamat === m.href ? "page" : "true") : undefined}
            className={`flex min-h-11 flex-none items-center rounded-full px-[clamp(7px,1.5vw,20px)] text-[clamp(14px,1.25vw,16px)] font-semibold -outline-offset-2 ${aktif ? "bg-utama text-white" : "text-tinta hover:bg-white/70"}`}
          >
            {m.nama}
          </Link>
        );
      })}
    </nav>
  );
}
