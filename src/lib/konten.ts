import dataBidang from "@content/bidang.json";
import dataDokumentasi from "@content/dokumentasi.json";
import dataProker from "@content/proker.json";
import dataSitus from "@content/situs.json";
import dataStruktur from "@content/struktur.json";
import dataTentang from "@content/tentang.json";
import { cariJenis } from "./asal";
import { anggotaServer } from "./jadwal";
import { susunStruktur } from "./struktur";
import type { Bidang, DataDokumentasi, DataProker, Pengurus, Proker, Situs, Tentang } from "./tipe";

// Bentuk isinya sudah diperiksa scripts/cek-konten.mjs sebelum situs dijalankan atau di-build.
export const situs = dataSitus as Situs;
export const tentang = dataTentang as Tentang;
export const semuaBidang = dataBidang as Bidang[];
export const semuaPengurus = dataStruktur as Pengurus[];

export const cariBidang = (slug: string) => semuaBidang.find((b) => b.slug === slug);

const dokumentasi = (dataDokumentasi as DataDokumentasi[]).map((d) => {
  const p = (dataProker as DataProker[]).find((x) => x.id === d.proker)!;
  const tanggal = d.tanggal ?? p.tanggalSelesai ?? p.tanggalMulai!;
  return { ...d, tanggal, jangkar: `${d.proker}-${tanggal}` };
});

export const semuaProker: Proker[] = (dataProker as DataProker[]).map((p) => ({
  ...p,
  bidang: cariBidang(p.bidang)!,
  jenis: p.jenis ? cariJenis(p.jenis) : undefined,
  pic: (p.pic ?? []).map((id) => ({ id, nama: semuaPengurus.find((o) => o.id === id)!.nama })),
  dokumentasi: dokumentasi.filter((d) => d.proker === p.id).map(({ tanggal, jangkar }) => ({ tanggal, jangkar })),
}));

/** Yang terbaru di atas. */
export const semuaDokumentasi = dokumentasi
  .map((d) => ({ ...d, proker: semuaProker.find((p) => p.id === d.proker)! }))
  .toSorted((a, b) => b.tanggal.localeCompare(a.tanggal));

/** Pengurus dari struktur.json, dengan nama, foto, dan asal PPI terbaru yang diisi di website. */
export const strukturServer = async () => susunStruktur(semuaPengurus, semuaBidang, await anggotaServer());

/** Proker dari berkas, dengan nama penanggung jawab yang terbaru. */
export async function prokerServer() {
  const { direktur, bidang } = await strukturServer();
  const nama = new Map([direktur, ...bidang.flatMap((b) => [b.kabid, ...b.anggota])].map((o) => [o.id, o.nama]));
  return semuaProker.map((p) => ({ ...p, pic: p.pic.map((o) => ({ ...o, nama: nama.get(o.id) ?? o.nama })) }));
}
