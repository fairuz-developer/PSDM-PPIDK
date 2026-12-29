"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useState, type CSSProperties } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import { panggil } from "@/lib/jadwal";
import { sebidang, tulisPelaku } from "@/lib/kerja";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisTanggal } from "@/lib/tanggal";
import type { FotoKegiatan, Peran } from "@/lib/tipe";
import { useSesi } from "@/lib/useSesi";
import { FormDokumentasi } from "./FormDokumentasi";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { Girih } from "./Girih";
import { GaleriFoto } from "./GaleriFoto";
import { Ikon } from "./Ikon";
import { Isian } from "./Isian";
import { Lalu, TautanLuar } from "./kerja/Bagian";
import { MasukPengurus } from "./MasukPengurus";
import { Muncul } from "./Muncul";

/** Dokumentasi yang diunggah lewat website. */
export type DokumentasiPublik = {
  id: string;
  judul: string;
  /** Kosong berarti kegiatan seluruh direktorat. */
  bidang: string | null;
  tanggal: string;
  cerita: string | null;
  tautan: string | null;
  foto: { id: string; lebar: number; tinggi: number }[];
};

/** Dokumentasi yang ditulis di dokumentasi.json. */
export type DokumentasiBerkas = { jangkar: string; judul: string; bidang: string; tanggal: string; ket: string; cerita: string; foto: FotoKegiatan[]; materi: { nama: string; tautan: string }[] };

type Izin = Record<string, { pembuat: { peran: Peran; asal: string; nama?: string }; dibuat: string; atur: boolean }>;

const PUSAT = "pusat";
const asal = (bidang: string | null) => (bidang ? cariAsal(bidang) : { slug: PUSAT, nama: "Seluruh direktorat", warna: "var(--utama)" });
const SEMULA = 12;

