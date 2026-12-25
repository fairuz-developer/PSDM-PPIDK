"use client";

import Link from "next/link";
import { gayaBidang } from "@/lib/tampilan";
import { tulisJadwal, tulisJamKairo, tulisTanggal } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import { Dialog } from "./Dialog";
import { LabelStatus } from "./LabelStatus";

function Tempat({ isi }: { isi?: string }) {
  if (!isi) return "Menyusul";
  if (!/^https?:\/\//.test(isi)) return isi;
  return (
    <a href={isi} target="_blank" rel="noopener noreferrer" className="text-aksen-tua underline underline-offset-4">
      {isi.includes("zoom") ? "Buka link Zoom" : "Buka tautan acara"}
    </a>
  );
}

export function DetailProker({
  proker: p,
  tanggal = p.tanggalMulai,
  tautanBidang = true,
  onTutup,
}: {
  proker: Proker;
  /** Tanggal acara yang diklik, untuk menandai pertemuannya. */
  tanggal?: string;
  tautanBidang?: boolean;
  onTutup: () => void;
}) {
  const rincian = [
    ["Tanggal", tulisJadwal(p)],
    ["Jam", p.jam && tanggal ? tulisJamKairo(p.jam, tanggal) : tanggal ? "Tanpa jam tertentu" : "Menyusul"],
    ["Tempat", <Tempat key="tempat" isi={p.tempat} />],
    ["PIC", p.pic.map((o) => o.nama).join(", ") || "Menyusul"],
  ] as const;

  return (
    <Dialog atas={p.bidang.nama} judul={p.nama} gaya={gayaBidang(p.bidang)} onTutup={onTutup}>
      <div className="flex flex-wrap gap-2">
        <LabelStatus status={p.status} />
        {p.contoh && (
          <span className="rounded-tombol border border-dashed border-putus px-3 py-0.5 text-[15px] font-semibold text-redup">
            {p.contoh === "proker" ? "Contoh proker" : "Tanggal contoh"}
          </span>
        )}
      </div>
      <p className="text-pretty">{p.deskripsi}</p>
      <dl className="grid grid-cols-[84px_minmax(0,1fr)] gap-x-4 gap-y-2">
        {rincian.map(([nama, isi]) => (
          <div key={nama} className="contents">
            <dt className="text-samar">{nama}</dt>
            <dd className="font-semibold">{isi}</dd>
          </div>
        ))}
      </dl>
      {p.sesi && (
        <div className="flex flex-col gap-1.5">
          <h3 className="font-bold">Pertemuan</h3>
          <ol className="flex flex-col gap-1.5">
            {p.sesi.map((s, i) => (
              <li
                key={s.tanggal + i}
                aria-current={s.tanggal === tanggal ? "date" : undefined}
                className={`flex flex-wrap justify-between gap-x-4 rounded-lg px-3 py-2 ${s.tanggal === tanggal ? "bg-aksen-muda" : "bg-kapas"}`}
              >
                <span className="font-semibold">{s.judul ?? `Pertemuan ${i + 1}`}</span>
                <span>{tulisTanggal(s.tanggal, true)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {tautanBidang && (
        <Link
          href={`/bidang/${p.bidang.slug}`}
          className="flex min-h-12 items-center self-start rounded-tombol bg-aksen px-5 font-semibold text-kertas hover:bg-aksen-tua"
        >
          Buka halaman bidang
        </Link>
      )}
    </Dialog>
  );
}
