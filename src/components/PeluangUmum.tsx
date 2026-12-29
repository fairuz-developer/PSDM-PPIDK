"use client";

import { useState } from "react";
import type { PeluangPublik } from "@/lib/jadwal";
import { MODUL } from "@/lib/modul";
import { tulisSisa, tulisTanggal } from "@/lib/tanggal";
import { useHariIni } from "@/lib/useHariIni";
import { useSegar } from "@/lib/useSegar";
import { ISIAN, TOMBOL_UTAMA } from "./Formulir";
import { Ikon } from "./Ikon";
import { Kosong } from "./KegiatanUmum";

const JENIS = MODUL.peluang.isian.find((i) => i.kolom === "kategori")!.pilihan!;

export function PeluangUmum({ awal, hariIni: dariServer }: { awal: PeluangPublik[]; hariIni: string }) {
  const semua = useSegar("peluang_publik", awal);
  const hariIni = useHariIni(dariServer);
  const [jenis, setJenis] = useState("");
  const [cari, setCari] = useState("");
  const tampil = semua.filter((p) => (!jenis || p.kategori === jenis) && [p.judul, p.penyelenggara, p.lokasi, p.uraian].join(" ").toLowerCase().includes(cari.trim().toLowerCase()));

  return (
    <section aria-label="Daftar peluang" className="gerak-[naik] panel flex flex-col gap-5 p-[clamp(1.25rem,3vw,2.75rem)]">
      {!semua.length && <Kosong>Belum ada peluang yang dibuka. Coba lihat lagi nanti.</Kosong>}
      {semua.length > 0 && (
        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <label className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5 font-semibold">
            Cari peluang
            <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} className={`${ISIAN} font-normal`} />
          </label>
          <div role="group" aria-label="Jenis" className="flex flex-wrap gap-2">
            {[["", "Semua"], ...Object.entries(JENIS)].map(([id, nama]) => (
              <button
                key={id}
                type="button"
                aria-pressed={jenis === id}
                onClick={() => setJenis(id)}
                className={`min-h-12 rounded-tombol border px-4 font-semibold ${jenis === id ? "border-utama bg-utama text-kertas" : "border-putus bg-kertas hover:bg-lembut"}`}
              >
                {nama}
              </button>
            ))}
          </div>
        </div>
      )}
      {semua.length > 0 && !tampil.length && <Kosong>Tidak ada peluang yang cocok.</Kosong>}
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-4 empty:hidden">
        {tampil.map((p) => (
          <li key={p.id} className="flex flex-col gap-3 rounded-kartu border border-garis border-t-[6px] border-t-aksen bg-kertas p-5">
            <div className="leading-snug">
              <p className="font-semibold text-aksen-tua">{JENIS[p.kategori ?? ""] ?? "Peluang"}</p>
              <h2 className="judul text-[1.375rem] leading-tight break-words">{p.judul}</h2>
              <p className="mt-1 text-base break-words">{[p.penyelenggara, p.lokasi].filter(Boolean).join(", ")}</p>
            </div>
            {p.uraian && <p className="break-words whitespace-pre-line">{p.uraian}</p>}
            {p.syarat && (
              <div>
                <h3 className="font-bold">Syarat</h3>
                <ul className="mt-1 list-disc pl-5 break-words">
                  {p.syarat
                    .split("\n")
                    .map((s) => s.replace(/^\s*(\d+[.)]|[-•])\s*/, "").trim())
                    .filter(Boolean)
                    .map((s, n) => (
                      <li key={n}>{s}</li>
                    ))}
                </ul>
              </div>
            )}
            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
              {p.tautan && (
                <a href={p.tautan} target="_blank" rel="noopener noreferrer" className={TOMBOL_UTAMA}>
                  Buka halaman resmi
                  <span className="sr-only"> {p.judul}</span>
                  <Ikon nama="serong" />
                </a>
              )}
              {p.tenggat && (
                <span className="text-base leading-snug">
                  Sampai <strong>{tulisTanggal(p.tenggat)}</strong>, {tulisSisa(p.tenggat, hariIni)}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
