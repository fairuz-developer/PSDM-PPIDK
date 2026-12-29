import { useEffect, useState } from "react";
import { panggil } from "./jadwal";

/** Isi dari server bisa tertinggal sampai semenit, jadi diambil sekali lagi di browser. */
export function useSegar<T>(fungsi: string, awal: T[]) {
  const [isi, setIsi] = useState(awal);
  useEffect(() => {
    let batal = false;
    panggil<T[]>(fungsi, {}).then((h) => !batal && Array.isArray(h) && setIsi(h));
    return () => {
      batal = true;
    };
  }, [fungsi]);
  return isi;
}
