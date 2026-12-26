import dataBidang from "@content/bidang.json";
import dataJenis from "@content/jenis-acara.json";
import dataSitus from "@content/situs.json";
import type { Bidang, Jabatan, JenisAcara } from "./tipe";

const direktur: Bidang = { slug: "direktur", nama: "Direktur", warna: dataSitus.warnaDirektur, deskripsi: "", tupoksi: [] };

/** Siapa saja yang membuat jadwal: Direktur, lalu setiap bidang. */
export const semuaAsal: Bidang[] = [direktur, ...dataBidang];

export const cariAsal = (slug: string): Bidang =>
  semuaAsal.find((a) => a.slug === slug) ?? { ...direktur, slug, nama: slug, warna: dataSitus.warnaUtama };

export const adalahDirektur = (asal: { slug: string }) => asal.slug === direktur.slug;

/** Jabatan yang bisa dipilih saat mendaftar. Daftarnya harus sama dengan yang diizinkan di supabase/migrations. */
export const semuaJabatan: { id: Jabatan; nama: string }[] = [
  { id: "kepala", nama: "Kepala Bidang" },
  { id: "sekretaris", nama: "Sekretaris Bidang" },
  { id: "anggota", nama: "Anggota Bidang" },
];

/** Misalnya "Sekretaris Bidang Kaderisasi", atau "Direktur". */
export const tulisJabatan = ({ asal, jabatan }: { asal: string; jabatan?: Jabatan }) =>
  [semuaJabatan.find((j) => j.id === jabatan)?.nama, cariAsal(asal).nama].filter(Boolean).join(" ");

export const semuaJenis: JenisAcara[] = dataJenis;

export const cariJenis = (id: string): JenisAcara => semuaJenis.find((j) => j.id === id) ?? { id, nama: id };
