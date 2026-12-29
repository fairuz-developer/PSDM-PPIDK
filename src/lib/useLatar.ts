"use client";

import { createContext, useContext } from "react";
import type { Proker } from "./tipe";
import type { Sesi } from "./useSesi";

export type Kepala = { asal: string; bidang: string; nama: string; whatsapp?: string };

/** Yang dipakai bersama oleh semua halaman Ruang Pengurus. */
export type Latar = {
  sesi: Sesi;
  /** Nama orang yang sedang masuk, kalau diketahui. */
  namaku?: string;
  /** Nama Direktur, untuk tanda tangan sertifikat. */
  direktur: string;
  kepala: Kepala[];
  /** Semua proker, sudah digabung dengan jadwal dari kalender. */
  proker: Proker[];
  hariIni: string;
};

export const IsiLatar = createContext<Latar | null>(null);

export const useLatar = () => useContext(IsiLatar)!;
