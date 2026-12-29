"use client";

import Link from "next/link";
import { useState } from "react";
import type { BarisJadwal } from "@/lib/jadwal";
import { sebidang } from "@/lib/kerja";
import { susunAcara, susunBulan } from "@/lib/kalender";
import {
  HARI_PENDEK, angkaHari, bulanDari, geserBulan, namaBulan, tulisJadwal, tulisJam, tulisTanggal,
} from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import { useHariIni } from "@/lib/useHariIni";
import { useJadwal } from "@/lib/useJadwal";
import { useSesi } from "@/lib/useSesi";
import { DetailProker } from "./DetailProker";
import { TOMBOL_BIASA } from "./Formulir";
import { Ikon } from "./Ikon";
import { JamSetempat } from "./JamSetempat";
import { KotakTanggal } from "./KotakTanggal";
import { LabelStatus } from "./LabelStatus";
import { Muncul } from "./Muncul";
import { TombolBulan } from "./TombolBulan";

type Dibuka = { proker: Proker; tanggal?: string };

/** Daftar proker dan jadwal satu bidang beserta kalender mininya. */
export function JadwalBidang({ bidang, proker: berkas, jadwal, hariIni }: { bidang: string; proker: Proker[]; jadwal: BarisJadwal[]; hariIni: string }) {
  const proker = useJadwal(berkas, jadwal).proker.filter((p) => p.bidang.slug === bidang);
  const [dibuka, setDibuka] = useState<Dibuka | null>(null);
  const sesi = useSesi();
  const bolehUbah = sesi && sebidang(sesi, bidang);
  // Jadwal tambahan yang sudah lewat cukup dilihat di kalender, supaya daftar ini tidak memanjang.
  const urut = proker.filter((p) => !p.dariForm || p.status !== "selesai").toSorted((a, b) => (a.tanggalMulai ?? "9").localeCompare(b.tanggalMulai ?? "9"));

  return (
    <Muncul className="panel flex flex-wrap items-start gap-10 p-[clamp(1.25rem,3vw,2.75rem)]">
      <section aria-labelledby="jadwal" className="flex min-w-0 flex-[999_1_560px] flex-col gap-3">
        <h2 id="jadwal" className="mb-1 judul text-3xl leading-tight">
          Jadwal bidang
        </h2>
        {bolehUbah && (
          <Link href="/pengurus/proker" className={`${TOMBOL_BIASA} mb-1 self-start [--tebal:4px]`}>
            <Ikon nama="pensil" />
            Tambah atau ubah proker
          </Link>
        )}
        {urut.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setDibuka({ proker: p })}
            className="flex w-full items-center gap-4 rounded-kartu border border-garis-muda bg-kertas p-3.5 text-left text-base leading-snug hover:border-aksen"
          >
            <KotakTanggal tanggal={p.tanggalMulai} />
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="min-w-0 flex-[1_1_280px]">
                <span className="block text-lg font-bold">{p.nama}</span>
                {p.jenis && <span className="block font-semibold text-aksen-tua">{p.jenis.nama}</span>}
                <span className="block text-redup">
                  {tulisJadwal(p)}
                  {p.jam && (
                    <>
                      , <span className="whitespace-nowrap">{tulisJam(p.jam)}</span>
                    </>
                  )}
                </span>
                {p.jam && p.tanggalMulai && <JamSetempat jam={p.jam} tanggal={p.tanggalMulai} denganUtc={false} className="text-redup" />}
              </span>
              <LabelStatus status={p.status} />
            </span>
          </button>
        ))}
        {!urut.length && <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">Belum ada jadwal di bidang ini.</p>}
        <p className="mt-1 text-base text-redup">{catatan(proker)}Jam mengikuti waktu Kairo.</p>
      </section>
      <KalenderMini proker={proker} hariIni={hariIni} onBuka={setDibuka} />
      {dibuka && (
        <DetailProker
          {...dibuka}
          tautanBidang={false}
          kelola={
            bolehUbah && (
              <Link href={dibuka.proker.dariForm ? "/kalender" : `/pengurus/proker?buka=${dibuka.proker.id}`} className={`${TOMBOL_BIASA} self-start`}>
                <Ikon nama="pensil" />
                {dibuka.proker.dariForm ? "Ubah di kalender" : "Ubah atau hapus proker ini"}
              </Link>
            )
          }
          onTutup={() => setDibuka(null)}
        />
      )}
    </Muncul>
  );
}

