"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { BarisJadwal } from "@/lib/jadwal";
import { susunAcara } from "@/lib/kalender";
import { gayaBidang } from "@/lib/tampilan";
import { namaHari, tulisJam, tulisSisa } from "@/lib/tanggal";
import type { Acara, Proker } from "@/lib/tipe";
import { useHariIni } from "@/lib/useHariIni";
import { useJadwal } from "@/lib/useJadwal";
import { DetailProker } from "./DetailProker";
import { HitungMundur } from "./HitungMundur";
import { Ikon } from "./Ikon";
import { JamSetempat } from "./JamSetempat";
import { KotakTanggal } from "./KotakTanggal";

/** Pita cokelat di Beranda dan Ruang Pengurus berisi tiga kegiatan berikutnya. */
export function KegiatanTerdekat({ proker: berkas, jadwal, hariIni: dariServer, className = "py-6 sm:py-[clamp(2rem,4.2vw,3.5rem)]" }: { proker: Proker[]; jadwal: BarisJadwal[]; hariIni: string; className?: string }) {
  const { proker } = useJadwal(berkas, jadwal);
  const hariIni = useHariIni(dariServer);
  const [dibuka, setDibuka] = useState<Acara | null>(null);
  const terdekat = susunAcara(proker).filter((a) => a.mulai >= hariIni).slice(0, 3);
  const adaContoh = terdekat.some((a) => a.proker.contoh);

  return (
    <section aria-labelledby="terdekat" className={`di-gelap relative bg-utama text-kertas ${className}`}>
      <div className="logam absolute inset-x-0 top-0 h-[3px]" aria-hidden="true" />
      <div className="flex flex-col gap-4 px-pinggir sm:gap-6">
        <div className="flex items-center justify-between gap-x-4 gap-y-4 sm:flex-wrap sm:gap-x-8">
          <div>
            <h2 id="terdekat" className="judul text-2xl leading-tight sm:text-[clamp(1.75rem,3vw,2.375rem)]">
              Kegiatan terdekat
            </h2>
            <p className="mt-1 text-kertas/80 max-sm:hidden">{adaContoh ? "Jam waktu Kairo. Sebagian tanggal masih contoh." : "Jam waktu Kairo."}</p>
          </div>
          <Link
            href="/kalender"
            className="group flex min-h-12 items-center gap-2.5 pejal-sisi-emas rounded-tombol bg-emas px-3.5 sm:gap-3 sm:px-5 font-semibold text-utama-tua"
          >
            <span>
              Lihat semua<span className="max-sm:hidden"> jadwal</span>
            </span>
            <Ikon nama="panah" className="transition-[translate] duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
        <HitungMundur acara={terdekat} hariIni={hariIni} />
        {terdekat.length ? (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] sm:max-lg:grid-cols-2 sm:max-lg:[&>:last-child:nth-child(odd)]:col-span-2 gap-2.5 sm:gap-4">
            {terdekat.map((a, i) => (
              <li
                key={a.kunci}
                style={{ ...gayaBidang(a.proker.bidang), "--tunda": `${350 + i * 110}ms` } as CSSProperties}
                data-arah
                className="gerak-[naik] flex"
              >
                <button
                  type="button"
                  onClick={() => setDibuka(a)}
                  className="ikut-kursor pejal-garis flex w-full items-center gap-3 rounded-kartu bg-kertas p-2.5 pr-3 text-left sm:items-start sm:gap-4 sm:p-4 leading-snug text-tinta [--tebal:6px]"
                >
                  <span className="melayang-4 flex-none">
                    <KotakTanggal tanggal={a.mulai} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[1.0625rem] leading-snug font-bold sm:text-lg">{a.proker.nama}</span>
                    <span className="mt-1 block text-base text-redup">
                      {namaHari(a.mulai)}
                      {a.proker.jam && `, ${tulisJam(a.proker.jam)}`}
                    </span>
                    {a.proker.jam && <JamSetempat jam={a.proker.jam} tanggal={a.mulai} denganUtc={false} className="text-base text-redup max-sm:hidden" />}
                    <span className="mt-1 text-base font-semibold text-aksen-tua max-sm:hidden sm:block">{a.proker.bidang.namaPendek ?? a.proker.bidang.nama}</span>
                    <span className="mt-1.5 inline-flex items-center sm:mt-2 gap-2 rounded-tombol bg-aksen-muda px-2.5 py-1 text-[0.9375rem] leading-none font-semibold text-aksen-tua">
                      {a.mulai === hariIni && <span className="titik-hidup" aria-hidden="true" />}
                      {tulisSisa(a.mulai, hariIni)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-kartu border border-dashed border-emas p-5 text-kertas/85">Belum ada kegiatan bertanggal berikutnya.</p>
        )}
      </div>
      {dibuka && <DetailProker proker={dibuka.proker} tanggal={dibuka.mulai} onTutup={() => setDibuka(null)} />}
    </section>
  );
}
