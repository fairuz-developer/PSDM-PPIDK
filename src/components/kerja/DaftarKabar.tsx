"use client";

import Link from "next/link";
import { tulisPeran } from "@/lib/asal";
import { STATUS_PANTAUAN, STATUS_TUGAS, tautanKabar, tulisKerja, tulisSiapa, warnaBidang, type BarisKabar } from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { punyaku } from "@/lib/useKabar";
import type { Sesi } from "@/lib/useSesi";
import { Lalu } from "./Bagian";

/** Isi kabar proker menyebut status dengan namanya di database, misalnya "status berjalan". */
const rapikan = (isi: string) => isi.replace(/\bstatus (\w+)/, (_, s) => `status ${({ ...STATUS_PANTAUAN, ...STATUS_TUGAS } as Record<string, string>)[s]?.toLowerCase() ?? s}`);

/** Siapa melakukan apa, dari yang terbaru. Kabar orang lain setelah `dibaca` diberi titik. */
export function DaftarKabar({ kabar, sesi, dibaca }: { kabar: BarisKabar[]; sesi: Sesi; dibaca?: string }) {
  return (
    <ol className="flex flex-col">
      {kabar.map((k) => {
        const baru = !!dibaca && k.pada > dibaca && !punyaku(k, sesi);
        return (
          <li key={k.id} style={gayaBidang(warnaBidang(k.bidang))} className="gerak-[naik] border-t border-garis-muda first:border-0 [--lama:0.45s]">
            <Link href={tautanKabar(k)} className="flex items-start gap-3 rounded-tombol px-2 py-3 text-base leading-snug hover:bg-lembut">
              <span aria-hidden="true" className={`mt-1.5 ${baru ? "titik-hidup text-[#A81E22]" : "size-2.5 flex-none rotate-45 bg-aksen"}`} />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-pretty">
                  {baru && <span className="sr-only">Baru: </span>}
                  <strong>{tulisSiapa(k)}</strong> {tulisKerja(k)} <strong>{k.judul}</strong>
                </span>
                {k.isi && <span className="mt-0.5 line-clamp-2 break-words">{rapikan(k.isi)}</span>}
                <span className="mt-0.5 block text-redup">
                  {k.nama && `${tulisPeran(k)}, `}
                  <Lalu pada={k.pada} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
