"use client";

import { useEffect } from "react";

/**
 * Mencatat letak kursor di dalam elemen ber-`data-arah` sebagai `--mx` dan `--my`, dari -1 sampai 1.
 * Kartu dan lambang di dalamnya memakai angka itu untuk mengikuti kursor; lihat bagian "Kesan tiga dimensi" di globals.css.
 * Tidak berjalan di layar sentuh dan saat pengunjung meminta gerak dikurangi.
 */
export function Arah() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let kini: HTMLElement | null = null;
    let bingkai = 0;

    function lepas() {
      cancelAnimationFrame(bingkai);
      kini?.style.removeProperty("--mx");
      kini?.style.removeProperty("--my");
      kini = null;
    }
    function gerak(p: PointerEvent) {
      const tujuan = p.pointerType === "mouse" && p.target instanceof Element ? p.target.closest<HTMLElement>("[data-arah]") : null;
      if (tujuan !== kini) lepas();
      if (!tujuan) return;
      kini = tujuan;
      cancelAnimationFrame(bingkai);
      bingkai = requestAnimationFrame(() => {
        const k = tujuan.getBoundingClientRect();
        const letak = (jarak: number, panjang: number) => Math.min(1, Math.max(-1, (jarak / panjang) * 2 - 1)).toFixed(3);
        tujuan.style.setProperty("--mx", letak(p.clientX - k.left, k.width));
        tujuan.style.setProperty("--my", letak(p.clientY - k.top, k.height));
      });
    }

    addEventListener("pointermove", gerak, { passive: true });
    document.documentElement.addEventListener("pointerleave", lepas);
    return () => {
      lepas();
      removeEventListener("pointermove", gerak);
      document.documentElement.removeEventListener("pointerleave", lepas);
    };
  }, []);

  return null;
}
