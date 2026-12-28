"use client";

import { useState, type CSSProperties } from "react";
import type { AnggotaPublik } from "@/lib/kerja";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisJadwal } from "@/lib/tanggal";
import type { Bidang, Pengurus, Proker } from "@/lib/tipe";
import { AnggotaMenyusul } from "./AnggotaMenyusul";
import { Dialog } from "./Dialog";
import { Foto } from "./Foto";
import { FotoPublik } from "./FotoData";
import { LabelStatus } from "./LabelStatus";
import { TombolWa } from "./TombolWa";

/** `anggota` ditulis di struktur.json, `publik` didaftarkan lewat Ruang Pengurus. */
type Kolom = { bidang: Bidang; kabid: Pengurus; anggota: Pengurus[]; publik: AnggotaPublik[] };
type Dibuka = { orang: Pengurus; bidang?: Bidang };

export function BaganStruktur({ direktur, kolom, proker }: { direktur: Pengurus; kolom: Kolom[]; proker: Proker[] }) {
  const [dibuka, setDibuka] = useState<Dibuka | null>(null);
  const n = kolom.length;

  return (
    <div className="gerak-[naik] panel flex flex-col p-[clamp(14px,2.4vw,36px)] [--tunda:260ms]">
      <button
        type="button"
        onClick={() => setDibuka({ orang: direktur })}
        data-arah
        className="miring pejal-hitam flex w-full max-w-[440px] items-center gap-5 self-center rounded-kartu bg-utama p-[18px] text-left leading-snug text-kertas [--sudut:4deg] [--tebal:7px] max-lg:mb-7"
      >
        <span className="melayang-26 flex-none">
          <Foto orang={direktur} ukuran="h-[114px] w-[96px]" className="bg-perunggu" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-kertas/85">{direktur.jabatan}</span>
          <span className="mt-0.5 mb-1 block judul text-[21px] leading-tight">{direktur.nama}</span>
          <span className="block">{direktur.asalPPI}</span>
        </span>
      </button>

      <div aria-hidden="true" className="hidden flex-col items-center lg:flex">
        <div className="gerak-[tarik-turun] h-7 w-[3px] origin-top bg-utama [--lama:0.4s] [--tunda:350ms]" />
        <div className="gerak-[tarik] h-[3px] bg-utama [--lama:0.6s] [--tunda:430ms]" style={{ width: `calc((100% + 28px) * ${(n - 1) / n} + 3px)` }} />
      </div>

      <div
        style={{ "--kolom": n } as CSSProperties}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(310px,100%),1fr))] gap-x-7 lg:grid-cols-[repeat(var(--kolom),minmax(0,1fr))]"
      >
        {kolom.map(({ bidang, kabid, anggota, publik }, i) => (
          <section key={bidang.slug} aria-label={bidang.nama} style={gayaBidang(bidang)} className="flex flex-col">
            <div aria-hidden="true" className="gerak-[tarik-turun] hidden h-7 w-[3px] origin-top self-center bg-aksen [--lama:0.4s] [--tunda:560ms] lg:block" />
            <div
              style={{ "--kolom": i } as CSSProperties}
              className="gerak-[naik] mb-5 flex flex-1 flex-col gap-3 rounded-kartu bg-aksen-muda p-4 [--tunda:calc(400ms+var(--kolom)*100ms)] lg:[--tunda:calc(600ms+var(--kolom)*100ms)]"
            >
              <h2 className="flex min-h-[2.5em] items-center judul text-[19px] leading-tight text-aksen-tua">{bidang.nama}</h2>
              <button
                type="button"
                onClick={() => setDibuka({ orang: kabid, bidang })}
                data-arah
                className="miring pejal-aksen-tua mb-1.5 flex min-h-[124px] w-full items-center gap-4 rounded-kartu bg-aksen p-3.5 text-left text-base leading-snug text-kertas [--tebal:6px]"
              >
                <span className="melayang-26 flex-none">
                  <Foto orang={kabid} ukuran="h-[92px] w-[78px]" className="bg-aksen-tua" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{kabid.jabatan}</span>
                  <span className="mt-0.5 mb-1 block judul text-lg leading-tight">{kabid.nama}</span>
                  <span className="block">{kabid.asalPPI}</span>
                </span>
              </button>
              {anggota.filter((o) => !belumDiisi(o.nama)).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setDibuka({ orang: o, bidang })}
                  className="flex w-full items-center gap-3.5 rounded-kartu border-[1.5px] border-aksen bg-kertas px-3.5 py-2.5 text-left text-base leading-snug hover:bg-aksen-muda"
                >
                  <Foto orang={o} kecil ukuran="size-12" className="bg-aksen-muda text-aksen-tua" />
                  <span className="min-w-0">
                    <span className="block font-bold">{o.nama}</span>
                    <span className="block text-redup">
                      {o.jabatan}, {o.asalPPI}
                    </span>
                  </span>
                </button>
              ))}
              {publik.map((o) => (
                <div key={o.id} className="flex w-full items-center gap-3.5 rounded-kartu border-[1.5px] border-aksen bg-kertas px-3.5 py-2.5 text-base leading-snug">
                  <FotoPublik id={o.id} versi={o.foto} nama={o.nama} ukuran="size-12" className="bg-aksen-muda text-aksen-tua" />
                  <span className="min-w-0">
                    <span className="block font-bold break-words">{o.nama}</span>
                    <span className="block break-words text-redup">{[o.jabatan, o.asal_ppi].filter(Boolean).join(", ")}</span>
                  </span>
                </div>
              ))}
              <AnggotaMenyusul jumlah={anggota.filter((o) => belumDiisi(o.nama)).length - publik.length} />
            </div>
          </section>
        ))}
      </div>
      {dibuka && (
        <PanelPengurus {...dibuka} proker={proker.filter((p) => p.pic.some((x) => x.id === dibuka.orang.id))} onTutup={() => setDibuka(null)} />
      )}
    </div>
  );
}

function PanelPengurus({ orang, bidang, proker, onTutup }: Dibuka & { proker: Proker[]; onTutup: () => void }) {
  const tanda = orang.tugas.every(belumDiisi) ? "Belum diisi" : orang.tugasDraf ? "Draf" : null;
  return (
    <Dialog
      atas={bidang ? `${orang.jabatan}, ${bidang.nama}` : orang.jabatan}
      judul={orang.nama}
      bawah={orang.asalPPI}
      gaya={gayaBidang(bidang ?? { warna: "var(--utama)" })}
      onTutup={onTutup}
    >
      {bidang && <TombolWa orang={orang} bidang={bidang} tulisan="Kirim pesan" className="self-start" />}
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[19px] font-bold">Tugas dan tanggung jawab</h3>
          {tanda && (
            <span className="rounded-tombol border border-dashed border-putus px-3 py-0.5 text-[15px] font-semibold text-redup">{tanda}</span>
          )}
        </div>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {orang.tugas.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-[19px] font-bold">Proker yang dipegang</h3>
        {proker.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[10px] bg-aksen-muda px-3.5 py-2.5">
            <div className="flex-[1_1_260px]">
              <p className="font-bold">{p.nama}</p>
              <p className="text-base">{tulisJadwal(p)}</p>
            </div>
            <LabelStatus status={p.status} />
          </div>
        ))}
        {!proker.length && <p className="text-redup">Belum ada proker yang mencantumkan namanya sebagai PIC.</p>}
      </section>
    </Dialog>
  );
}
