"use client";

import { useState } from "react";
import { JENIS_BERKAS, kirimBerkas, tulisUkuran, unduhBerkas, type Berkas, type Tempat } from "@/lib/berkas";
import { tulisGalat } from "@/lib/jadwal";
import { useAmbil, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { PesanGalat, TOMBOL_BIASA } from "../Formulir";
import { Ikon } from "../Ikon";

/** Berkas yang dilampirkan ke satu data, tugas, atau laporan. Tidak tampil kalau kosong dan tidak bisa diisi. */
export function Lampiran({ ke }: { ke: Tempat }) {
  const { sesi } = useLatar();
  const { data, muat } = useAmbil<{ ubah: boolean; berkas: Berkas[] }>("daftar_berkas", { p_ke: ke });
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const [maju, setMaju] = useState<number | null>(null);
  const [unduh, setUnduh] = useState("");
  const [hapus, setHapus] = useState("");

  if (!data || (!data.ubah && !data.berkas.length)) return null;

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const pilihan = [...(e.target.files ?? [])];
    e.target.value = "";
    setGalat("");
    for (const berkas of pilihan) {
      setMaju(0);
      const gagal = await kirimBerkas(sesi.token, ke, berkas, setMaju).catch(() => "gangguan" as const);
      if (gagal) {
        setGalat(`${berkas.name}: ${tulisGalat(gagal)}`);
        break;
      }
    }
    setMaju(null);
    muat();
  }

  async function ambil(b: Berkas) {
    setUnduh(b.id);
    const gagal = await unduhBerkas(sesi.token, b);
    setUnduh("");
    setGalat(gagal ? tulisGalat(gagal) : "");
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="text-[1.1875rem] font-bold">Berkas</h3>
      <ul className="flex flex-col gap-2 empty:hidden">
        {data.berkas.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-tombol border border-garis bg-lembut pl-3.5">
            <span className="min-w-0 flex-[1_1_180px] py-2 text-base leading-snug">
              <span className="block font-semibold break-words">{b.nama}</span>
              <span className="text-redup">{tulisUkuran(b.ukuran)}</span>
            </span>
            <span className="flex">
              <button type="button" disabled={unduh === b.id} onClick={() => ambil(b)} aria-label={`Unduh ${b.nama}`} className="flex min-h-11 items-center gap-2 px-3 font-semibold underline underline-offset-4 hover:decoration-2">
                <Ikon nama="unduh" ukuran={18} />
                {unduh === b.id ? "Mengunduh" : "Unduh"}
              </button>
              {data.ubah && (
                <button
                  type="button"
                  disabled={sibuk}
                  aria-label={hapus === b.id ? `Ya, hapus ${b.nama}` : `Hapus ${b.nama}`}
                  onClick={async () => {
                    if (hapus !== b.id) return setHapus(b.id);
                    if (await kirim("hapus_berkas", { p_id: b.id })) muat();
                  }}
                  className="min-h-11 px-3 font-semibold text-[#8a171b] underline underline-offset-4 hover:decoration-2"
                >
                  {hapus === b.id ? "Ya, hapus" : "Hapus"}
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      {data.ubah && (
        <div className="flex flex-col gap-1.5">
          <label className={`${TOMBOL_BIASA} relative self-start has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-utama ${maju === null ? "cursor-pointer" : "opacity-70"}`}>
            <input type="file" multiple accept={JENIS_BERKAS} disabled={maju !== null} onChange={pilih} className="absolute inset-0 size-full cursor-pointer opacity-0" />
            {maju === null ? "Lampirkan berkas" : `Mengirim, ${maju}%`}
          </label>
          <span className="text-[0.9375rem] leading-snug text-redup">PDF, Word, Excel, PowerPoint, atau gambar, paling besar 10 MB. Untuk yang lebih besar, tulis tautannya saja.</span>
        </div>
      )}
      <PesanGalat>{galat}</PesanGalat>
    </section>
  );
}
