"use client";

import type panduan from "@content/panduan.json";
import { useSpring } from "motion/react";
import * as m from "motion/react-m";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { hentikanTur } from "@/lib/tur";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";

/** Jarak sorotan ke yang disorot, jarak kotak penjelasan ke sorotan, dan jaraknya ke tepi layar. */
const RUANG = 8;
const JARAK = 26;
const TEPI = 12;
const PEGAS = { visualDuration: 0.35, bounce: 0 };

const jepit = (n: number, a: number, b: number) => Math.min(Math.max(n, a), Math.max(a, b));

/**
 * Tur yang menyorot satu fitur setiap langkah dan berpindah halaman sendiri. Yang disorot adalah elemen dengan
 * `data-tur` yang sama dengan `id` langkahnya di content/panduan.json.
 */
export function SorotanTur({ tur, bidang }: { tur: (typeof panduan)["tur"]; bidang: string }) {
  const router = useRouter();
  const alamat = usePathname();
  const [n, setN] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const kotak = useRef<HTMLDivElement>(null);
  const [atas, setAtas] = useState(true);
  const [ada, setAda] = useState(false);
  const { id, judul, isi } = tur[n];
  // Menu ada di semua halaman, jadi langkahnya tidak perlu berpindah.
  const tujuan = { menu: null, kalender: "/kalender", filter: "/kalender", bidang: `/bidang/${bidang}`, struktur: "/struktur", peta: "/peta" }[id] ?? null;

  // Letak sorotan, kotak penjelasan, dan penunjuknya. Semuanya mengikuti dengan halus.
  const [x, y, w, h] = [useSpring(0, PEGAS), useSpring(0, PEGAS), useSpring(0, PEGAS), useSpring(0, PEGAS)];
  const [kx, ky, px] = [useSpring(0, PEGAS), useSpring(0, PEGAS), useSpring(0, PEGAS)];

  useLayoutEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  const pindahHalaman = useEffectEvent(() => {
    if (tujuan && alamat !== tujuan) router.push(tujuan);
  });
  const cocok = useEffectEvent(() => !tujuan || location.pathname === tujuan);

  useEffect(() => {
    const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let bingkai = 0;
    let mulai = 0;
    // Digulir sedikit setelah halaman baru kembali ke atas, lalu dirapikan sekali lagi setelah isinya selesai bergerak masuk.
    const gulir = [90, 850];
    let pertama = !x.get() && !w.get();
    pindahHalaman();
    const ikuti = (waktu: number) => {
      bingkai = requestAnimationFrame(ikuti);
      const k = kotak.current;
      const e = cocok() ? document.querySelector<HTMLElement>(`[data-tur="${id}"]`) : null;
      if (!k) return;
      const [lebar, tinggi, kl, kt] = [document.documentElement.clientWidth, innerHeight, k.offsetWidth, k.offsetHeight];
      const taruh = (nilai: [typeof x, number][]) => nilai.forEach(([pegas, angka]) => (tenang || pertama ? pegas.jump(angka) : pegas.set(angka)));
      setAda(!!e);
      if (!e) {
        // Halamannya sedang dibuka. Kotak penjelasannya menunggu di tengah.
        taruh([[kx, (lebar - kl) / 2], [ky, (tinggi - kt) / 2], [x, lebar / 2], [y, tinggi / 2], [w, 0], [h, 0]]);
        pertama = false;
        return;
      }
      const r = e.getBoundingClientRect();
      const muat = r.height + kt + JARAK + TEPI * 2 + RUANG * 2 <= tinggi;
      mulai ||= waktu;
      if (waktu - mulai > gulir[0]) {
        gulir.shift();
        const sisa = muat ? (tinggi - r.height - kt - JARAK) / 2 : TEPI + RUANG;
        scrollBy({ top: r.top - sisa, behavior: tenang ? "instant" : "smooth" });
      }
      const [sx, sy] = [jepit(r.left - RUANG, 4, lebar), jepit(r.top - RUANG, 4, tinggi)];
      const kanan = Math.min(r.right + RUANG, lebar - 4);
      let bawah = Math.min(r.bottom + RUANG, tinggi - 4);
      // Di bawah sorotan kalau cukup, kalau tidak di atasnya. Yang lebih tinggi dari layar disorot sebagian.
      const diBawah = bawah + JARAK + kt + TEPI <= tinggi || sy - JARAK - kt < TEPI;
      if (diBawah) bawah = Math.min(bawah, tinggi - TEPI - kt - JARAK);
      const kiri = jepit((sx + kanan) / 2 - kl / 2, TEPI, lebar - kl - TEPI);
      setAtas(diBawah);
      taruh([
        [x, sx],
        [y, sy],
        [w, kanan - sx],
        [h, Math.max(bawah - sy, 24)],
        [kx, kiri],
        [ky, diBawah ? Math.max(bawah, sy + 24) + JARAK : sy - JARAK - kt],
        [px, jepit((sx + kanan) / 2 - kiri, 28, kl - 28)],
      ]);
      pertama = false;
    };
    bingkai = requestAnimationFrame(ikuti);
    return () => cancelAnimationFrame(bingkai);
  }, [id, x, y, w, h, kx, ky, px]);

  const akhir = n === tur.length - 1;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="judul-tur"
      onCancel={(e) => {
        e.preventDefault();
        hentikanTur();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none animate-none! overflow-hidden bg-transparent text-tinta backdrop:animate-none! backdrop:bg-transparent"
    >
      {/* Yang gelap adalah bayangan dari kotak sorotannya, jadi yang di dalam kotak tetap terang. */}
      <m.div aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ left: x, top: y, width: w, height: h }} className="absolute rounded-kartu shadow-[0_0_0_3px_var(--sorotan),0_0_0_200vmax_rgb(24_16_8/0.74)]" />
      <m.div ref={kotak} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ x: kx, y: ky }} className="absolute top-0 left-0 w-[min(23.5rem,calc(100vw-24px))] rounded-kartu border border-emas bg-kertas shadow-[0_18px_44px_rgb(20_12_6/0.5)]">
        {ada && (
          <m.span aria-hidden="true" style={{ x: px }} className={`absolute left-0 ${atas ? "bottom-full" : "top-full"}`}>
            <m.svg
              key={id}
              viewBox="0 0 28 22"
              width="28"
              height="22"
              animate={{ y: atas ? [0, -5, 0] : [0, 5, 0] }}
              transition={{ duration: 0.5, repeat: 7, ease: "easeInOut" }}
              className={`-ml-3.5 block fill-emas ${atas ? "" : "rotate-180"}`}
            >
              <path d="M14 1L26 21H2Z" />
            </m.svg>
          </m.span>
        )}
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <div aria-live="polite" className="flex flex-col gap-1.5">
            <p className="text-base font-semibold text-redup">
              {n + 1} dari {tur.length}
            </p>
            <m.div key={id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              <h2 id="judul-tur" className="judul text-[1.375rem] leading-tight">
                {judul}
              </h2>
              <p className="mt-1.5 text-base text-pretty">{isi}</p>
            </m.div>
          </div>
          <span aria-hidden="true" className="flex gap-1.5">
            {tur.map((t, i) => (
              <span key={t.id} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === n ? "w-6 bg-utama" : i < n ? "w-1.5 bg-emas" : "w-1.5 bg-garis"}`} />
            ))}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={hentikanTur} className={`mr-auto min-h-11 pr-2 font-semibold underline underline-offset-4 hover:decoration-2 ${akhir ? "invisible" : ""}`}>
              Lewati
            </button>
            {n > 0 && (
              <button type="button" onClick={() => setN(n - 1)} className={`${TOMBOL_BIASA} px-4! [--tebal:4px]`}>
                Kembali
              </button>
            )}
            <button type="button" autoFocus onClick={() => (akhir ? hentikanTur() : setN(n + 1))} className={`${TOMBOL_UTAMA} px-5! [--tebal:4px]`}>
              {akhir ? "Selesai" : "Lanjut"}
            </button>
          </div>
        </div>
      </m.div>
    </dialog>
  );
}
