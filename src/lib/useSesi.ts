"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { panggil } from "./jadwal";
import type { Peran } from "./tipe";

/** Orang yang sedang masuk di browser ini. */
export type Sesi = {
  token: string;
  peran: Peran;
  /** "direktur", "bph", atau `slug` bidangnya. */
  asal: string;
  /** Hanya untuk BPH dan anggota. */
  nama?: string;
};

const TEMPAT = "psdm-sesi";
const pendengar = new Set<() => void>();
// Dipakai kalau browser tidak mengizinkan localStorage.
let ingatan: string | null = null;
// Token yang sudah dicocokkan dengan database sejak halaman dimuat.
let dicek = "";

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

export function keluar(sesi: Sesi) {
  panggil("keluar", { p_token: sesi.token });
  aturSesi(null);
}

export function useSesi(): Sesi | null {
  const teks = useSyncExternalStore(pantau, baca, () => null);
  const sesi = useMemo<Sesi | null>(() => {
    try {
      const isi = teks && JSON.parse(teks);
      // Sesi dari cara masuk yang lama tidak punya peran.
      return isi?.peran ? isi : null;
    } catch {
      return null;
    }
  }, [teks]);

  // Sekali tiap halaman dimuat: keluar kalau sesinya sudah habis atau kodenya sudah diganti.
  useEffect(() => {
    if (!sesi || dicek === sesi.token) return;
    const { token } = sesi;
    dicek = token;
    panggil<Omit<Sesi, "token">>("profil", { p_token: token }).then((hasil) => {
      if (!baca()?.includes(token)) return;
      if (!hasil.galat) aturSesi({ ...hasil, token });
      else if (hasil.galat === "sesi-habis") aturSesi(null);
    });
  }, [sesi]);

  return sesi;
}
