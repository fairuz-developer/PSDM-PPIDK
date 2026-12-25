"use client";

import { useSyncExternalStore } from "react";
import { hariIniKairo } from "./tanggal";

function pantau(berubah: () => void) {
  const jam = setInterval(berubah, 60_000);
  document.addEventListener("visibilitychange", berubah);
  return () => {
    clearInterval(jam);
    document.removeEventListener("visibilitychange", berubah);
  };
}

/** Mulai dari tanggal yang ditulis server, lalu ikut tanggal Kairo sebenarnya di browser. */
export const useHariIni = (dariServer: string) => useSyncExternalStore(pantau, hariIniKairo, () => dariServer);
