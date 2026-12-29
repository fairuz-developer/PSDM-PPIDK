"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TOMBOL_BIASA } from "../Formulir";
import { Ikon } from "../Ikon";
import { SEMUA_BAB } from "./bab";

/** Jeda sampai jarinya mengetuk, lalu sampai langkah berikutnya, dalam milidetik. */
const KETUK = 1500;
const LANJUT = 4000;

type Letak = { bab: number; n: number; sudah: boolean };

const berikut = ({ bab, n }: Letak): Letak => (n + 1 < SEMUA_BAB[bab].langkah.length ? { bab, n: n + 1, sudah: false } : { bab: (bab + 1) % SEMUA_BAB.length, n: 0, sudah: false });
const sebelum = ({ bab, n }: Letak): Letak => {
  if (n) return { bab, n: n - 1, sudah: false };
  const lalu = (bab + SEMUA_BAB.length - 1) % SEMUA_BAB.length;
  return { bab: lalu, n: SEMUA_BAB[lalu].langkah.length - 1, sudah: false };
};

/**
 * Tutorial yang berputar sendiri: jarinya bergerak ke tombol, mengetuk, lalu layarnya berubah. Untuk yang mematikan
 * animasi di perangkatnya, langkahnya diam dan berpindah dengan tombol.
 */
