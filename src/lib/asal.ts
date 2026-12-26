import dataBidang from "@content/bidang.json";
import dataJenis from "@content/jenis-acara.json";
import dataSitus from "@content/situs.json";
import type { Bidang, JenisAcara } from "./tipe";

const direktur: Bidang = { slug: "direktur", nama: "Direktur", warna: dataSitus.warnaDirektur, deskripsi: "", tupoksi: [] };

/** Siapa saja yang membuat jadwal: Direktur, lalu setiap bidang. */
export const semuaAsal: Bidang[] = [direktur, ...dataBidang];

export const cariAsal = (slug: string): Bidang =>
  semuaAsal.find((a) => a.slug === slug) ?? { ...direktur, slug, nama: slug, warna: dataSitus.warnaUtama };

export const adalahDirektur = (asal: { slug: string }) => asal.slug === direktur.slug;

export const semuaJenis: JenisAcara[] = dataJenis;

export const cariJenis = (id: string): JenisAcara => semuaJenis.find((j) => j.id === id) ?? { id, nama: id };
