import type { AnggotaPublik } from "./kerja";
import type { Bidang, Orang, Pengurus, Struktur } from "./tipe";

/**
 * Menggabungkan struktur.json dengan data yang diisi di website. Direktur dan Kepala Bidang di website menggantikan
 * yang di berkas, sedangkan tugasnya tetap dari berkas karena melekat pada jabatannya.
 */
export function susunStruktur(berkas: Pengurus[], semuaBidang: Bidang[], publik: AnggotaPublik[]): Struktur {
  const jadi = (o: AnggotaPublik, asli?: Pengurus): Orang => ({
    // Kunci di berkas dipertahankan, karena dipakai proker.json untuk menunjuk penanggung jawabnya.
    id: o.kunci ?? o.id,
    data: o.id,
    nama: o.nama,
    jabatan: o.jabatan,
    bidang: o.bidang,
    asalPPI: o.asal_ppi ?? "",
    foto: o.kunci === asli?.id ? asli?.foto : undefined,
    versi: o.foto,
    whatsapp: o.whatsapp ?? undefined,
    tugas: asli?.tugas ?? [],
    tugasDraf: asli?.tugasDraf,
  });
  const ganti = (asli: Pengurus, cocok: (o: AnggotaPublik) => boolean): Orang => {
    const o = publik.find(cocok);
    return o ? jadi(o, asli) : asli;
  };
  return {
    direktur: ganti(berkas.find((o) => o.jabatan === "Direktur")!, (o) => o.bidang === "direktur" && o.jabatan === "Direktur"),
    bidang: semuaBidang.map((bidang) => {
      const milik = publik.filter((o) => o.bidang === bidang.slug);
      const kabid = ganti(berkas.find((o) => o.bidang === bidang.slug && o.jabatan === "Kepala Bidang")!, (o) => o.bidang === bidang.slug && o.jabatan === "Kepala Bidang");
      return {
        bidang,
        kabid,
        anggota: [
          ...berkas.filter((o) => o.bidang === bidang.slug && !["Direktur", "Kepala Bidang"].includes(o.jabatan)),
          ...milik.filter((o) => o.id !== kabid.data).map((o) => jadi(o)),
        ],
      };
    }),
  };
}
