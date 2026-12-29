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
  return (
    <>
      <Panggung judul="Semua menu" ikon="menu" ringkas>
        Semua halaman yang bisa kamu buka dengan jabatanmu.
      </Panggung>
      {KELOMPOK_MENU.map((k) => {
        const menu = k.menu.filter((m) => m.href !== "/pengurus/menu" && bolehMenu(sesi, m));
        return (
          menu.length > 0 && (
            <Bagian key={k.nama} judul={k.nama}>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3">
                {menu.map((m) => (
                  <li key={m.href} className="flex">
                    <Link href={m.href} className="pejal-garis flex w-full items-start gap-3.5 rounded-kartu bg-kertas p-4 text-base leading-snug">
                      <Ikon nama={m.ikon} ukuran={26} className="mt-0.5 text-aksen-tua" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-bold">{m.nama}</span>
                        <span className="block text-pretty text-redup">{m.ket}</span>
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
          )
        );
      })}
    </>
  );
}
