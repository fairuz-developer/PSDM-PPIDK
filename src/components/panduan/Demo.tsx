"use client";

import { useInView } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTenang } from "@/lib/useMedia";
import { HALUS } from "../Gerak";
import { Ikon } from "../Ikon";
import { ADEGAN } from "./adegan";
import { letakTuju } from "./letakTuju";

/** Jeda sebelum setiap klik, lalu lamanya hasil akhir terlihat, dalam milidetik. Satu putaran 3 sampai 6 detik. */
const KLIK = 1300;
const HASIL = 2600;
const ISTIRAHAT = { left: "82%", top: "88%" };

/**
 * Demo pendek yang berulang: kursor bergerak, mengklik, lalu hasilnya muncul. Hanya berputar selama terlihat. Untuk
 * yang mengurangi gerak di perangkatnya, yang tampil gambar diam dari hasil akhirnya.
 */
export function Demo({ id, nama }: { id: string; nama: string }) {
  const { klik, layar } = ADEGAN[id];
  const tenang = useTenang();
  const [n, setN] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [kursor, setKursor] = useState(ISTIRAHAT);
  const wadah = useRef<HTMLDivElement>(null);
  const terlihat = useInView(wadah, { amount: 0.5 });
  const jalan = terlihat && !jeda && !tenang;
  const langkah = tenang ? klik.length : n;

  useEffect(() => {
    if (!jalan) return;
    const habis = n === klik.length;
    const nanti = setTimeout(() => {
      if (habis) setKursor(ISTIRAHAT);
      setN(habis ? 0 : n + 1);
    }, habis ? HASIL : KLIK);
    return () => clearTimeout(nanti);
  }, [jalan, n, klik.length]);

  // Setelah klik terakhir, kursornya tinggal di tempat yang baru diklik.
  useLayoutEffect(() => {
    if (!jalan && !tenang) return;
    const menuju = () => {
      const letak = letakTuju(wadah.current!, klik[Math.min(langkah, klik.length - 1)]);
      if (letak) setKursor(letak);
    };
    if (tenang || langkah === klik.length) return menuju();
    const nanti = setTimeout(menuju, 350);
    return () => clearTimeout(nanti);
  }, [jalan, tenang, langkah, klik]);

  return (
    <div className="relative overflow-hidden rounded-kartu border border-emas bg-utama p-2.5 pb-3">
      <div ref={wadah} aria-hidden="true" className="relative mx-auto flex h-[236px] w-full max-w-[340px] flex-col overflow-hidden rounded-[10px] bg-halaman text-tinta select-none">
        {layar(langkah)}
        <m.div initial={false} animate={kursor} transition={{ duration: 0.5, ease: HALUS }} className="pointer-events-none absolute z-10 size-0">
          {langkah > 0 && !tenang && <span key={langkah} className="riak absolute -top-5 -left-5 size-10 rounded-full border-[3px] border-[#A81E22]" />}
          <svg viewBox="0 0 24 28" width="24" height="28" className="absolute -top-0.5 -left-1 drop-shadow-[0_2px_3px_rgb(20_12_6/0.5)]">
            <path d="M3 2L20.5 14.5L12.8 15.6L17 24.2L13 26L8.9 17.4L3 22.5Z" fill="#fcf9f1" stroke="#231a0e" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </m.div>
      </div>
      <button
        type="button"
        onClick={() => setJeda(!jeda)}
        aria-label={`${jeda ? "Putar" : "Jeda"} demo ${nama}`}
        className="absolute right-0 bottom-0 z-20 grid size-11 place-items-center rounded-tl-kartu bg-utama text-kertas -outline-offset-4 hover:bg-perunggu focus-visible:outline-kertas motion-reduce:hidden"
      >
        <Ikon nama={jeda ? "putar" : "jeda"} ukuran={18} tebal={2.2} />
      </button>
    </div>
  );
}