export function Panduan() {
  const [letak, setLetak] = useState<Letak>({ bab: 0, n: 0, sudah: false });
  const [putar, setPutar] = useState(true);
  const layar = useRef<HTMLDivElement>(null);
  const jari = useRef<HTMLDivElement>(null);
  const { bab, n, sudah } = letak;
  const b = SEMUA_BAB[bab];

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ketuk: ReturnType<typeof setTimeout> | undefined;
    let lanjut: ReturnType<typeof setTimeout> | undefined;
    const berhenti = () => {
      clearTimeout(ketuk);
      clearTimeout(lanjut);
    };
    const jalan = () => {
      berhenti();
      ketuk = setTimeout(() => setLetak((x) => (x.bab === bab && x.n === n ? { ...x, sudah: true } : x)), KETUK);
      if (putar) lanjut = setTimeout(() => setLetak(berikut), LANJUT);
    };
    // Hanya berputar selama terlihat, supaya langkahnya tidak terlewat dan baterai HP tidak terbuang.
    const awas = new IntersectionObserver(([e]) => (e.isIntersecting ? jalan() : berhenti()), { threshold: 0.4 });
    awas.observe(layar.current!);
    return () => {
      awas.disconnect();
      berhenti();
    };
  }, [bab, n, putar]);

  // Jarinya diletakkan di tengah tombol yang dituju. Dihitung dari letak akhirnya, karena jendelanya bisa masih bergerak
  // naik, dan dalam persen supaya tetap pas saat layarnya berubah ukuran.
  const tuju = b.langkah[n].tuju;
  useLayoutEffect(() => {
    const wadah = layar.current!;
    const t = wadah.querySelector<HTMLElement>(`[data-tuju="${tuju}"]`);
    if (!t) return;
    let x = t.offsetWidth / 2;
    let y = t.offsetHeight / 2;
    for (let e: HTMLElement | null = t; e && e !== wadah; e = e.offsetParent as HTMLElement | null) {
      // Garis tepi wadahnya tidak termasuk di offsetLeft dan offsetTop.
      x += e.offsetLeft + (e === t ? 0 : e.clientLeft);
      y += e.offsetTop + (e === t ? 0 : e.clientTop);
    }
    jari.current!.style.left = `${(x / wadah.offsetWidth) * 100}%`;
    jari.current!.style.top = `${(y / wadah.offsetHeight) * 100}%`;
  }, [bab, n, tuju]);

  const ke = (baru: Letak) => {
    setLetak(baru);
    setPutar(false);
  };

  return (
    <div className="gerak-[naik] panel flex flex-col gap-4 p-3.5 [--tunda:260ms] sm:gap-6 sm:p-[clamp(1.25rem,2.4vw,2.25rem)]">
      <div role="group" aria-label="Pilih yang ingin dipelajari" className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-1.5 [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:px-0">
        {SEMUA_BAB.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={i === bab}
            onClick={() => {
              setLetak({ bab: i, n: 0, sudah: false });
              setPutar(true);
            }}
            className="flex min-h-11 flex-none items-center gap-2 rounded-tombol border border-putus bg-kertas px-3 text-base leading-tight font-semibold hover:bg-lembut aria-pressed:border-utama aria-pressed:bg-utama aria-pressed:text-kertas sm:px-3.5"
          >
            <Ikon nama={x.ikon} ukuran={18} />
            {x.nama}
          </button>
        ))}
      </div>

      <div className="grid items-center gap-5 md:grid-cols-[minmax(300px,0.9fr)_1fr] md:gap-10">
        <div className="relative flex justify-center overflow-hidden rounded-kartu bg-linear-to-br from-utama to-utama-tua px-3 py-4 sm:py-8">
          <svg aria-hidden="true" viewBox="-200 -200 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full fill-none stroke-emas opacity-35">
            <path d="M0 -190L190 0L0 190L-190 0ZM0 -250L250 0L0 250L-250 0ZM0 -310L310 0L0 310L-310 0Z" strokeWidth="1.5" />
          </svg>
          <div aria-hidden="true" className="relative w-[270px] rounded-[26px] border border-emas bg-hitam p-2 shadow-[0_8px_0_rgb(20_12_6/0.7),0_24px_40px_rgb(20_12_6/0.55)]">
            <div ref={layar} className="relative flex h-[420px] flex-col overflow-hidden rounded-[19px] bg-halaman text-tinta select-none">
              {b.layar(n, sudah)}
              <div ref={jari} className="pointer-events-none absolute top-1/2 left-1/2 z-10 transition-[left,top] duration-[900ms] ease-(--halus) motion-reduce:transition-none">
                {sudah && <span key={`${bab}-${n}`} className="riak absolute -top-5 -left-5 size-10 rounded-full border-[3px] border-[#A81E22]" />}
                <svg viewBox="0 0 34 40" width="34" height="40" className={`absolute top-1.5 -left-3 origin-top drop-shadow-[0_3px_4px_rgb(20_12_6/0.5)] transition-[scale] duration-200 ${sudah ? "" : "scale-110"}`}>
                  <path
                    d="M12 3C14.5 3 16 4.8 16 7V17L25 19.2C28.4 20 30 22.6 29.4 26L28 33.5C27.6 35.8 25.8 37.5 23.4 37.5H16.5C14.6 37.5 13 36.7 11.8 35.2L4.4 25.8C3.2 24.2 3.4 22.2 4.8 21C6.2 19.8 7.8 20 8 20.2V7C8 4.8 9.5 3 12 3Z"
                    fill="#fcf9f1"
                    stroke="#231a0e"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3.5 sm:gap-5">
          <div>
            <h2 className="judul text-2xl leading-tight sm:text-[2rem]">{b.nama}</h2>
            <p className="mt-0.5 text-base text-redup">Untuk {b.untuk.replace(/^Semua/, "semua")}</p>
          </div>
          <ol className="flex flex-col gap-1.5 sm:gap-2">
            {b.langkah.map((l, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-current={i === n ? "step" : undefined}
                  onClick={() => ke({ bab, n: i, sudah: false })}
                  className="group relative flex min-h-11 w-full items-start gap-3 overflow-hidden rounded-tombol border border-transparent px-2.5 py-2 text-left text-base leading-snug hover:bg-lembut aria-[current]:border-garis aria-[current]:bg-kertas aria-[current]:font-semibold sm:px-3 sm:py-2.5 sm:text-[1.0625rem]"
                >
                  <span className="grid size-6 flex-none place-items-center rounded-full bg-garis-muda text-sm font-bold group-aria-[current]:bg-utama group-aria-[current]:text-kertas sm:size-7">{i + 1}</span>
                  <span className="min-w-0 flex-1 pt-0.5">{l.kata}</span>
                  {i === n && putar && <span key={`${bab}-${n}`} style={{ "--lama": `${LANJUT}ms` } as React.CSSProperties} className="maju-terus absolute inset-x-0 bottom-0 h-[3px] origin-left bg-emas" />}
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" aria-label="Langkah sebelumnya" onClick={() => ke(sebelum(letak))} className={`${TOMBOL_BIASA} px-3.5! [--tebal:4px]`}>
              <Ikon nama="kiri" />
            </button>
            <button type="button" onClick={() => setPutar(!putar)} className={`${TOMBOL_BIASA} [--tebal:4px] motion-reduce:hidden`}>
              <Ikon nama={putar ? "jeda" : "putar"} />
              {putar ? "Jeda" : "Putar"}
            </button>
            <button type="button" aria-label="Langkah berikutnya" onClick={() => ke(berikut(letak))} className={`${TOMBOL_BIASA} px-3.5! [--tebal:4px]`}>
              <Ikon nama="kanan" />
            </button>
            <Link href={b.href} className="ml-auto flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 hover:decoration-2">
              {b.coba}
              <Ikon nama="panah" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
