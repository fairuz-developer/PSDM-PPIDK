"use client";

import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from "react";
import { panggil } from "@/lib/jadwal";
import { sebidang, type AnggotaPublik } from "@/lib/kerja";
import { susunStruktur } from "@/lib/struktur";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisJadwal } from "@/lib/tanggal";
import type { Bidang, Orang, Pengurus, Proker } from "@/lib/tipe";
import { useSesi } from "@/lib/useSesi";
import { AnggotaMenyusul } from "./AnggotaMenyusul";
import { Dialog } from "./Dialog";
import { FormPengurus, type Izin } from "./FormPengurus";
import { TOMBOL_BIASA } from "./Formulir";
import { FotoOrang } from "./FotoData";
import { Ikon } from "./Ikon";
import { LabelStatus } from "./LabelStatus";
import { MasukPengurus } from "./MasukPengurus";
import { TombolWa } from "./TombolWa";

type Dibuka = { orang: Orang; bidang?: Bidang };

export function BaganStruktur({ berkas, semuaBidang, publik: awal, proker }: { berkas: Pengurus[]; semuaBidang: Bidang[]; publik: AnggotaPublik[]; proker: Proker[] }) {
  const sesi = useSesi();
  const [publik, setPublik] = useState(awal);
  const [izin, setIzin] = useState<{ token: string; orang: Record<string, Izin> } | null>(null);
  const [dibuka, setDibuka] = useState<Dibuka | null>(null);
  const [form, setForm] = useState<{ bidang: string; lama?: Orang } | null>(null);
  const [masuk, setMasuk] = useState(false);
  const { direktur, bidang: kolom } = susunStruktur(berkas, semuaBidang, publik);
  const n = kolom.length;
  const token = sesi?.token;
  const izinku = (o: Orang) => (o.data && izin?.token === token ? izin?.orang[o.data] : undefined);

  const muat = useEffectEvent(async () => {
    const [terbaru, boleh] = await Promise.all([panggil<AnggotaPublik[]>("anggota_publik", {}), token ? panggil<{ orang: Record<string, Izin> }>("daftar_struktur", { p_token: token }) : null]);
    return { terbaru, boleh };
  });
  const [putaran, setPutaran] = useState(0);
  useEffect(() => {
    let batal = false;
    muat().then(({ terbaru, boleh }) => {
      if (batal) return;
      if (Array.isArray(terbaru)) setPublik(terbaru);
      if (token && boleh && !boleh.galat) setIzin({ token, orang: boleh.orang });
    });
    return () => {
      batal = true;
    };
  }, [token, putaran]);

  const ubah = (o: Orang, bidang: string) => izinku(o) && (() => setForm({ bidang, lama: o }));

  return (
    <div className="gerak-[naik] panel flex flex-col p-[clamp(0.875rem,2.4vw,2.25rem)] [--tunda:260ms]">
      <div className="mb-3.5 flex items-center justify-between gap-x-3 gap-y-2.5 rounded-kartu border border-garis bg-kertas px-3 py-2.5 sm:mb-5 sm:flex-wrap sm:gap-x-5 sm:px-4 sm:py-3 text-base">
        {sesi ? (
          <p className="flex-[1_1_260px] text-pretty">
            {["bph", "admin"].includes(sesi.peran) ? "Data pengurus diubah oleh Direktur dan pengurus bidangnya masing-masing." : <>Pilih tombol <strong>Ubah</strong> untuk mengganti nama, foto, atau asal PPI.</>}
          </p>
        ) : (
          <>
            <p className="flex-[1_1_260px] text-pretty">Kamu pengurus PSDM? Masuk dulu untuk mengisi nama, foto, dan asal PPI.</p>
            <button type="button" onClick={() => setMasuk(true)} className={`${TOMBOL_BIASA} [--tebal:4px]`}>
              <Ikon nama="orang" />
              Masuk
            </button>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDibuka({ orang: direktur })}
        data-arah
        className="ikut-kursor pejal-hitam flex w-full max-w-[440px] items-center gap-5 self-center rounded-kartu bg-utama p-[1.125rem] text-left leading-snug text-kertas [--tebal:7px]"
      >
        <span className="melayang-4 flex-none">
          <FotoOrang orang={direktur} ukuran="h-[7.125rem] w-[6rem]" className="bg-perunggu" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-kertas/85">{direktur.jabatan}</span>
          <span className="mt-0.5 mb-1 block judul text-[1.3125rem] leading-tight">{direktur.nama}</span>
          <span className="block">{direktur.asalPPI}</span>
        </span>
      </button>
      <TombolUbah nama={direktur.nama} onUbah={ubah(direktur, "direktur")} className="self-center" />
      <div className="h-3.5 sm:h-7 lg:hidden" />

      <div aria-hidden="true" className="hidden flex-col items-center lg:flex">
        <div className="gerak-[tarik-turun] h-7 w-[3px] origin-top bg-utama [--lama:0.4s] [--tunda:350ms]" />
        <div className="gerak-[tarik] h-[3px] bg-utama [--lama:0.6s] [--tunda:430ms]" style={{ width: `calc((100% + 28px) * ${(n - 1) / n} + 3px)` }} />
      </div>

      <div
        style={{ "--kolom": n } as CSSProperties}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(310px,100%),1fr))] gap-x-7 lg:items-start lg:grid-cols-[repeat(var(--kolom),minmax(0,1fr))]"
      >
        {kolom.map(({ bidang, kabid, anggota }, i) => (
          <section key={bidang.slug} aria-label={bidang.nama} style={gayaBidang(bidang)} className="flex flex-col">
            <div aria-hidden="true" className="gerak-[tarik-turun] hidden h-7 w-[3px] origin-top self-center bg-aksen [--lama:0.4s] [--tunda:560ms] lg:block" />
            <div
              style={{ "--kolom": i } as CSSProperties}
              className="gerak-[naik] mb-3 flex flex-1 flex-col gap-2 rounded-kartu bg-aksen-muda p-3 sm:mb-5 sm:gap-3 sm:p-4 [--tunda:calc(400ms+var(--kolom)*100ms)] lg:[--tunda:calc(600ms+var(--kolom)*100ms)]"
            >
              <h2 className="flex items-center judul sm:min-h-[2.5em] text-[1.1875rem] leading-tight text-aksen-tua">{bidang.nama}</h2>
              <button
                type="button"
                onClick={() => setDibuka({ orang: kabid, bidang })}
                data-arah
                className="ikut-kursor pejal-aksen-tua mb-1.5 flex w-full items-center gap-3 rounded-kartu bg-aksen p-2.5 sm:min-h-[7.75rem] sm:gap-4 sm:p-3.5 text-left text-base leading-snug text-kertas [--tebal:6px]"
              >
                <span className="melayang-4 flex-none">
                  <FotoOrang orang={kabid} ukuran="h-[4.5rem] w-[3.75rem] sm:h-[5.75rem] sm:w-[4.875rem]" className="bg-aksen-tua" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{kabid.jabatan}</span>
                  <span className="mt-0.5 mb-1 block judul text-lg leading-tight">{kabid.nama}</span>
                  <span className="block">{kabid.asalPPI}</span>
                </span>
              </button>
              <TombolUbah nama={kabid.nama} onUbah={ubah(kabid, bidang.slug)} className="-mt-1 self-start" />
              {anggota.map((o) => (
                <Baris key={o.id} o={o} onUbah={ubah(o, bidang.slug)} onBuka={() => setDibuka({ orang: o, bidang })} />
              ))}
              {!anggota.length && <AnggotaMenyusul />}
              {sesi && sebidang(sesi, bidang.slug) && (
                <button type="button" onClick={() => setForm({ bidang: bidang.slug })} className={`${TOMBOL_BIASA} mt-1 [--tebal:4px]`}>
                  <span aria-hidden="true" className="text-xl leading-none">+</span>
                  Tambah anggota
                </button>
              )}
            </div>
          </section>
        ))}
      </div>
      {dibuka && (
        <PanelPengurus
          {...dibuka}
          proker={proker.filter((p) => p.pic.some((x) => x.id === dibuka.orang.id || x.nama.toLowerCase().includes(dibuka.orang.nama.toLowerCase())))}
          onTutup={() => setDibuka(null)}
        />
      )}
      {form && sesi && (
        <FormPengurus sesi={sesi} {...form} izin={form.lama && izinku(form.lama)} onSelesai={() => setPutaran((x) => x + 1)} onTutup={() => setForm(null)} />
      )}
      {masuk && <MasukPengurus atas="Struktur PSDM" onMasuk={() => setMasuk(false)} onTutup={() => setMasuk(false)} />}
    </div>
  );
}

