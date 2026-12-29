"use client";

import Link from "next/link";
import { aturTugas, namaBidang, penerima, warnaBidang, type Laporan, type Tugas } from "@/lib/kerja";
import type { Data } from "@/lib/modul";
import { gayaBidang } from "@/lib/tampilan";
import { useAmbil } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Ikon } from "../Ikon";
import { Bagian, Kosong, Label, Memuat } from "./Bagian";

/** Semua yang menunggu keputusan orang yang sedang masuk: pengajuan, laporan, dan tugas. */
export function MenungguDisetujui({ pengajuan }: { pengajuan: Data[] }) {
  const { sesi } = useLatar();
  const laporan = useAmbil<{ laporan: Laporan[] }>("daftar_laporan");
  const tugas = useAmbil<{ tugas: Tugas[] }>("daftar_tugas");
  const direktur = sesi.peran === "direktur";
  // Kepala dan Sekretaris melihat yang dikembalikan kepada mereka, dan tugas anggota yang menunggu disetujui.
  const dicari = direktur ? "diajukan" : "revisi";
  const butir = [
    ...pengajuan
      .filter((d) => d.status === dicari)
      .map((d) => ({ id: d.id, apa: d.isi.macam === "proker" ? "Program kerja" : "Proposal", judul: d.judul, ket: namaBidang(d.bidang), bidang: d.bidang!, href: `/pengurus/persetujuan?buka=${d.id}`, ikon: "laporan" })),
    ...(laporan.data?.laporan ?? [])
      .filter((l) => l.status === dicari)
      .map((l) => ({ id: l.id, apa: "Laporan", judul: l.judul, ket: namaBidang(l.bidang), bidang: l.bidang, href: `/pengurus/laporan?buka=${l.id}`, ikon: "laporan" })),
    ...(tugas.data?.tugas ?? [])
      .filter((t) => t.status === "menunggu" && aturTugas(sesi, t))
      .map((t) => ({ id: t.id, apa: "Tugas", judul: t.judul, ket: `Dikerjakan ${penerima(t)}`, bidang: t.bidang, href: `/pengurus/tugas?buka=${t.id}`, ikon: "tugas" })),
  ];
  const siap = laporan.data && tugas.data;
  return (
    <Bagian judul={direktur ? "Menunggu keputusanmu" : "Perlu kamu tindak lanjuti"} ket={direktur ? "Buka satu per satu untuk menyetujui, meminta revisi, atau menolak." : "Yang diminta direvisi Direktur, dan tugas anggota yang menunggu persetujuanmu."}>
      {!siap && !butir.length && <Memuat galat={laporan.galat || tugas.galat} />}
      {siap && !butir.length && <Kosong>Tidak ada yang menunggu.</Kosong>}
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-3 empty:hidden">
        {butir.map((b) => (
          <li key={b.id} style={gayaBidang(warnaBidang(b.bidang))} className="flex">
            <Link href={b.href} className="pejal-garis flex w-full items-center gap-3.5 rounded-kartu border-l-[5px] border-l-aksen bg-kertas px-4 py-3 text-base leading-snug">
              <Ikon nama={b.ikon} ukuran={24} className="text-aksen-tua" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold break-words">{b.judul}</span>
                <span className="block break-words text-redup">{b.ket}</span>
              </span>
              <Label nada="kuat">{b.apa}</Label>
            </Link>
          </li>
        ))}
      </ul>
    </Bagian>
  );
}
