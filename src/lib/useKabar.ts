"use client";

import { useCallback, useSyncExternalStore } from "react";
import { panggil } from "./jadwal";
import type { BarisKabar, Kabar } from "./kerja";
import { aturSesi, useSesi, type Sesi } from "./useSesi";

const TIAP = 30_000;
const TEMPAT = "psdm-dibaca";
const LAMA_MUNCUL = 9000;

type Isi = {
  kabar: Kabar | null;
  /** Kabar orang lain yang datang selagi halaman terbuka. */
  muncul: BarisKabar | null;
  /** Kabar sampai saat ini sudah dilihat. */
  dibaca: string;
};

const KOSONG: Isi = { kabar: null, muncul: null, dibaca: "" };
const pendengar = new Set<() => void>();
let sesiSekarang: Sesi | null = null;
let isi = KOSONG;
let jam: ReturnType<typeof setInterval> | undefined;
let jamMuncul: ReturnType<typeof setTimeout> | undefined;
let terakhir = 0;

function atur(baru: Partial<Isi>) {
  isi = { ...isi, ...baru };
  pendengar.forEach((p) => p());
}

function bacaDibaca() {
  try {
    return localStorage.getItem(TEMPAT);
  } catch {
    return null;
  }
}

export const punyaku = (k: BarisKabar, sesi: Sesi) => k.peran === sesi.peran && k.asal === sesi.asal && (k.nama ?? undefined) === (sesi.nama ?? undefined);

/** Mengambil kabar terbaru sekarang juga, misalnya setelah menyimpan sesuatu. */
export async function segarkanKabar() {
  const sesi = sesiSekarang;
  if (!sesi) return;
  terakhir = Date.now();
  const hasil = await panggil<Kabar>("kabar", { p_token: sesi.token });
  if (sesi.token !== sesiSekarang?.token) return;
  if (hasil.galat) {
    // Kalau internet terputus sebentar, kabar yang lama tetap ditampilkan.
    if (hasil.galat === "sesi-habis") aturSesi(null);
    return;
  }
  const lama = isi.kabar && new Set(isi.kabar.kabar.map((k) => k.id));
  const muncul = lama && hasil.kabar.find((k) => !lama.has(k.id) && !punyaku(k, sesi));
  if (muncul) {
    clearTimeout(jamMuncul);
    jamMuncul = setTimeout(() => atur({ muncul: null }), LAMA_MUNCUL);
  }
  atur({
    kabar: hasil,
    ...(muncul && { muncul }),
    // Yang baru pertama kali masuk melihat kabar tiga hari terakhir sebagai kabar baru.
    dibaca: isi.dibaca || bacaDibaca() || new Date(Date.now() - 3 * 86_400_000).toISOString(),
  });
}

export function tandaiDibaca() {
  const dibaca = isi.kabar?.kabar[0]?.pada;
  if (!dibaca || dibaca === isi.dibaca) return;
  try {
    localStorage.setItem(TEMPAT, dibaca);
  } catch {}
  atur({ dibaca });
}

export const tutupMuncul = () => atur({ muncul: null });

function denyut() {
  if (!document.hidden && Date.now() - terakhir > TIAP - 1000) segarkanKabar();
}

function pantau(sesi: Sesi | null, berubah: () => void) {
  if (sesi?.token !== sesiSekarang?.token) {
    sesiSekarang = sesi;
    isi = KOSONG;
    terakhir = 0;
  }
  pendengar.add(berubah);
  if (sesi && !jam) {
    jam = setInterval(denyut, TIAP);
    document.addEventListener("visibilitychange", denyut);
  }
  if (sesi) denyut();
  return () => {
    pendengar.delete(berubah);
    if (pendengar.size) return;
    clearInterval(jam);
    jam = undefined;
    document.removeEventListener("visibilitychange", denyut);
  };
}

/** Kabar dan pengingat untuk orang yang sedang masuk, diperbarui sendiri selama halamannya dilihat. */
export function useKabar() {
  const sesi = useSesi();
  const { kabar, muncul, dibaca } = useSyncExternalStore(
    useCallback((berubah: () => void) => pantau(sesi, berubah), [sesi]),
    () => (sesi && sesi.token === sesiSekarang?.token ? isi : KOSONG),
    () => KOSONG,
  );
  const baru = sesi && kabar ? kabar.kabar.filter((k) => k.pada > dibaca && !punyaku(k, sesi)).length : 0;
  return { kabar, muncul, dibaca, baru };
}
