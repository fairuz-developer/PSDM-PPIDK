import dataBidang from "@content/bidang.json";
import dataProker from "@content/proker.json";
import dataSitus from "@content/situs.json";
import dataStruktur from "@content/struktur.json";
import dataTentang from "@content/tentang.json";
import type { Bidang, DataProker, Pengurus, Proker, Situs, Tentang } from "./tipe";

// Bentuk isinya sudah diperiksa scripts/cek-konten.mjs sebelum situs dijalankan atau di-build.
export const situs = dataSitus as Situs;
export const tentang = dataTentang as Tentang;
export const semuaBidang = dataBidang as Bidang[];
export const semuaPengurus = dataStruktur as Pengurus[];

export const cariBidang = (slug: string) => semuaBidang.find((b) => b.slug === slug);

export const semuaProker: Proker[] = (dataProker as DataProker[]).map((p) => ({
  ...p,
  bidang: cariBidang(p.bidang)!,
  pic: (p.pic ?? []).map((id) => ({ id, nama: semuaPengurus.find((o) => o.id === id)!.nama })),
}));

export const direktur = semuaPengurus.find((o) => o.jabatan === "Direktur")!;
export const kepalaBidang = (slug: string) =>
  semuaPengurus.find((o) => o.bidang === slug && o.jabatan === "Kepala Bidang")!;
export const anggotaBidang = (slug: string) =>
  semuaPengurus.filter((o) => o.bidang === slug && o.jabatan !== "Kepala Bidang" && o.jabatan !== "Direktur");
