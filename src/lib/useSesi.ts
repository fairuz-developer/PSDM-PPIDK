"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Pengurus yang sedang masuk di browser ini. */
export type Sesi = { token: string; asal: string };

const TEMPAT = "psdm-sesi";
const pendengar = new Set<() => void>();
// Dipakai kalau browser tidak mengizinkan localStorage.
let ingatan: string | null = null;

function baca() {
  try {
    return localStorage.getItem(TEMPAT);
  } catch {
    return ingatan;
  }
}

function pantau(berubah: () => void) {
  pendengar.add(berubah);
  addEventListener("storage", berubah);
  return () => {
    pendengar.delete(berubah);
    removeEventListener("storage", berubah);
  };
}

export function aturSesi(sesi: Sesi | null) {
  ingatan = sesi && JSON.stringify(sesi);
  try {
    if (ingatan) localStorage.setItem(TEMPAT, ingatan);
    else localStorage.removeItem(TEMPAT);
  } catch {}
  pendengar.forEach((berubah) => berubah());
}

export function useSesi(): Sesi | null {
  const teks = useSyncExternalStore(pantau, baca, () => null);
  return useMemo(() => {
    try {
      return teks ? JSON.parse(teks) : null;
    } catch {
      return null;
    }
  }, [teks]);
}
