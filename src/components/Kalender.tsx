"use client";

import { useState } from "react";
import { susunAcara, susunBulan, type Batang } from "@/lib/kalender";
import { gayaBidang } from "@/lib/tampilan";
import {
  HARI_PENDEK, angkaHari, bulanDari, bulanPendek, geserBulan, namaBulan, tulisAntara, tulisJam, tulisJamKairo,
} from "@/lib/tanggal";
import type { Acara, Bidang, Proker } from "@/lib/tipe";
import { useHariIni } from "@/lib/useHariIni";
import { DetailProker } from "./DetailProker";
import { JamSetempat } from "./JamSetempat";
import { LabelStatus } from "./LabelStatus";
import { TombolBulan } from "./TombolBulan";

export function Kalender({ proker, bidang, hariIni: dariServer }: { proker: Proker[]; bidang: Bidang[]; hariIni: string }) {
  const hariIni = useHariIni(dariServer);
  const [saringan, setSaringan] = useState<string | null>(null);
  const [tampilan, setTampilan] = useState<"bulan" | "daftar">("bulan");
  const [dibuka, setDibuka] = useState<Acara | null>(null);
  // Kalender dibuka di bulan kegiatan terdekat.
  const [bulan, setBulan] = useState(() =>
    bulanDari(susunAcara(proker).find((a) => a.mulai >= dariServer)?.mulai ?? dariServer),
  );

  const acara = susunAcara(saringan ? proker.filter((p) => p.bidang.slug === saringan) : proker);
  const bulanIni = acara.filter((a) => bulanDari(a.mulai) <= bulan && bulanDari(a.selesai) >= bulan);
  const perBulan = [...new Set(acara.map((a) => bulanDari(a.mulai)))];

  return (
    <div className="panel flex flex-col gap-5 p-[clamp(14px,2vw,28px)]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Saring menurut bidang" className="flex flex-wrap gap-2">
          <Saring nama="Semua bidang" warna="var(--utama)" aktif={!saringan} onClick={() => setSaringan(null)} />
          {bidang.map((b) => (
            <Saring key={b.slug} nama={b.nama} warna={b.warna} aktif={saringan === b.slug} onClick={() => setSaringan(b.slug)} />
          ))}
        </div>
        <div role="group" aria-label="Tampilan" className="flex rounded-tombol bg-lembut p-1">
          {(["bulan", "daftar"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tampilan === t}
              onClick={() => setTampilan(t)}
              className={`min-h-11 rounded-tombol px-[18px] text-base font-semibold capitalize ${tampilan === t ? "bg-kertas" : "hover:bg-kertas/50"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tampilan === "bulan" ? (
        <>
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <h2 aria-live="polite" className="min-w-[8.4em] judul text-[26px] leading-tight">
                {namaBulan(bulan)}
              </h2>
              <div className="flex gap-2">
                <TombolBulan arah="kiri" onClick={() => setBulan(geserBulan(bulan, -1))} className="border border-garis bg-kertas hover:bg-lembut" />
                <TombolBulan arah="kanan" onClick={() => setBulan(geserBulan(bulan, 1))} className="border border-garis bg-kertas hover:bg-lembut" />
                <button
                  type="button"
                  onClick={() => setBulan(bulanDari(hariIni))}
                  className="min-h-11 rounded-tombol border border-garis bg-kertas px-4 text-base font-semibold hover:bg-lembut"
                >
                  Hari ini
                </button>
              </div>
            </div>
            <KotakBulan bulan={bulan} acara={acara} hariIni={hariIni} onBuka={setDibuka} />
          </div>
          {bulanIni.length ? (
            <div className="md:hidden">
              <Agenda judul={`Agenda ${namaBulan(bulan)}`} acara={bulanIni} onBuka={setDibuka} />
            </div>
          ) : (
            <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">
              Belum ada proker bertanggal di {namaBulan(bulan)}
              {saringan && " untuk bidang ini"}.
            </p>
          )}
        </>
      ) : perBulan.length ? (
        <div className="flex flex-col gap-7">
          {perBulan.map((b) => (
            <Agenda key={b} judul={namaBulan(b)} acara={acara.filter((a) => bulanDari(a.mulai) === b)} onBuka={setDibuka} />
          ))}
        </div>
      ) : (
        <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">Belum ada proker bertanggal.</p>
      )}

      <p className="text-base text-samar">
        {acara.some((a) => a.proker.contoh) && "Sebagian tanggal di sini masih contoh dan ditandai di detailnya. "}
        Proker yang belum punya tanggal tidak tampil di kalender dan muncul sebagai “Jadwal menyusul” di halaman bidangnya.
      </p>

      {dibuka && <DetailProker proker={dibuka.proker} tanggal={dibuka.mulai} onTutup={() => setDibuka(null)} />}
    </div>
  );
}

function Saring({ nama, warna, aktif, onClick }: { nama: string; warna: string; aktif: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onClick}
      style={gayaBidang({ warna })}
      className={`flex min-h-11 items-center gap-2 rounded-tombol border-2 border-aksen px-4 py-1 text-left text-base leading-tight font-semibold ${aktif ? "bg-aksen text-kertas" : "bg-kertas hover:bg-aksen-muda"}`}
    >
      <span className={`size-3 flex-none rounded ${aktif ? "bg-kertas" : "bg-aksen"}`} />
      {nama}
    </button>
  );
}

function KotakBulan({
  bulan,
  acara,
  hariIni,
  onBuka,
}: {
  bulan: string;
  acara: Acara[];
  hariIni: string;
  onBuka: (a: Acara) => void;
}) {
  return (
    <div className="overflow-hidden rounded-kartu border border-garis">
      <div aria-hidden="true" className="grid grid-cols-7 bg-lembut text-center text-[15px] font-semibold text-redup">
        {HARI_PENDEK.map((h) => (
          <span key={h} className="py-2.5">
            {h}
          </span>
        ))}
      </div>
      {susunBulan(bulan, acara).map((m) => (
        <div
          key={m.hari[0].tanggal}
          style={{ "--jalur": Math.max(3, m.jumlahJalur) } as React.CSSProperties}
          className="grid min-h-16 grid-cols-7 grid-rows-[34px_repeat(var(--jalur),minmax(4px,auto))_1fr] gap-y-[3px] border-t border-garis md:min-h-[124px] md:grid-rows-[40px_repeat(var(--jalur),minmax(4px,auto))_1fr]"
        >
          {m.hari.map((h, i) => (
            <div
              key={h.tanggal}
              style={{ gridColumn: i + 1 }}
              className={`row-[1/-1] p-1.5 ${i ? "border-l border-garis-muda" : ""} ${h.diLuarBulan ? "bg-kapas text-putus" : "bg-kertas"}`}
            >
              <span
                aria-current={h.tanggal === hariIni ? "date" : undefined}
                className={`grid size-7 place-items-center rounded-tombol text-[15px] font-semibold ${h.tanggal === hariIni ? "bg-utama text-kertas" : ""}`}
              >
                {angkaHari(h.tanggal)}
              </span>
            </div>
          ))}
          {m.batang.map((b) => (
            <BatangAcara key={b.acara.kunci} batang={b} onBuka={onBuka} />
          ))}
        </div>
      ))}
    </div>
  );
}

function BatangAcara({ batang: b, onBuka }: { batang: Batang; onBuka: (a: Acara) => void }) {
  const { proker, mulai, selesai } = b.acara;
  return (
    <button
      type="button"
      onClick={() => onBuka(b.acara)}
      aria-label={`${proker.nama}, ${tulisAntara(mulai, selesai)}`}
      style={{ ...gayaBidang(proker.bidang), gridColumn: `${b.kolom + 1} / span ${b.lebar}`, gridRow: b.jalur + 2 }}
      className={[
        "z-[1] min-h-2 text-left text-sm leading-tight font-semibold hover:brightness-90 md:min-h-[30px] md:px-2 md:py-[5px]",
        proker.status === "selesai" ? "bg-aksen-muda text-aksen-tua" : "bg-aksen text-kertas",
        b.mulaiDiSini ? "ml-1 rounded-l-md" : "",
        b.selesaiDiSini ? "mr-1 rounded-r-md" : "",
      ].join(" ")}
    >
      <span className="hidden break-words md:block">
        {proker.jam && mulai === selesai && `${tulisJam(proker.jam).slice(0, 5)} `}
        {proker.nama}
      </span>
    </button>
  );
}

function Agenda({ judul, acara, onBuka }: { judul: string; acara: Acara[]; onBuka: (a: Acara) => void }) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="judul text-[22px] leading-tight">{judul}</h2>
      {acara.map((a) => (
        <button
          key={a.kunci}
          type="button"
          onClick={() => onBuka(a)}
          style={gayaBidang(a.proker.bidang)}
          className="flex w-full items-center gap-4 rounded-tombol border border-garis-muda bg-kertas p-3 text-left text-base leading-snug hover:border-aksen"
        >
          <span className="w-[60px] flex-none rounded-lg bg-aksen py-2 text-center leading-[1.1] text-kertas">
            <span className="block judul text-[26px]">{angkaHari(a.mulai)}</span>
            <span className="text-sm font-semibold">{bulanPendek(a.mulai)}</span>
          </span>
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1">
            <span className="min-w-0 flex-[1_1_260px]">
              <span className="block text-[17px] font-bold">{a.proker.nama}</span>
              <span className="block font-semibold text-aksen-tua">{a.proker.bidang.nama}</span>
            </span>
            <span className="min-w-0 flex-[1_1_240px] text-redup">
              <span className="block">{tulisAntara(a.mulai, a.selesai)}</span>
              <span className="block">{a.proker.jam ? tulisJamKairo(a.proker.jam, a.mulai) : "Tanpa jam tertentu"}</span>
              {a.proker.jam && <JamSetempat jam={a.proker.jam} tanggal={a.mulai} className="font-semibold text-tinta" />}
            </span>
            <LabelStatus status={a.proker.status} />
          </span>
        </button>
      ))}
    </section>
  );
}
