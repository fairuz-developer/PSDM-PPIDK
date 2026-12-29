"use client";

import Image from "next/image";
import { useState } from "react";
import type { FotoKegiatan } from "@/lib/tipe";
import { Dialog } from "./Dialog";
import { Ikon } from "./Ikon";

// Foto yang diunggah pengurus sudah dikecilkan, jadi tidak perlu diolah lagi.
const sudahKecil = (berkas: string) => berkas.startsWith("/dokumentasi/foto/");
const AWAL = 6;

const PINDAH =
  "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-tombol border-[1.5px] border-aksen px-2.5 font-semibold hover:bg-aksen-muda sm:flex-none sm:px-5";

/** Foto kegiatan. Foto yang berkasnya belum ada tampil sebagai kotak putus-putus dan tidak bisa dibuka. */
export function GaleriFoto({ foto, judul, gaya }: { foto: FotoKegiatan[]; judul: string; gaya: React.CSSProperties }) {
  const [dibuka, setDibuka] = useState<number | null>(null);
  const [semua, setSemua] = useState(false);
  const ada = foto.filter((f) => f.berkas);
  const aktif = dibuka === null ? null : ada[dibuka];

  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
        {(semua ? foto : foto.slice(0, AWAL)).map((f) => (
          <li key={f.berkas || f.keterangan}>
            {f.berkas ? (
              <button
                type="button"
                onClick={() => setDibuka(ada.indexOf(f))}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-tombol bg-lembut"
              >
                <Image
                  src={f.berkas}
                  alt={f.keterangan}
                  fill
                  unoptimized={sudahKecil(f.berkas)}
                  sizes={foto.length > 2 ? "(min-width: 1000px) 300px, 50vw" : "(min-width: 1000px) 660px, 100vw"}
                  className="object-cover group-hover:brightness-90"
                />
              </button>
            ) : (
              <span className="grid aspect-[4/3] place-content-center justify-items-center gap-2 rounded-tombol border-[1.5px] border-dashed border-putus p-3 text-center text-base text-redup">
                <Ikon nama="kamera" ukuran={30} tebal={1.5} />
                {f.keterangan}
              </span>
            )}
          </li>
        ))}
      </ul>
      {!semua && foto.length > AWAL && (
        <button type="button" onClick={() => setSemua(true)} className="mt-2 min-h-11 font-semibold underline underline-offset-4">
          Lihat {foto.length - AWAL} foto lagi
        </button>
      )}
      {aktif && dibuka !== null && (
        <Dialog atas={`Foto ${dibuka + 1} dari ${ada.length}`} judul={judul} gaya={gaya} lebar="max-w-[960px]" onTutup={() => setDibuka(null)}>
          <div className="relative h-[min(44dvh,38.75rem)] sm:h-[min(56dvh,38.75rem)]">
            <Image key={aktif.berkas} src={aktif.berkas} alt={aktif.keterangan} fill unoptimized={sudahKecil(aktif.berkas)} sizes="(min-width: 960px) 900px, 100vw" className="gerak-[pudar] object-contain" />
          </div>
          <p aria-live="polite" className="text-pretty">
            {aktif.keterangan}
          </p>
          {ada.length > 1 && (
            <div className="flex flex-wrap justify-between gap-2.5">
              <button type="button" onClick={() => setDibuka((dibuka + ada.length - 1) % ada.length)} className={PINDAH}>
                <Ikon nama="kiri" ukuran={18} />
                Sebelumnya
              </button>
              <button type="button" onClick={() => setDibuka((dibuka + 1) % ada.length)} className={PINDAH}>
                Berikutnya
                <Ikon nama="kanan" ukuran={18} />
              </button>
            </div>
          )}
        </Dialog>
      )}
    </>
  );
}
