"use client";

import { useLayoutEffect, useRef } from "react";

/** Penanda menu yang bergeser dari menu sebelumnya ke menu yang baru dipilih. Pasang ref-nya di latar menu yang aktif. */
export function usePenanda(kunci: string) {
  const ref = useRef<HTMLSpanElement>(null);
  const lalu = useRef<{ x: number; lebar: number } | null>(null);
  useLayoutEffect(() => {
    const latar = ref.current;
    const menu = latar?.closest("li");
    // Menu yang sedang tersembunyi di HP lebarnya nol.
    const kini = menu?.offsetWidth ? { x: menu.offsetLeft, lebar: menu.offsetWidth } : null;
    const dari = lalu.current;
    lalu.current = kini;
    if (!latar || !kini || !dari || dari.x === kini.x || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gerak = latar.animate([{ transform: `translateX(${dari.x - kini.x}px) scaleX(${dari.lebar / kini.lebar})` }, { transform: "none" }], {
      duration: 420,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    return () => gerak.cancel();
  }, [kunci]);
  return ref;
}
