"use client";

import { useState, type CSSProperties } from "react";
import { susunAcara } from "@/lib/kalender";
import { gayaBidang } from "@/lib/tampilan";
import { angkaHari, bulanPendek, namaHari, tulisJam } from "@/lib/tanggal";
import type { Acara, Proker } from "@/lib/tipe";
import { useHariIni } from "@/lib/useHariIni";
import { useJadwal } from "@/lib/useJadwal";
import { DetailProker } from "./DetailProker";
import { JamSetempat } from "./JamSetempat";

export function KegiatanTerdekat({ proker: prokerServer, hariIni: dariServer }: { proker: Proker[]; hariIni: string }) {
  const { proker } = useJadwal(prokerServer);
  const hariIni = useHariIni(dariServer);
  const [dibuka, setDibuka] = useState<Acara | null>(null);
  const terdekat = susunAcara(proker).filter((a) => a.mulai >= hariIni).slice(0, 3);
  const adaContoh = terdekat.some((a) => a.proker.contoh);

  return (
    <section aria-labelledby="terdekat" className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5 rounded-kartu bg-panel px-6 py-5 text-tinta">
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-0.5">
        <h2 id="terdekat" className="text-lg font-bold">
          Kegiatan terdekat
        </h2>
        <p className="text-[15px] text-redup">{adaContoh ? "Tanggal masih contoh, jam waktu Kairo" : "Jam waktu Kairo"}</p>
      </div>
      {terdekat.length ? (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(236px,100%),1fr))] gap-x-[22px] gap-y-3.5">
          {terdekat.map((a, i) => (
            <li
              key={a.kunci}
              style={{ ...gayaBidang(a.proker.bidang), "--tunda": `${350 + i * 110}ms` } as CSSProperties}
              className="gerak-[naik] border-t border-garis pt-3.5"
            >
              <button type="button" onClick={() => setDibuka(a)} className="group flex w-full items-start gap-3.5 rounded-lg text-left">
                <span className="w-[58px] flex-none text-center leading-none">
                  <span className="block judul text-[44px]">{angkaHari(a.mulai)}</span>
                  <span className="text-[15px] font-semibold">{bulanPendek(a.mulai)}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-[3px] leading-[1.35]">
                  <span className="font-bold group-hover:underline group-hover:underline-offset-4">{a.proker.nama}</span>
                  <span className="text-[15px] text-redup">
                    {namaHari(a.mulai)}
                    {a.proker.jam && `, ${tulisJam(a.proker.jam)}`}
                  </span>
                  {a.proker.jam && <JamSetempat jam={a.proker.jam} tanggal={a.mulai} denganUtc={false} className="text-[15px] font-semibold" />}
                  <span className="flex items-baseline gap-2 text-[15px] font-semibold text-aksen-tua">
                    <span className="size-2.5 flex-none rounded-tombol bg-aksen" />
                    {a.proker.bidang.nama}
                    {a.proker.jenis && `, ${a.proker.jenis.nama.toLowerCase()}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-t border-garis pt-3.5 text-redup">Belum ada kegiatan bertanggal berikutnya.</p>
      )}
      {dibuka && <DetailProker proker={dibuka.proker} tanggal={dibuka.mulai} onTutup={() => setDibuka(null)} />}
    </section>
  );
}
