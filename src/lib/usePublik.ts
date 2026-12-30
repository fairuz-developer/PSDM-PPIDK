import { useEffect, useState } from "react";
import { panggil } from "./jadwal";
import type { AnggotaPublik } from "./kerja";

/** Pengurus yang tampil untuk umum. Dimulai dari data halamannya, lalu diganti dengan yang terbaru. */
export function usePublik(awal: AnggotaPublik[]) {
  const [publik, setPublik] = useState(awal);
  useEffect(() => {
    let batal = false;
    panggil<AnggotaPublik[]>("anggota_publik", {}).then((h) => !batal && Array.isArray(h) && setPublik(h));
    return () => {
      batal = true;
    };
  }, []);
  return publik;
}
