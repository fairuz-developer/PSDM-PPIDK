"use client";

import { useState } from "react";
import { panggil, tulisGalat, type BarisJadwal } from "@/lib/jadwal";
import type { Proker } from "@/lib/tipe";
import type { Sesi } from "@/lib/useSesi";
import { PesanGalat, TOMBOL_BIASA } from "./Formulir";

const MERAH = "flex min-h-12 items-center justify-center rounded-tombol bg-[#A81E22] px-5 font-semibold text-kertas hover:bg-[#8a171b] disabled:opacity-70";

/** Tombol Ubah dan Hapus di detail jadwal, untuk siapa pun yang sudah masuk. */
export function AksiJadwal({
  proker: p,
  sesi,
  onUbah,
  onTerhapus,
  onSesiHabis,
}: {
  proker: Proker;
  sesi: Sesi;
  onUbah: () => void;
  /** Berisi baris penggantinya kalau yang dihapus proker dari berkas. */
  onTerhapus: (baris: BarisJadwal | null) => void;
  onSesiHabis: () => void;
}) {
  const [yakin, setYakin] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  async function hapus() {
    if (sibuk) return;
    setSibuk(true);
    const hasil = await panggil<{ jadwal: BarisJadwal | null }>("hapus_jadwal", {
      p_token: sesi.token,
      ...(p.dariForm ? { p_id: p.id } : { p_proker: p.id, p_isi: { nama: p.nama, asal: p.bidang.slug } }),
    });
    setSibuk(false);
    if (!hasil.galat) return onTerhapus(hasil.jadwal);
    setGalat(tulisGalat(hasil.galat));
    if (hasil.galat === "sesi-habis") onSesiHabis();
  }

  return (
    <div className="flex flex-col gap-3 border-t border-garis pt-5">
      <h3 className="font-bold">{yakin ? "Yakin hapus jadwal ini?" : "Kelola jadwal ini"}</h3>
      {yakin && <p className="text-base text-redup">Kalau keliru, jadwalnya bisa dikembalikan dari Ruang Pengurus selama 90 hari.</p>}
      <PesanGalat>{galat}</PesanGalat>
      <div className="flex flex-wrap gap-2.5">
        {yakin ? (
          <>
            <button type="button" onClick={hapus} disabled={sibuk} className={MERAH}>
              {sibuk ? "Menghapus" : "Ya, hapus"}
            </button>
            <button type="button" onClick={() => setYakin(false)} className={TOMBOL_BIASA}>
              Batal
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onUbah} className={TOMBOL_BIASA}>
              Ubah
            </button>
            <button type="button" onClick={() => setYakin(true)} className={TOMBOL_BIASA}>
              Hapus
            </button>
          </>
        )}
      </div>
    </div>
  );
}
