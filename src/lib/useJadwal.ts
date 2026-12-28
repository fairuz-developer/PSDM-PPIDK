"use client";

import { useEffect, useMemo, useState } from "react";
import { ambilJadwal, gabungJadwal, type BarisJadwal } from "./jadwal";
import type { Proker } from "./tipe";

/** Proker dari berkas yang digabung dengan jadwal dari kalender, dan diperbarui begitu halaman terbuka. */
export function useJadwal(berkas: Proker[], dariServer: BarisJadwal[]) {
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
  }, []);

  return {
    proker: useMemo(() => gabungJadwal(berkas, baris), [berkas, baris]),
    taruh: (b: BarisJadwal) => setBaris((lama) => [...lama.filter((x) => x.id !== b.id), b]),
    buang: (id: string) => setBaris((lama) => lama.filter((x) => x.id !== id)),
  };
}
