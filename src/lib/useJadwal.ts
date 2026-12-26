"use client";

import { useEffect, useState } from "react";
import { ambilJadwal, jadiProker, type BarisJadwal } from "./jadwal";
import type { Proker } from "./tipe";

/** Proker dari server, dengan jadwal pengurus yang diperbarui begitu halaman terbuka. */
export function useJadwal(dariServer: Proker[]) {
  const [jadwal, setJadwal] = useState(() => dariServer.filter((p) => p.dariForm));

  useEffect(() => {
    let batal = false;
    // Kalau gagal, jadwal dari server tetap dipakai.
    ambilJadwal({ cache: "no-store" }).then(
      (baris) => !batal && setJadwal(baris.map(jadiProker)),
      () => {},
    );
    return () => {
      batal = true;
    };
  }, []);

  return {
    proker: [...dariServer.filter((p) => !p.dariForm), ...jadwal],
    taruh: (baris: BarisJadwal) => setJadwal((lama) => [...lama.filter((p) => p.id !== baris.id), jadiProker(baris)]),
    buang: (id: string) => setJadwal((lama) => lama.filter((p) => p.id !== id)),
  };
}
