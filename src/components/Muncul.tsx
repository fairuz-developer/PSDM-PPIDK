"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from "react";

let pengamat: IntersectionObserver | undefined;

function periksa(catatan: IntersectionObserverEntry[], ini: IntersectionObserver) {
  let urutan = 0;
  for (const { target, isIntersecting, boundingClientRect } of catatan) {
    const e = target as HTMLElement;
    if (isIntersecting && e.dataset.muncul) {
      // Yang muncul bersamaan, misalnya kartu sebaris, bergantian sebentar.
      e.style.setProperty("--giliran", `${Math.min(urutan++, 5) * 90}ms`);
      e.dataset.muncul = "tampil";
    } else if (!isIntersecting && boundingClientRect.top >= innerHeight) {
      e.dataset.muncul = "tunggu";
      continue;
    }
    ini.unobserve(e);
  }
}

/**
 * Isi yang naik pelan saat pertama kali terlihat. Yang sudah ada di layar sejak awal dibiarkan, dan tanpa
 * JavaScript semuanya tetap terlihat. Geraknya ada di globals.css.
 */
export function Muncul<T extends ElementType = "div">({ sebagai, ...isi }: { sebagai?: T } & ComponentPropsWithoutRef<T>) {
  const Wadah: ElementType = sebagai ?? "div";
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const e = ref.current!;
    pengamat ??= new IntersectionObserver(periksa, { rootMargin: "0px 0px -8% 0px" });
    pengamat.observe(e);
    return () => pengamat?.unobserve(e);
  }, []);

  return <Wadah ref={ref} {...isi} />;
}
