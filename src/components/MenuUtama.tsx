"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePenanda } from "@/lib/usePenanda";
import { useKabar } from "@/lib/useKabar";
import { useSesi } from "@/lib/useSesi";
import { Ikon } from "./Ikon";

/** Yang bertanda `sempit` hanya ada di daftar HP, karena di layar lebar sudah ada di kaki halaman dan beranda. Menu berjajar di layar lebar, dan tombol "Menu" yang membuka daftar di layar di bawah 1240px. */
export function MenuUtama({ menu }: { menu: { nama: string; href: string; awalan: string; sempit?: boolean }[] }) {
  const alamat = usePathname();
  const sesi = useSesi();
  const { baru } = useKabar();
  const [buka, setBuka] = useState(false);
  const diRuang = alamat.startsWith("/pengurus");
  const penanda = usePenanda(alamat);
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
    <nav ref={wadah} data-tur="menu" aria-label="Menu utama" className="relative ml-auto flex-none">
      <button
        ref={tombol}
        type="button"
        aria-expanded={buka}
        aria-controls="daftar-menu"
        onClick={() => setBuka(!buka)}
        className="flex min-h-11 items-center gap-2 rounded-tombol border-[1.5px] border-emas px-3 text-base max-[380px]:px-2.5 font-semibold hover:bg-kertas/10 min-[1240px]:hidden"
      >
        <Ikon nama={buka ? "tutup" : "menu"} />
        <span className="max-[380px]:sr-only">Menu</span>
      </button>
      <ul
        id="daftar-menu"
        className={`${buka ? "gerak-[naik] [--lama:0.35s]" : "max-[1240px]:hidden"} flex gap-0.5 max-[1240px]:absolute max-[1240px]:top-[calc(100%+8px)] max-[1240px]:right-0 max-[1240px]:w-[15rem] max-[1240px]:flex-col max-[1240px]:rounded-kartu max-[1240px]:border max-[1240px]:border-emas max-[1240px]:bg-utama max-[1240px]:p-2 max-[1240px]:shadow-[0_14px_34px_rgb(30_20_10/0.45)]`}
      >
        {menu.map((m) => {
          const aktif = m.awalan === "/" ? alamat === "/" : alamat.startsWith(m.awalan);
          return (
            <li key={m.awalan} className={m.sempit ? "min-[1240px]:hidden" : undefined}>
              <Link
                href={m.href}
                onClick={() => setBuka(false)}
                aria-current={aktif ? (alamat === m.href ? "page" : "true") : undefined}
                className={`relative isolate flex min-h-11 items-center rounded-tombol px-[clamp(0.5rem,1.6vw-0.75rem,1.125rem)] text-[clamp(0.9375rem,1.25vw,1rem)] font-semibold -outline-offset-2 max-[1240px]:min-h-12 max-[1240px]:px-4 max-[1240px]:text-[1.0625rem] ${aktif ? "text-tinta focus-visible:outline-utama!" : "hover:bg-kertas/12"}`}
              >
                {/* Selalu ada, karena halaman 404 dicetak lebih dulu tanpa tahu alamat yang dibuka. */}
                <span ref={aktif ? penanda : undefined} aria-hidden="true" className={`absolute inset-0 -z-1 origin-left rounded-[inherit] bg-lembut ${aktif ? "" : "hidden"}`} />
                {m.nama}
              </Link>
            </li>
          );
        })}
        <li className="min-[1240px]:ml-2 max-[1240px]:mt-1.5 max-[1240px]:border-t max-[1240px]:border-emas/60 max-[1240px]:pt-1.5">
          <Link
            href="/pengurus"
            onClick={() => setBuka(false)}
            aria-current={diRuang ? (alamat === "/pengurus" ? "page" : "true") : undefined}
            className={`relative isolate flex min-h-11 items-center gap-2 rounded-tombol px-3.5 text-[clamp(0.9375rem,1.25vw,1rem)] font-semibold -outline-offset-2 max-[1240px]:min-h-12 max-[1240px]:px-4 max-[1240px]:text-[1.0625rem] min-[1240px]:border-[1.5px] min-[1240px]:border-emas ${diRuang ? "text-tinta focus-visible:outline-utama!" : "hover:bg-kertas/12"}`}
          >
            <span ref={diRuang ? penanda : undefined} aria-hidden="true" className={`absolute inset-0 -z-1 origin-left rounded-[inherit] bg-lembut ${diRuang ? "" : "hidden"}`} />
            <Ikon nama="orang" />
            {sesi ? "Dashboard" : "Masuk"}
            {baru > 0 && !diRuang && (
              <span className="gerak-[timbul] min-w-6 rounded-full bg-[#A81E22] px-1.5 text-center text-sm leading-6 font-bold text-kertas [--lama:0.4s]">
                {baru > 50 ? "50+" : baru}
                <span className="sr-only"> kabar baru</span>
              </span>
            )}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
