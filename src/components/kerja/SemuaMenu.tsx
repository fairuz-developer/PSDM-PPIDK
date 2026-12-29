"use client";

import Link from "next/link";
import { bolehMenu, KELOMPOK_MENU } from "@/lib/menuKerja";
import { useKabar } from "@/lib/useKabar";
import { useLatar } from "@/lib/useLatar";
import { Ikon } from "../Ikon";
import { Panggung } from "../Panggung";
import { Bagian, Label } from "./Bagian";

export function HalamanMenu() {
  const { sesi } = useLatar();
  const { kabar } = useKabar();
  const tunggu = kabar?.menunggu;
  const jumlah: Record<string, number | undefined> = {
    "/pengurus/persetujuan": tunggu?.pengajuan,
    "/pengurus/instruksi": tunggu?.instruksi,
    "/pengurus/kendala": tunggu?.kendala,
    "/pengurus/laporan": tunggu?.laporan,
    "/pengurus/tugas": tunggu?.tugas,
    "/pengurus/masukan": tunggu?.masukan,
  };
  const kelompok = KELOMPOK_MENU.map((k) => ({ ...k, menu: k.menu.filter((m) => m.href !== "/pengurus/menu" && bolehMenu(sesi, m)) })).filter((k) => k.menu.length);
  // Di layar lebar, dua kelompok kecil yang berurutan berbagi satu baris.
  const separuh = new Set<number>();
  for (let i = 1; i < kelompok.length; i++) {
    if (kelompok[i - 1].menu.length < 3 && kelompok[i].menu.length < 3 && !separuh.has(i - 1)) separuh.add(i - 1).add(i);
  }
  return (
    <>
      <Panggung judul="Semua menu" ikon="menu" ringkas>
        Semua halaman yang bisa kamu buka dengan jabatanmu.
      </Panggung>
      <div className="flex flex-col gap-6 min-[1080px]:mx-auto min-[1080px]:grid min-[1080px]:w-[min(100%-2*var(--spacing-tepi),90rem)] min-[1080px]:grid-cols-2 min-[1080px]:*:w-full">
        {kelompok.map((k, i) => (
          <Bagian key={k.nama} judul={k.nama} className={separuh.has(i) ? "" : "min-[1080px]:col-span-2"}>
            <ul className={`grid gap-3 sm:max-[1079px]:grid-cols-2 ${separuh.has(i) || k.menu.length < 3 ? "min-[1080px]:grid-cols-2" : k.menu.length === 4 || k.menu.length > 6 ? "min-[1080px]:grid-cols-4" : "min-[1080px]:grid-cols-3"}`}>
              {k.menu.map((m) => (
                <li key={m.href} className="flex">
                  <Link href={m.href} className="pejal-garis flex w-full items-start gap-3.5 rounded-kartu bg-kertas p-3.5 text-base leading-snug sm:p-4">
                    <span className="grid size-11 flex-none place-items-center rounded-tombol bg-utama text-emas-muda">
                      <Ikon nama={m.ikon} ukuran={24} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-snug font-bold">{m.nama}</span>
                      <span className="mt-0.5 block text-pretty text-redup">{m.ket}</span>
                      {!!jumlah[m.href] && (
                        <span className="mt-2 flex">
                          <Label nada="bahaya">{jumlah[m.href]} menunggu</Label>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Bagian>
        ))}
      </div>
    </>
  );
}
