import type { CSSProperties } from "react";
import type { Bidang, Status } from "./tipe";

/** Warna bidang dipasang sebagai variabel CSS; turunan muda dan tuanya dihitung di globals.css. */
export const gayaBidang = (bidang: Pick<Bidang, "warna">) => ({ "--aksen": bidang.warna }) as CSSProperties;

export const NAMA_STATUS: Record<Status, string> = {
  rencana: "Rencana",
  berjalan: "Berjalan",
  selesai: "Selesai",
};

/** Isian yang belum ada ditulis di dalam kurung siku, misalnya "[Nama anggota 1]". */
export const belumDiisi = (teks: string) => /^\s*\[.*\]\s*$/.test(teks);
