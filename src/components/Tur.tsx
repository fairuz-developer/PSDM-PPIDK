"use client";

import type panduan from "@content/panduan.json";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { mulaiTur, pantauTur, sudahLihatTur, tandaiTur, turBerjalan } from "@/lib/tur";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";

// Sorotannya baru diunduh saat turnya dimulai.
const SorotanTur = dynamic(() => import("./SorotanTur").then((x) => x.SorotanTur), { ssr: false });

type Isi = Pick<typeof panduan, "ajakan" | "tur"> & { bidang: string };

/** Ajakan tur untuk yang baru pertama kali membuka website, dan turnya kalau sedang berjalan. */
export function Tur({ ajakan, tur, bidang }: Isi) {
  const sudah = useSyncExternalStore(pantauTur, sudahLihatTur, () => true);
  const berjalan = useSyncExternalStore(pantauTur, turBerjalan, () => false);
  const alamat = usePathname();
  const [siap, setSiap] = useState(false);
  // Ditunggu sebentar supaya halamannya terlihat dulu. Tidak muncul di Ruang Pengurus, supaya tidak menutupi formulirnya.
  useEffect(() => {
    const nanti = setTimeout(() => setSiap(true), 1200);
    return () => clearTimeout(nanti);
  }, []);
  const ajak = siap && !sudah && !berjalan && !alamat.startsWith("/pengurus");

  return (
    <>
      <AnimatePresence>
        {ajak && (
          <m.section
            aria-labelledby="ajakan-tur"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }}
            className="fixed inset-x-3 bottom-3 z-10 flex flex-col gap-3 rounded-kartu border border-emas bg-kertas p-4 shadow-[0_4px_0_var(--sisi-emas),0_18px_44px_rgb(30_20_10/0.45)] sm:right-auto sm:bottom-6 sm:left-6 sm:w-[24rem] sm:p-5 print:hidden"
          >
            <div>
              <h2 id="ajakan-tur" className="judul text-xl leading-tight">
                {ajakan.judul}
              </h2>
              <p className="mt-1 text-base text-redup">{ajakan.isi}</p>
            </div>
            <div className="flex gap-2.5">
              <button type="button" onClick={mulaiTur} className={`${TOMBOL_UTAMA} flex-1 [--tebal:4px]`}>
                {ajakan.mulai}
              </button>
              <button type="button" onClick={tandaiTur} className={`${TOMBOL_BIASA} flex-1 [--tebal:4px]`}>
                {ajakan.lewati}
              </button>
            </div>
          </m.section>
        )}
      </AnimatePresence>
      {berjalan && <SorotanTur tur={tur} bidang={bidang} />}
    </>
  );
}
