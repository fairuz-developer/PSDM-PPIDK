"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Ikon } from "./Ikon";

/** Menu berjajar di layar lebar, dan tombol "Menu" yang membuka daftar di layar di bawah 960px. */
export function MenuUtama({ menu }: { menu: { nama: string; href: string; awalan: string }[] }) {
  const alamat = usePathname();
  const [buka, setBuka] = useState(false);
  const wadah = useRef<HTMLElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!buka) return;
    const diLuar = (e: Event) => {
      if (!wadah.current?.contains(e.target as Node)) setBuka(false);
    };
    const tekan = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setBuka(false);
      tombol.current?.focus();
    };
    document.addEventListener("pointerdown", diLuar);
    document.addEventListener("focusin", diLuar);
    document.addEventListener("keydown", tekan);
    return () => {
      document.removeEventListener("pointerdown", diLuar);
      document.removeEventListener("focusin", diLuar);
      document.removeEventListener("keydown", tekan);
    };
  }, [buka]);

  return (
    <nav ref={wadah} aria-label="Menu utama" className="relative ml-auto flex-none">
      <button
        ref={tombol}
        type="button"
        aria-expanded={buka}
        aria-controls="daftar-menu"
        onClick={() => setBuka(!buka)}
        className="flex min-h-11 items-center gap-2 rounded-tombol border-[1.5px] border-emas px-3 text-base max-[380px]:px-2.5 font-semibold hover:bg-kertas/10 min-[960px]:hidden"
      >
        <Ikon nama={buka ? "tutup" : "menu"} />
        <span className="max-[380px]:sr-only">Menu</span>
      </button>
      <ul
        id="daftar-menu"
        className={`${buka ? "" : "max-[960px]:hidden"} flex gap-0.5 max-[960px]:absolute max-[960px]:top-[calc(100%+8px)] max-[960px]:right-0 max-[960px]:w-[240px] max-[960px]:flex-col max-[960px]:rounded-kartu max-[960px]:border max-[960px]:border-emas max-[960px]:bg-utama max-[960px]:p-2 max-[960px]:shadow-[0_14px_34px_rgb(30_20_10/0.45)]`}
      >
        {menu.map((m) => {
          const aktif = m.awalan === "/" ? alamat === "/" : alamat.startsWith(m.awalan);
          return (
            <li key={m.awalan}>
              <Link
                href={m.href}
                onClick={() => setBuka(false)}
                aria-current={aktif ? (alamat === m.href ? "page" : "true") : undefined}
                className={`flex min-h-11 items-center rounded-tombol px-[clamp(11px,1.3vw,18px)] text-[clamp(15px,1.25vw,16px)] font-semibold -outline-offset-2 max-[960px]:min-h-12 max-[960px]:px-4 max-[960px]:text-[17px] ${aktif ? "bg-lembut text-tinta focus-visible:outline-utama!" : "hover:bg-kertas/12"}`}
              >
                {m.nama}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
