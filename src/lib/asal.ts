import dataBidang from "@content/bidang.json";
import dataJenis from "@content/jenis-acara.json";
import dataSitus from "@content/situs.json";
import type { Bidang, JenisAcara, Peran } from "./tipe";

const pusat = (slug: string, nama: string, warna: string, namaPendek?: string): Bidang => ({ slug, nama, namaPendek, warna, deskripsi: "", tupoksi: [] });

/** Asal jadwal: Direktur, Badan Pengurus Harian, lalu setiap bidang. */
export const semuaAsal: Bidang[] = [
  pusat("direktur", "Direktur", dataSitus.warnaDirektur),
  pusat("bph", "Badan Pengurus Harian", dataSitus.warnaBph, "BPH"),
  ...dataBidang,
];

const admin = pusat("admin", "Administrator", dataSitus.warnaUtama);

export const cariAsal = (slug: string): Bidang => [...semuaAsal, admin].find((a) => a.slug === slug) ?? pusat(slug, slug, dataSitus.warnaUtama);

/** Benar untuk tiga bidang, salah untuk Direktur dan BPH. */
export const adalahBidang = (asal: { slug: string }) => dataBidang.some((b) => b.slug === asal.slug);

type IsiPeran = {
  id: Peran;
  nama: string;
  /** Yang diminta saat masuk. Aturannya diperiksa lagi di database. */
  bidang?: true;
  isiNama?: true;
  /** Nama kodenya. Kosong untuk anggota, yang masuk tanpa kode. */
  kode?: string;
};

export const semuaPeran: IsiPeran[] = [
  { id: "direktur", nama: "Direktur", kode: "Kode Direktur" },
  { id: "bph", nama: "Badan Pengurus Harian", isiNama: true, kode: "Kode BPH" },
  { id: "kepala", nama: "Kepala Bidang", bidang: true, kode: "Kode bidang" },
  { id: "sekretaris", nama: "Sekretaris Bidang", bidang: true, kode: "Kode bidang" },
  { id: "anggota", nama: "Anggota Bidang", bidang: true, isiNama: true },
  { id: "admin", nama: "Administrator", isiNama: true, kode: "Kode Administrator" },
];

/** Misalnya "Sekretaris Bidang Kaderisasi", atau "Direktur". */
export function tulisPeran({ peran, asal }: { peran: Peran; asal: string }) {
  const p = semuaPeran.find((x) => x.id === peran);
  // Masukan anonim tidak punya peran.
  if (!p) return "Pengunjung website";
  return p.bidang ? `${p.nama} ${cariAsal(asal).nama}` : p.nama;
}

export const semuaJenis: JenisAcara[] = dataJenis;

export const cariJenis = (id: string): JenisAcara => semuaJenis.find((j) => j.id === id) ?? { id, nama: id };
