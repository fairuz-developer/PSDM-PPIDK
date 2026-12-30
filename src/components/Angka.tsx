"use client";

import { animate, useInView } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { HALUS } from "./Gerak";

const tenang = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Angka yang berhitung naik saat terlihat di layar, dan berhitung lagi saat nilainya berganti. Pembaca layar langsung membaca angka akhirnya. */
export function Angka({ nilai, satuan = "" }: { nilai: number; satuan?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const kini = useRef(0);
  const terlihat = useInView(ref, { once: true });

  // Dikembalikan ke nol sebelum terlihat. Tanpa JavaScript, angka akhirnya sudah tertulis dari server.
  useLayoutEffect(() => {
    if (!tenang()) ref.current!.textContent = String(kini.current);
  }, [nilai]);

  useEffect(() => {
    if (!terlihat) return;
    const tulis = (n: number) => {
      kini.current = Math.round(n);
      if (ref.current) ref.current.textContent = String(kini.current);
    };
    if (tenang()) return tulis(nilai);
    const jalan = animate(kini.current, nilai, { duration: 0.5, ease: HALUS, onUpdate: tulis });
    return () => jalan.stop();
  }, [terlihat, nilai]);

  return (
    <span className="tabular-nums">
      <span ref={ref} aria-hidden="true">
        {nilai}
      </span>
      <span className="sr-only">{nilai}</span>
      {satuan}
    </span>
  );
}