const Pensil = ({ children }: { children?: ReactNode }) => (
  <span className="flex flex-none items-center gap-1.5 text-base font-semibold text-aksen-tua underline underline-offset-4">
    <Ikon nama="pensil" ukuran={17} tebal={2} />
    {children}
  </span>
);

/** Tombol Ubah di bawah kartu Direktur dan Kepala Bidang. Hanya tampil untuk yang berhak. */
function TombolUbah({ nama, onUbah, className }: { nama: string; onUbah?: () => void; className: string }) {
  if (!onUbah) return null;
  return (
    <button type="button" onClick={onUbah} aria-label={`Ubah data ${nama}`} className={`flex min-h-11 items-center px-2 ${className}`}>
      <Pensil>Ubah</Pensil>
    </button>
  );
}

/** Satu anggota. Kartunya membuka formulir untuk yang berhak, atau tugasnya kalau tugasnya ditulis di berkas. */
function Baris({ o, onUbah, onBuka }: { o: Orang; onUbah?: () => void; onBuka: () => void }) {
  const isi = (
    <>
      <FotoOrang orang={o} kecil ukuran="size-10 sm:size-12" className="bg-aksen-muda text-aksen-tua" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold break-words">{o.nama}</span>
        <span className="block break-words text-redup">{[o.jabatan, o.asalPPI].filter(Boolean).join(", ")}</span>
      </span>
      {onUbah && <Pensil>Ubah</Pensil>}
    </>
  );
  const gaya = "flex w-full items-center gap-3 rounded-kartu border-[1.5px] border-aksen bg-kertas px-2.5 py-1.5 sm:gap-3.5 sm:px-3.5 sm:py-2.5 text-left text-base leading-snug";
  if (!onUbah && !o.tugas.length) return <div className={gaya}>{isi}</div>;
  return (
    <button type="button" onClick={onUbah ?? onBuka} aria-label={onUbah && `Ubah data ${o.nama}`} className={`${gaya} hover:bg-aksen-muda`}>
      {isi}
    </button>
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
          <h3 className="text-[1.1875rem] font-bold">Tugas dan tanggung jawab</h3>
          {tanda && (
            <span className="rounded-tombol border border-dashed border-putus px-3 py-0.5 text-[0.9375rem] font-semibold text-redup">{tanda}</span>
          )}
        </div>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {orang.tugas.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-[1.1875rem] font-bold">Proker yang dipegang</h3>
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
