"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { panggil } from "./jadwal";
import type { Jabatan, Proker } from "./tipe";

/** Pengurus yang sedang masuk di browser ini. */
export type Sesi = {
  token: string;
  /** "direktur" atau `slug` bidangnya. */
  asal: string;
  /** Ketiganya kosong untuk Direktur. */
  id?: string;
  nama?: string;
  jabatan?: Jabatan;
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
      return teks ? JSON.parse(teks) : null;
    } catch {
      return null;
    }
  }, [teks]);

  // Sekali tiap halaman dimuat: ambil jabatan terbaru, dan keluar kalau akunnya sudah dihapus.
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

/** Aturan yang sama diperiksa lagi di database. Di sini hanya untuk menampilkan tombolnya. */
export const bolehKelola = (sesi: Sesi, p: Proker) =>
  !!p.dariForm &&
  (sesi.asal === "direktur" ||
    (sesi.asal === p.bidang.slug && (sesi.jabatan === "kepala" || sesi.jabatan === "sekretaris" || (!!sesi.id && p.pembuat === sesi.id))));
