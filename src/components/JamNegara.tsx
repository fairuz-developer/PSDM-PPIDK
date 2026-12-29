"use client";

import type { CSSProperties } from "react";
import { langit, jamDi, namaHari, selisihUtc } from "@/lib/tanggal";
import { useWaktu } from "@/lib/useWaktu";
import { Ikon } from "./Ikon";

const LANGIT = {
  malam: "from-[#17110b] to-utama text-kertas",
  fajar: "from-[#cfa46a] to-[#f3dfb6] text-tinta",
  siang: "from-[#f1dcae] to-kertas text-tinta",
  senja: "from-[#c98f52] to-[#ecc99a] text-tinta",
};
const NAMA = { malam: "Malam", fajar: "Pagi", siang: "Siang", senja: "Sore" };
/** Bintang di langit malam: letaknya dalam persen, lalu besarnya dalam piksel. */
const BINTANG = [[8, 30, 2], [17, 62, 3], [29, 18, 2], [38, 48, 2], [52, 12, 3], [61, 40, 2], [72, 22, 2], [83, 56, 3], [92, 26, 2]];

/** Jam di negara para pengurus. Langitnya ikut siang dan malam di sana, dengan matahari atau bulan di letaknya. */
export function JamNegara({ tempat }: { tempat: { negara: string; zona: string; siapa: string }[] }) {
  const sekarang = useWaktu();
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] sm:gap-[clamp(0.875rem,1.6vw,1.375rem)]">
      {tempat.map(({ negara, zona, siapa }) => {
        const saat = new Date(sekarang);
        const { tanggal, jam } = jamDi(saat, zona);
        const { rupa, bulan, jalan } = langit(jam);
        const lengkung = { left: `${8 + jalan * 78}%`, top: `${66 - Math.sin(jalan * Math.PI) * 52}%` } as CSSProperties;
        return (
          <li key={zona} className={`relative flex flex-col justify-end overflow-hidden rounded-kartu border border-garis bg-linear-to-b p-3 sm:min-h-[12.25rem] sm:rounded-panel sm:p-5 sm:pt-[6.5rem] shadow-[0_6px_0_var(--color-garis),0_14px_26px_rgb(56_38_14/0.16)] ${sekarang ? LANGIT[rupa] : "from-lembut to-kertas"}`}>
            {!!sekarang && (
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[6.5rem] max-sm:hidden">
                {rupa === "malam" && BINTANG.map(([x, y, b], i) => <span key={x} style={{ left: `${x}%`, top: `${y}%`, width: b, height: b, "--tunda": `${i * 0.5}s` } as CSSProperties} className="kerlip absolute rounded-full bg-emas-muda" />)}
                <span style={lengkung} className={`absolute grid size-11 place-items-center rounded-full ${bulan ? "text-emas-muda" : "bg-kertas/70 text-[#8a4b12] shadow-[0_0_26px_10px_rgb(255_246_214/0.75)]"}`}>
                  <Ikon nama={bulan ? "bulan" : "matahari"} ukuran={30} tebal={1.8} />
                </span>
              </span>
            )}
            <h3 className="text-base leading-snug font-bold sm:text-lg">{negara}</h3>
            <p className="judul text-[1.75rem] sm:text-[2.5rem] leading-[1.1] tabular-nums">
              {sekarang ? jam.replace(":", ".") : "--.--"}
              <span className="max-sm:text-base sm:text-[1.375rem]">{sekarang ? `.${String(saat.getSeconds()).padStart(2, "0")}` : ""}</span>
            </p>
            <p className="text-base leading-snug">
              {sekarang ? `${namaHari(tanggal)}, ${NAMA[rupa].toLowerCase()}, ${selisihUtc(saat, zona)}` : "Memuat jam"}
              <span className="block max-sm:hidden">{siapa}</span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
