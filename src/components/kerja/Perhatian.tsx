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

/** Yang perlu ditindaklanjuti sekarang: instruksi, persetujuan, kendala, tenggat, dan rapat tiga hari ke depan. */
export function susunPerhatian(kabar: Kabar, sesi: Sesi, proker: Proker[], hariIni: string): Butir[] {
  const { menunggu, tenggat } = kabar;
  const direktur = sesi.peran === "direktur";
  // Jumlah, ikon, judul, penjelasan, halaman, dan tanda.
  const hitungan: [number, string, string, string, string, string][] = [
    [menunggu.instruksi, "panah", "instruksi baru dari Direktur", "Baca, lalu tandai sudah diterima.", "/pengurus/instruksi", "Instruksi"],
    [menunggu.pengajuan, "laporan", direktur ? "pengajuan menunggu keputusanmu" : "pengajuan perlu direvisi", direktur ? "Proposal atau program kerja baru." : "Baca catatan Direktur, lalu ajukan lagi.", "/pengurus/persetujuan", "Persetujuan"],
    [menunggu.kendala, "lonceng", "kendala belum ditangani", "Dilaporkan Kepala Bidang.", "/pengurus/kendala?status=terbuka", "Kendala"],
    [menunggu.masukan, "surat", "masukan anonim belum dibaca", "Dikirim lewat halaman Masukan.", "/pengurus/masukan?status=baru", "Masukan"],
    [menunggu.laporan, "laporan", direktur ? "laporan menunggu diperiksa" : "laporan perlu direvisi", direktur ? "Setujui, atau tulis bagian yang perlu direvisi." : "Baca catatan Direktur, lalu ajukan lagi.", "/pengurus/laporan", "Laporan"],
    [menunggu.tugas, "tugas", "tugas menunggu persetujuanmu", "Setujui, atau minta revisi.", "/pengurus/tugas?status=menunggu", "Persetujuan"],
  ];
  const rapat = (judul: string, tanggal: string, jam?: string | null, tempat?: string | null) => ({
    ikon: "kalender",
    judul,
    ket: ["Rapat", jam && `${tulisJam(jam)} waktu Kairo`, tempat].filter(Boolean).join(", "),
    tanda: tulisSisa(tanggal, hariIni),
  });
  return [
    ...hitungan
      .filter(([n]) => n > 0)
      .map(([n, ikon, judul, ket, href, tanda]) => ({ kunci: href, ikon, judul: `${n} ${judul}`, ket, href, bidang: null, tanda, mendesak: true })),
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
      .map((a) => ({ ...rapat(a.proker.nama, a.mulai, a.proker.jam, a.proker.tempat), kunci: a.kunci, href: "/kalender", bidang: a.proker.bidang.slug })),
    ...kabar.rapat.map((r) => ({ ...rapat(r.judul, r.tanggal, r.jam, r.tempat), kunci: r.id, href: `/pengurus/rapat?buka=${r.id}`, bidang: r.bidang })),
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
