"use client";

import { useState } from "react";
import { Ikon } from "./Ikon";

/**
 * Pita emas dengan tulisan sambutan yang berjalan. Isinya ditulis berulang supaya sambungannya tidak terlihat,
 * tetapi pembaca layar hanya membacanya sekali. Kalau pengunjung meminta gerak dikurangi, tulisannya diam.
 */
export function Sambutan({ teks }: { teks: string }) {
  const [jeda, setJeda] = useState(false);
  return (
    <div data-jeda={jeda || undefined} className="relative flex items-center bg-emas text-utama-tua shadow-[inset_0_-4px_0_var(--sisi-emas),inset_0_2px_0_rgb(255_255_255/0.4)]">
      <div className="relative min-w-0 flex-1 overflow-hidden before:absolute before:inset-y-1 before:left-0 before:z-[1] before:w-10 before:bg-linear-to-r before:from-emas before:to-emas/0 motion-reduce:before:hidden md:ml-[calc(var(--spacing-pinggir)+6.25rem)]">
        {/* Lama putarannya ikut panjang tulisan, jadi kecepatannya tetap sama kalau isinya diganti. */}
        <div style={{ "--lama": `${Math.round(teks.length * 0.34)}s` } as React.CSSProperties} className="jalan flex w-max motion-reduce:w-full">
          {[0, 1, 2, 3].map((i) => (
            <p
              key={i}
              aria-hidden={i > 0 || undefined}
              className={`judul flex min-w-[50vw] flex-none items-center justify-between py-1.5 sm:py-2.5 text-[clamp(1.0625rem,1.75vw,1.4375rem)] whitespace-nowrap motion-reduce:min-w-0 motion-reduce:flex-1 motion-reduce:px-4 motion-reduce:text-balance motion-reduce:whitespace-normal ${i ? "motion-reduce:hidden" : ""}`}
            >
              {teks}
              <span aria-hidden="true" className="mx-7 size-2.5 flex-none rotate-45 bg-utama motion-reduce:hidden" />
            </p>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setJeda(!jeda)}
        aria-label={jeda ? "Jalankan gerakan" : "Hentikan gerakan"}
        className="grid min-h-12 w-12 flex-none place-items-center self-stretch bg-utama text-kertas -outline-offset-4 hover:bg-utama-tua focus-visible:outline-kertas motion-reduce:hidden"
      >
        <Ikon nama={jeda ? "putar" : "jeda"} tebal={2.2} />
      </button>
    </div>
  );
}
