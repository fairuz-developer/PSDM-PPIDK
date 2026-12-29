"use client";

import { useEffect, useState } from "react";
import { panggil } from "./jadwal";
import type { AnggotaPublik } from "./kerja";
import type { Orang, Peran } from "./tipe";
import { useKabar } from "./useKabar";
import type { Sesi } from "./useSesi";

const TEMPAT = "psdm-orang";
const JABATAN: Partial<Record<Peran, string>> = { direktur: "Direktur", kepala: "Kepala Bidang", sekretaris: "Sekretaris Bidang", anggota: "Anggota" };
const rapi = (nama: string) => nama.trim().replace(/\s+/g, " ").toLowerCase();

function baca(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(TEMPAT) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/**
 * Data orang yang sedang masuk di halaman Struktur. Direktur dan Kepala Bidang dikenali dari jabatannya, sedangkan
 * anggota dari namanya. Kalau tidak ketemu, `pilihan` berisi orang-orang yang mungkin, dan yang dipilih diingat di browser ini.
 */
export function useProfilku(sesi: Sesi) {
  const { kabar } = useKabar();
  const [publik, setPublik] = useState<AnggotaPublik[]>();
  const [ingatan, setIngatan] = useState(baca);
  const [putaran, setPutaran] = useState(0);
  const terbaru = kabar?.kabar[0]?.id;
  useEffect(() => {
    let batal = false;
    panggil<AnggotaPublik[]>("anggota_publik", {}).then((h) => !batal && Array.isArray(h) && setPublik(h));
    return () => {
      batal = true;
    };
  }, [terbaru, putaran]);

  const jabatan = JABATAN[sesi.peran];
  const kunci = [sesi.peran, sesi.asal, rapi(sesi.nama ?? "")].join("|");
  const calon = publik?.filter((o) => o.bidang === sesi.asal && (sesi.peran === "anggota" ? !["Kepala Bidang", "Sekretaris Bidang"].includes(o.jabatan) : o.jabatan === jabatan)) ?? [];
  const senama = calon.filter((o) => rapi(o.nama) === rapi(sesi.nama ?? ""));
  const o = calon.find((x) => x.id === ingatan[kunci]) ?? (sesi.peran === "anggota" ? senama : calon).find((_, __, semua) => semua.length === 1);
  const orang: Orang | undefined = o && {
    id: o.id,
    data: o.id,
    nama: o.nama,
    jabatan: o.jabatan,
    bidang: o.bidang,
    asalPPI: o.asal_ppi ?? "",
    versi: o.foto,
    whatsapp: o.whatsapp ?? undefined,
    tugas: [],
  };

  return {
    orang,
    /** Jabatannya di halaman Struktur. Kosong untuk BPH dan Administrator, yang tidak ada di sana. */
    jabatan,
    pilihan: calon,
    siap: !!publik,
    ingat(id: string) {
      const baru = { ...baca(), [kunci]: id };
      setIngatan(baru);
      try {
        localStorage.setItem(TEMPAT, JSON.stringify(baru));
      } catch {}
    },
    muat: () => setPutaran((n) => n + 1),
  };
}
