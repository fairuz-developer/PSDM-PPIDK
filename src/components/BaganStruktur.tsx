"use client";

import { useState, type CSSProperties } from "react";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisJadwal } from "@/lib/tanggal";
import type { Bidang, Pengurus, Proker } from "@/lib/tipe";
import { Dialog } from "./Dialog";
import { Foto } from "./Foto";
import { LabelStatus } from "./LabelStatus";

type Kolom = { bidang: Bidang; kabid: Pengurus; anggota: Pengurus[] };
type Dibuka = { orang: Pengurus; bidang?: Bidang };

export function BaganStruktur({ direktur, kolom, proker }: { direktur: Pengurus; kolom: Kolom[]; proker: Proker[] }) {
  const [dibuka, setDibuka] = useState<Dibuka | null>(null);
  const n = kolom.length;
  const adaKosong = kolom.some((k) => k.anggota.some((o) => belumDiisi(o.nama)));

  return (
    <div className="flex flex-col rounded-panel bg-panel p-[clamp(14px,2.4vw,36px)]">
      <button
        type="button"
        onClick={() => setDibuka({ orang: direktur })}
        className="flex w-full max-w-[440px] items-center gap-5 self-center rounded-kartu bg-utama p-[18px] text-left leading-snug text-white hover:bg-utama-tua max-lg:mb-5"
      >
        <Foto orang={direktur} className="h-[108px] w-[92px] rounded-xl bg-white/15" />
        <span className="min-w-0">
          <span className="block font-semibold text-white/85">{direktur.jabatan}</span>
          <span className="mt-0.5 mb-1 block font-judul text-[21px] leading-tight">{direktur.nama}</span>
          <span className="block">{direktur.asalPPI}</span>
        </span>
      </button>

      <div aria-hidden="true" className="hidden flex-col items-center lg:flex">
        <div className="h-7 w-[3px] bg-utama" />
        <div className="h-[3px] bg-utama" style={{ width: `calc((100% + 28px) * ${(n - 1) / n} + 3px)` }} />
      </div>

      <div
        style={{ "--kolom": n } as CSSProperties}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(310px,100%),1fr))] gap-x-7 lg:grid-cols-[repeat(var(--kolom),minmax(0,1fr))]"
      >
        {kolom.map(({ bidang, kabid, anggota }) => (
          <section key={bidang.slug} aria-label={bidang.nama} style={gayaBidang(bidang)} className="flex flex-col">
            <div aria-hidden="true" className="hidden h-7 w-[3px] self-center bg-aksen lg:block" />
            <div className="mb-5 flex flex-1 flex-col gap-3 rounded-kartu bg-aksen-muda p-4">
              <h2 className="flex min-h-[2.5em] items-center font-judul text-[19px] leading-tight text-aksen-tua">{bidang.nama}</h2>
              <button
                type="button"
                onClick={() => setDibuka({ orang: kabid, bidang })}
                className="flex min-h-[124px] w-full items-center gap-4 rounded-[18px] bg-aksen p-3.5 text-left text-base leading-snug text-white hover:bg-aksen-tua"
              >
                <Foto orang={kabid} className="h-[84px] w-[72px] rounded-[10px] bg-white/15" />
                <span className="min-w-0">
                  <span className="block font-semibold">{kabid.jabatan}</span>
                  <span className="mt-0.5 mb-1 block font-judul text-lg leading-tight">{kabid.nama}</span>
                  <span className="block">{kabid.asalPPI}</span>
                </span>
              </button>
              {anggota.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setDibuka({ orang: o, bidang })}
                  className={`flex w-full items-center gap-3.5 rounded-[18px] border-[1.5px] border-aksen bg-white px-3.5 py-2.5 text-left text-base leading-snug hover:bg-aksen-muda ${belumDiisi(o.nama) ? "border-dashed" : ""}`}
                >
                  <Foto orang={o} kecil className="size-12 rounded-[10px] bg-aksen-muda text-aksen-tua" />
                  <span className="min-w-0">
                    <span className="block font-bold">{o.nama}</span>
                    <span className="block text-redup">
                      {o.jabatan}, {o.asalPPI}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      {adaKosong && <p className="mt-1 text-base text-samar">Kartu bergaris putus-putus adalah tempat untuk anggota yang belum diisi.</p>}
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
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[19px] font-bold">Tugas dan tanggung jawab</h3>
          {tanda && (
            <span className="rounded-full border border-dashed border-putus px-3 py-0.5 text-[15px] font-semibold text-redup">{tanda}</span>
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
