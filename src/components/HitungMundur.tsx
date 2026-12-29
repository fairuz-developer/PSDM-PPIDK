"use client";

import { rentangJam, selisihHari, tulisSisa } from "@/lib/tanggal";
import type { Acara } from "@/lib/tipe";
import { useWaktu } from "@/lib/useWaktu";

const SATUAN = [
  ["hari", 86_400],
  ["jam", 3600],
  ["menit", 60],
  ["detik", 1],
] as const;

/** Waktu yang tersisa sampai acara berikutnya, berjalan setiap detik. Acara tanpa jam cukup ditulis harinya. */
export function HitungMundur({ acara, hariIni }: { acara: Acara[]; hariIni: string }) {
  const sekarang = useWaktu();
  const daftar = acara.map((a) => ({ a, saat: a.proker.jam ? rentangJam(a.mulai, a.proker.jam) : null }));
  // Acara yang jam selesainya tidak ditulis dianggap berlangsung dua jam.
  const berikut = daftar.find(({ saat }) => !saat || (saat.selesai?.getTime() ?? saat.mulai.getTime() + 7_200_000) > sekarang);
  if (!berikut) return null;
  const { a, saat } = berikut;
  const sisa = saat ? Math.ceil((saat.mulai.getTime() - sekarang) / 1000) : 0;
  const sedang = !!saat && !!sekarang && sisa <= 0;
  const keterangan = a.proker.contoh ? " (tanggal contoh)" : "";

  return (
    <div className="gerak-[naik] flex flex-wrap items-center gap-x-6 gap-y-3 rounded-kartu border border-emas/60 bg-utama-tua px-3.5 py-2.5 [--tunda:250ms] sm:px-5 sm:py-3.5">
      <p className="min-w-0 flex-[1_1_240px] text-pretty">
        {sedang ? (
          <span className="flex items-center gap-3 font-semibold text-emas-muda">
            <span className="titik-hidup" aria-hidden="true" />
            Sedang berlangsung
          </span>
        ) : (
          <span className="block text-kertas/85">{saat ? "Dimulai dalam" : selisihHari(hariIni, a.mulai) ? `${tulisSisa(a.mulai, hariIni)}` : "Hari ini"}</span>
        )}
        <strong className="text-lg leading-snug">{a.proker.nama}</strong>
        {keterangan}
      </p>
      {saat && !sedang && (
        <div role="timer" aria-label={`Waktu menuju ${a.proker.nama}`} className="flex flex-none gap-2">
          {SATUAN.map(([nama, detik], i) => {
            const nilai = Math.floor((i ? sisa % SATUAN[i - 1][1] : sisa) / detik);
            return (
              <span key={nama} className="flex min-w-[3.25rem] flex-col sm:min-w-[58px] items-center rounded-tombol border border-emas/40 bg-perunggu px-2 py-1.5">
                <span key={nilai} className="detak judul text-xl sm:text-[1.625rem] leading-none tabular-nums">{sekarang ? String(nilai).padStart(2, "0") : "--"}</span>
                <span className="mt-1 text-sm leading-none">{nama}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
