"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { useTenang } from "@/lib/useMedia";

const fitur = () => import("./fiturGerak").then((m) => m.default);

/** Lengkung yang sama dengan `--halus` di globals.css. */
export const HALUS = [0.22, 1, 0.36, 1] as const;

/**
 * Pengaturan Framer Motion untuk seluruh situs. Mesin geraknya diambil belakangan, supaya halaman tetap cepat terbuka,
 * dan semua geraknya dimatikan untuk pengunjung yang meminta gerak dikurangi.
 */
export function Gerak({ children }: { children: ReactNode }) {
  const tenang = useTenang();
  return (
    <LazyMotion features={fitur} strict>
      <MotionConfig reducedMotion="user" skipAnimations={tenang} transition={{ duration: 0.4, ease: HALUS }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
