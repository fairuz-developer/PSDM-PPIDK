"use client";

import Link from "next/link";
import { tautanKabar, tulisKerja, tulisSiapa } from "@/lib/kerja";
import { tutupMuncul, useKabar } from "@/lib/useKabar";
import { Ikon } from "../Ikon";

/** Kabar orang lain yang datang selagi website terbuka, di halaman mana pun. Hilang sendiri setelah beberapa detik. */
export function KabarMuncul() {
  const { muncul } = useKabar();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-3 z-10 flex justify-end sm:inset-x-6 sm:bottom-6">
      {muncul && (
        <div key={muncul.id} className="gerak-[naik] di-gelap pointer-events-auto flex w-full max-w-[420px] items-start gap-3 rounded-kartu border border-emas bg-utama p-4 text-kertas shadow-[0_14px_34px_rgb(30_20_10/0.45)] [--lama:0.45s]">
          <Ikon nama="lonceng" className="mt-0.5 text-emas-muda" />
          <Link href={tautanKabar(muncul)} onClick={tutupMuncul} className="min-w-0 flex-1 text-base leading-snug break-words hover:underline">
            <strong>{tulisSiapa(muncul)}</strong> {tulisKerja(muncul)} <strong>{muncul.judul}</strong>
          </Link>
          <button type="button" aria-label="Tutup kabar" onClick={tutupMuncul} className="-m-2.5 grid size-11 flex-none place-items-center rounded-tombol hover:bg-kertas/15">
            <Ikon nama="tutup" ukuran={16} tebal={2.4} />
          </button>
        </div>
      )}
    </div>
  );
}