export function DokumentasiKegiatan({ unggahan: awal, berkas, hariIni }: { unggahan: DokumentasiPublik[]; berkas: DokumentasiBerkas[]; hariIni: string }) {
  const sesi = useSesi();
  const token = sesi?.token;
  const [unggahan, setUnggahan] = useState(awal);
  const [izin, setIzin] = useState<{ token: string; isi: Izin } | null>(null);
  const [saring, setSaring] = useState("");
  const [banyak, setBanyak] = useState(SEMULA);
  const [form, setForm] = useState<{ lama?: DokumentasiPublik } | null>(null);
  const [masuk, setMasuk] = useState(false);
  const [putaran, setPutaran] = useState(0);
  const boleh = !sesi || sebidang(sesi, sesi.asal);

  const muat = useEffectEvent(() => Promise.all([panggil<DokumentasiPublik[]>("dokumentasi_publik", {}), token ? panggil<{ dokumentasi: Izin }>("daftar_dokumentasi", { p_token: token }) : null]));
  useEffect(() => {
    let batal = false;
    muat().then(([terbaru, punya]) => {
      if (batal) return;
      if (Array.isArray(terbaru)) setUnggahan(terbaru);
      if (token && punya && !punya.galat) setIzin({ token, isi: punya.dokumentasi });
    });
    return () => {
      batal = true;
    };
  }, [token, putaran]);

  const semua = [
    ...unggahan.map((d) => ({ ...d, kunci: d.id, ket: "", asli: d, materi: [] as DokumentasiBerkas["materi"], galeri: d.foto.map((f, n): FotoKegiatan => ({ berkas: `/dokumentasi/foto/${f.id}`, keterangan: `${d.judul}, foto ${n + 1}` })) })),
    ...berkas.map((d) => ({ ...d, kunci: d.jangkar, id: "", tautan: null, asli: undefined, galeri: d.foto })),
  ].toSorted((a, b) => b.tanggal.localeCompare(a.tanggal));
  const ada = [asal(null), ...semuaAsal.filter(adalahBidang)].filter((b) => semua.some((d) => asal(d.bidang).slug === b.slug));
  const tampil = semua.filter((d) => !saring || asal(d.bidang).slug === saring);

  const unggah = boleh && (
    <button type="button" onClick={() => (sesi ? setForm({}) : setMasuk(true))} className={`${TOMBOL_UTAMA} max-sm:w-full`}>
      <Ikon nama="unggah" />
      Unggah dokumentasi
    </button>
  );

  return (
    <>
      {semua.length > 0 && (
        <div className="gerak-[naik] panel flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-[clamp(0.875rem,2.2vw,1.75rem)] [--tunda:260ms]">
          <div role="group" aria-label="Saring menurut bidang" className="flex min-w-0 flex-[1_1_340px] flex-wrap gap-2 empty:hidden">
            {ada.length > 1 &&
              [{ slug: "", nama: "Semua", warna: "var(--utama)" }, ...ada].map((b) => (
                <button
                  key={b.slug}
                  type="button"
                  aria-pressed={saring === b.slug}
                  onClick={() => setSaring(b.slug)}
                  style={gayaBidang(b)}
                  className="flex min-h-11 items-center gap-2 rounded-tombol border border-putus bg-kertas px-3.5 text-left text-base leading-tight font-semibold hover:bg-lembut aria-pressed:border-aksen aria-pressed:bg-aksen aria-pressed:text-kertas"
                >
                  {b.nama}
                </button>
              ))}
          </div>
          {unggah}
        </div>
      )}

      {tampil.slice(0, banyak).map((d) => {
        const b = asal(d.bidang);
        const punya = izin?.token === token ? izin?.isi[d.id] : undefined;
        return (
          <Muncul
            sebagai="article"
            key={d.kunci}
            id={d.kunci}
            aria-labelledby={`judul-${d.kunci}`}
            style={gayaBidang(b) as CSSProperties}
            className="panel flex scroll-mt-6 flex-wrap gap-x-12 gap-y-4 p-4 sm:gap-y-7 sm:p-[clamp(1.25rem,3vw,2.75rem)]"
          >
            <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
              <div>
                {b.slug === PUSAT ? (
                  <span className="inline-flex min-h-11 items-center font-semibold text-aksen-tua">{b.nama}</span>
                ) : (
                  <Link href={`/bidang/${b.slug}`} className="inline-flex min-h-11 items-center font-semibold text-aksen-tua underline underline-offset-4">
                    {b.nama}
                  </Link>
                )}
                <h2 id={`judul-${d.kunci}`} className="judul text-2xl leading-tight sm:text-3xl break-words">
                  {d.judul}
                </h2>
                <p className="mt-1.5 text-redup">
                  {d.ket && `${d.ket}, `}
                  {tulisTanggal(d.tanggal, true)}
                </p>
              </div>
              {d.cerita && <Isian teks={d.cerita} className="max-w-[42em] break-words text-pretty whitespace-pre-line" />}
              {d.tautan && <TautanLuar alamat={d.tautan} />}
              {d.materi.length > 0 && (
                <div>
                  <h3 className="font-bold">Materi</h3>
                  <ul className="mt-2 flex flex-wrap gap-2.5">
                    {d.materi.map((m) => (
                      <li key={m.nama}>
                        {belumDiisi(m.tautan) ? (
                          <span className="flex min-h-11 items-center rounded-tombol border-[1.5px] border-dashed border-putus px-4 text-base">
                            {m.nama} {m.tautan}
                          </span>
                        ) : (
                          <a href={m.tautan} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-tombol border-[1.5px] border-aksen px-4 text-base font-semibold hover:bg-aksen-muda">
                            {m.nama}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {punya && (
                <p className="text-base text-redup">
                  Diunggah oleh <strong>{tulisPelaku(punya.pembuat)}</strong>, <Lalu pada={punya.dibuat} />.
                </p>
              )}
              {punya?.atur && d.asli && (
                <button type="button" onClick={() => setForm({ lama: d.asli })} aria-label={`Ubah atau hapus ${d.judul}`} className={`${TOMBOL_BIASA} self-start [--tebal:4px]`}>
                  <Ikon nama="pensil" />
                  Ubah atau hapus
                </button>
              )}
            </div>
            {d.galeri.length > 0 && (
              <div className="min-w-0 flex-[1.6_1_440px] max-sm:flex-[1_1_100%]">
                <GaleriFoto foto={d.galeri} judul={d.judul} gaya={gayaBidang(b)} />
              </div>
            )}
          </Muncul>
        );
      })}
      {tampil.length > banyak && (
        <button type="button" onClick={() => setBanyak(banyak + SEMULA)} className={`${TOMBOL_BIASA} self-center`}>
          Tampilkan lagi
        </button>
      )}
      {!semua.length && (
        <div className="gerak-[naik] panel flex flex-col items-center gap-3 p-[clamp(1.75rem,5vw,4rem)] text-center [--tunda:340ms]">
          <span className="relative mb-1 grid size-36 place-items-center">
            <Girih className="absolute! inset-0 text-sisi-emas opacity-60" />
            <Ikon nama="kamera" ukuran={46} tebal={1.5} gambar className="rounded-full bg-panel p-1.5 box-content text-utama" />
          </span>
          <p className="judul text-2xl">Belum ada dokumentasi</p>
          <p className="max-w-[34em] text-balance text-redup">Unggah foto kegiatan bidangmu, lalu semua orang bisa melihatnya di sini.</p>
          {unggah && <div className="mt-2 max-sm:w-full">{unggah}</div>}
        </div>
      )}

      {masuk && (
        <MasukPengurus
          atas="Dokumentasi"
          onMasuk={() => {
            setMasuk(false);
            setForm({});
          }}
          onTutup={() => setMasuk(false)}
        />
      )}
      {form && sesi && boleh && <FormDokumentasi sesi={sesi} lama={form.lama} hariIni={hariIni} onSelesai={() => setPutaran((n) => n + 1)} onTutup={() => setForm(null)} />}
    </>
  );
}
