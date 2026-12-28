"use client";

import { useSyncExternalStore } from "react";

// Satu jam untuk semua bagian yang waktunya berjalan. Berhenti kalau tidak ada yang memakainya atau tabnya tidak dilihat.
const pendengar = new Set<() => void>();
let jam: ReturnType<typeof setInterval> | undefined;

function atur() {
  clearInterval(jam);
  jam = undefined;
  if (!pendengar.size || document.hidden) return;
  pendengar.forEach((p) => p());
  jam = setInterval(() => pendengar.forEach((p) => p()), 1000);
}

function pantau(berubah: () => void) {
  if (!pendengar.size) document.addEventListener("visibilitychange", atur);
  pendengar.add(berubah);
  if (!jam) atur();
  return () => {
    pendengar.delete(berubah);
    if (pendengar.size) return;
    document.removeEventListener("visibilitychange", atur);
    atur();
  };
}

/** Waktu sekarang dalam milidetik, dibulatkan ke detik atau menit. Nol selama halaman masih memakai hasil server. */
export const useWaktu = (tiap: "detik" | "menit" = "detik") => {
  const satuan = tiap === "detik" ? 1000 : 60_000;
  return useSyncExternalStore(pantau, () => Math.floor(Date.now() / satuan) * satuan, () => 0);
};
