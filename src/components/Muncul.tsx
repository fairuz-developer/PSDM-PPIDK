"use client";

import { animate } from "motion/mini";
import { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from "react";
import { HALUS } from "./Gerak";

let pengamat: IntersectionObserver | undefined;

function periksa(catatan: IntersectionObserverEntry[], ini: IntersectionObserver) {
  let urutan = 0;
  for (const { target, isIntersecting, boundingClientRect } of catatan) {
    const e = target as HTMLElement;
    if (isIntersecting && e.dataset.muncul) {
      delete e.dataset.muncul;
      // Yang muncul bersamaan, misalnya kartu sebaris, bergantian sebentar.
      const gerak = animate(e, { opacity: [0, 1], transform: ["translateY(28px)", "translateY(0)"] }, { duration: 0.5, delay: Math.min(urutan++, 5) * 0.08, ease: HALUS });
      gerak.then(() => {
        e.style.opacity = e.style.transform = "";
      });
    } else if (!isIntersecting && boundingClientRect.top >= innerHeight) {
      e.dataset.muncul = "tunggu";
      continue;
    }
    ini.unobserve(e);
  }
}

/**
 * Isi yang memudar masuk sambil naik sedikit saat pertama kali terlihat. Yang sudah ada di layar sejak awal dibiarkan,
 * dan tanpa JavaScript semuanya tetap terlihat.
 */
export function Muncul<T extends ElementType = "div">({ sebagai, ...isi }: { sebagai?: T } & ComponentPropsWithoutRef<T>) {
  const Wadah: ElementType = sebagai ?? "div";
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const e = ref.current!;
    pengamat ??= new IntersectionObserver(periksa, { rootMargin: "0px 0px -8% 0px" });
    pengamat.observe(e);
    return () => pengamat?.unobserve(e);
  }, []);

  return <Wadah ref={ref} {...isi} />;
}
