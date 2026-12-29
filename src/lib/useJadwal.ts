"use client";

import { useEffect, useMemo, useState } from "react";
import { ambilJadwal, gabungJadwal, type BarisJadwal } from "./jadwal";
import type { Proker } from "./tipe";

/** Proker dari berkas yang digabung dengan jadwal dari kalender. Diambil lagi begitu halaman terbuka dan setiap `penanda` berganti. */
export function useJadwal(berkas: Proker[], dariServer: BarisJadwal[], penanda?: string) {
  const [baris, setBaris] = useState(dariServer);

  useEffect(() => {
    let batal = false;
    // Kalau gagal, jadwal dari server tetap dipakai.
    ambilJadwal({ cache: "no-store" }).then(
      (terbaru) => !batal && setBaris(terbaru),
      () => {},
    );
    return () => {
      batal = true;
    };
  }, [penanda]);

  return {
    proker: useMemo(() => gabungJadwal(berkas, baris), [berkas, baris]),
    taruh: (b: BarisJadwal) => setBaris((lama) => [...lama.filter((x) => x.id !== b.id), b]),
    buang: (id: string) => setBaris((lama) => lama.filter((x) => x.id !== id)),
  };
}
