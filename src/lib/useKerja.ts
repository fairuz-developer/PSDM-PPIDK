"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { panggil, tulisGalat, type Galat } from "./jadwal";
import { segarkanKabar, useKabar } from "./useKabar";
import { aturSesi, useSesi } from "./useSesi";

/** Mengambil data untuk orang yang sedang masuk, dan mengambilnya lagi setiap ada kabar baru. */
export function useAmbil<T extends object>(fungsi: string, isi?: object) {
  const sesi = useSesi();
  const { kabar } = useKabar();
  const [putaran, setPutaran] = useState(0);
  const token = sesi?.token;
  const kunci = JSON.stringify([fungsi, token, isi]);
  const [hasil, setHasil] = useState<{ kunci: string; data?: T; galat: string }>({ kunci: "", galat: "" });

  const ambil = useEffectEvent(() => panggil<T>(fungsi, { p_token: token, ...isi }));
  const terima = useEffectEvent((h: (T & { galat?: undefined }) | { galat: Galat }) => {
    if (h.galat === "sesi-habis") aturSesi(null);
    else if (h.galat) setHasil({ kunci, data: hasil.kunci === kunci ? hasil.data : undefined, galat: tulisGalat(h.galat) });
    else setHasil({ kunci, data: h, galat: "" });
  });
  const terbaru = kabar?.kabar[0]?.id;
  useEffect(() => {
    let batal = false;
    ambil().then((h) => !batal && terima(h));
    return () => {
      batal = true;
    };
  }, [kunci, terbaru, putaran]);

  const cocok = hasil.kunci === kunci;
  return { data: cocok ? hasil.data : undefined, galat: cocok ? hasil.galat : "", muat: () => setPutaran((n) => n + 1) };
}

/** Mengirim perubahan. Hasilnya null kalau ditolak, dan alasannya ada di `galat`. */
export function useKirim() {
  const sesi = useSesi();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  async function kirim<T extends object>(fungsi: string, isi: object): Promise<T | null> {
    if (sibuk || !sesi) return null;
    setSibuk(true);
    setGalat("");
    const hasil = await panggil<T>(fungsi, { p_token: sesi.token, ...isi });
    setSibuk(false);
    if (hasil.galat) {
      if (hasil.galat === "sesi-habis") aturSesi(null);
      setGalat(tulisGalat(hasil.galat));
      return null;
    }
    segarkanKabar();
    return hasil as T;
  }
  return { sibuk, galat, setGalat, kirim };
}

/** Isi yang sedang dibuka ditulis di alamat halaman, jadi tombol kembali di HP menutupnya dan tautan dari kabar bisa membukanya. */
export function useBuka() {
  const alamat = usePathname();
  const id = useSearchParams().get("buka");
  return {
    id,
    buka: (baru: string) => window.history.pushState(null, "", `${alamat}?buka=${encodeURIComponent(baru)}`),
    tutup: () => window.history.replaceState(null, "", alamat),
  };
}