function catatan(proker: Proker[]) {
  if (proker.some((p) => p.contoh === "proker")) return "Nama proker, tanggal, dan jam yang ditandai contoh belum pasti. ";
  if (proker.some((p) => p.contoh)) return "Tanggal, jam, dan tempat yang ditandai contoh belum pasti. ";
  return "";
}

function KalenderMini({ proker, hariIni: dariServer, onBuka }: { proker: Proker[]; hariIni: string; onBuka: (d: Dibuka) => void }) {
  const hariIni = useHariIni(dariServer);
  const acara = susunAcara(proker);
  const [bulan, setBulan] = useState(() =>
    bulanDari((acara.find((a) => a.mulai >= dariServer) ?? acara.at(-1))?.mulai ?? dariServer),
  );
  const [gerak, setGerak] = useState("");
  const geser = (langkah: 1 | -1) => {
    setGerak(langkah > 0 ? "gerak-[maju] [--lama:0.45s]" : "gerak-[mundur] [--lama:0.45s]");
    setBulan(geserBulan(bulan, langkah));
  };

  return (
    <section
      aria-label="Kalender mini"
      className="flex max-w-[420px] min-w-0 flex-[1_1_320px] flex-col gap-2.5 overflow-hidden rounded-kartu border border-garis-muda bg-kertas p-[clamp(0.75rem,1.5vw,1.125rem)]"
    >
      <div className="flex items-center justify-between gap-2">
        <TombolBulan arah="kiri" onClick={() => geser(-1)} className="bg-aksen-muda text-aksen-tua" />
        <h2 aria-live="polite" className="judul text-[1.1875rem]">
          {namaBulan(bulan)}
        </h2>
        <TombolBulan arah="kanan" onClick={() => geser(1)} className="bg-aksen-muda text-aksen-tua" />
      </div>
      <div key={bulan} className={`grid grid-cols-7 gap-y-[3px] text-center text-base ${gerak}`}>
        {HARI_PENDEK.map((h) => (
          <span key={h} aria-hidden="true" className="py-1 text-sm font-semibold text-samar">
            {h}
          </span>
        ))}
        {susunBulan(bulan, acara).flatMap((m) =>
          m.hari.map((h, i) => {
            const [a] = h.acara;
            const tandaHariIni = h.tanggal === hariIni ? "underline decoration-2 underline-offset-4" : "";
            if (!a) {
              return (
                <span
                  key={h.tanggal}
                  aria-current={tandaHariIni ? "date" : undefined}
                  className={`grid min-h-11 place-items-center ${h.diLuarBulan ? "text-putus" : ""} ${tandaHariIni && "font-bold"} ${tandaHariIni}`}
                >
                  {angkaHari(h.tanggal)}
                </span>
              );
            }
            return (
              <button
                key={h.tanggal}
                type="button"
                onClick={() => onBuka({ proker: a.proker, tanggal: a.mulai })}
                aria-label={`${tulisTanggal(h.tanggal)}: ${h.acara.map((x) => x.proker.nama).join(", ")}`}
                className={`min-h-11 bg-aksen font-bold text-kertas hover:bg-aksen-tua ${a.mulai === h.tanggal || i === 0 ? "rounded-l-tombol" : ""} ${a.selesai === h.tanggal || i === 6 ? "rounded-r-tombol" : ""} ${tandaHariIni}`}
              >
                {angkaHari(h.tanggal)}
              </button>
            );
          }),
        )}
      </div>
      <p className="text-[0.9375rem] text-samar">
        Pilih tanggal berwarna untuk melihat detailnya.{" "}
        <Link href="/kalender" className="font-semibold text-tinta underline underline-offset-4">
          Buka kalender lengkap
        </Link>
      </p>
    </section>
  );
}
