"use client";

import Link from "next/link";
import { aturTugas, penerima, warnaBidang, type Kabar } from "@/lib/kerja";
import { susunAcara } from "@/lib/kalender";
import { gayaBidang } from "@/lib/tampilan";
import { tambahHari, tulisJam, tulisSisa } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import type { Sesi } from "@/lib/useSesi";
import { Ikon } from "../Ikon";
import { Label } from "./Bagian";

type Butir = { kunci: string; ikon: string; judul: string; ket: string; href: string; bidang: string | null; tanda: string; mendesak?: boolean };

/** Yang perlu ditindaklanjuti sekarang: persetujuan, laporan, tenggat, dan rapat tiga hari ke depan. */
export function susunPerhatian(kabar: Kabar, sesi: Sesi, proker: Proker[], hariIni: string): Butir[] {
  const { menunggu, tenggat } = kabar;
  const direktur = sesi.peran === "direktur";
  return [
    ...(menunggu.laporan
      ? [
          {
            kunci: "laporan",
            ikon: "laporan",
            judul: direktur ? `${menunggu.laporan} laporan menunggu diperiksa` : `${menunggu.laporan} laporan perlu direvisi`,
            ket: direktur ? "Setujui, atau tulis bagian yang perlu direvisi." : "Baca catatan Direktur, lalu ajukan lagi.",
            href: "/pengurus/laporan",
            bidang: null,
            tanda: "Laporan",
            mendesak: true,
          },
        ]
      : []),
    ...(menunggu.tugas
      ? [
          {
            kunci: "setuju",
            ikon: "tugas",
            judul: `${menunggu.tugas} tugas menunggu persetujuanmu`,
            ket: "Setujui, atau minta revisi.",
            href: "/pengurus/tugas?status=menunggu",
            bidang: null,
            tanda: "Persetujuan",
            mendesak: true,
          },
        ]
      : []),
    ...tenggat.map((t) => ({
      kunci: t.id,
      ikon: "tugas",
      judul: t.judul,
      ket: `${aturTugas(sesi, t) ? "Dikerjakan" : "Untuk"} ${penerima(t)}`,
      href: `/pengurus/tugas?buka=${t.id}`,
      bidang: t.bidang,
      tanda: tulisSisa(t.tenggat, hariIni),
      mendesak: t.tenggat < hariIni,
    })),
    ...susunAcara(proker)
      .filter((a) => a.proker.jenis?.id === "rapat" && a.mulai >= hariIni && a.mulai <= tambahHari(hariIni, 3))
      .map((a) => ({
        kunci: a.kunci,
        ikon: "kalender",
        judul: a.proker.nama,
        ket: ["Rapat", a.proker.jam && `${tulisJam(a.proker.jam)} waktu Kairo`, a.proker.tempat].filter(Boolean).join(", "),
        href: "/kalender",
        bidang: a.proker.bidang.slug,
        tanda: tulisSisa(a.mulai, hariIni),
      })),
  ];
}

export function DaftarPerhatian({ butir }: { butir: Butir[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-3">
      {butir.map((b) => (
        <li key={b.kunci} style={gayaBidang(warnaBidang(b.bidang))} className="flex">
          <Link href={b.href} className="pejal-garis flex w-full items-center gap-3.5 rounded-kartu border-l-[5px] border-l-aksen bg-kertas px-4 py-3 text-base leading-snug">
            <Ikon nama={b.ikon} ukuran={24} className="text-aksen-tua" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold break-words">{b.judul}</span>
              <span className="block break-words text-redup">{b.ket}</span>
            </span>
            <Label nada={b.mendesak ? "bahaya" : "biasa"}>{b.tanda}</Label>
          </Link>
        </li>
      ))}
    </ul>
  );
}
