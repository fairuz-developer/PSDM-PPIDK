"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { semuaAsal, semuaJenis, tulisPeran } from "@/lib/asal";
import { susunAcara, susunBulan, type Batang } from "@/lib/kalender";
import { gayaBidang } from "@/lib/tampilan";
import {
  HARI_PENDEK, angkaHari, awalBulan, bulanDari, geserBulan, namaBulan, tulisAntara, tulisJam, tulisJamKairo,
} from "@/lib/tanggal";
import type { BarisJadwal } from "@/lib/jadwal";
import type { Acara, Proker } from "@/lib/tipe";
import { useHariIni } from "@/lib/useHariIni";
import { useJadwal } from "@/lib/useJadwal";
import { aturSesi, keluar, useSesi } from "@/lib/useSesi";
import { AksiJadwal } from "./AksiJadwal";
import { DetailProker } from "./DetailProker";
import { FormJadwal } from "./FormJadwal";
import { Ikon } from "./Ikon";
import { Bantuan } from "./panduan/Bantuan";
import { Kosong } from "./Kosong";
import { JamSetempat } from "./JamSetempat";
import { KotakTanggal } from "./KotakTanggal";
import { LabelStatus } from "./LabelStatus";
import { MasukPengurus } from "./MasukPengurus";
import { TombolBulan } from "./TombolBulan";

export function Kalender({ proker: berkas, jadwal, hariIni: dariServer }: { proker: Proker[]; jadwal: BarisJadwal[]; hariIni: string }) {
  const { proker, taruh, buang } = useJadwal(berkas, jadwal);
  const sesi = useSesi();
  const hariIni = useHariIni(dariServer);
  const [asal, setAsal] = useState<string | null>(null);
  const [jenis, setJenis] = useState("");
  const [tampilan, setTampilan] = useState<"bulan" | "daftar">("bulan");
  const [dibuka, setDibuka] = useState<Acara | null>(null);
  const [menyusul, setMenyusul] = useState<Proker | null>(null);
  // Jendela masuk bisa muncul di atas formulir kalau sesinya habis saat menyimpan.
  const [formulir, setFormulir] = useState<{ lama?: Proker } | null>(null);
  const [masuk, setMasuk] = useState<{ lanjut?: { lama?: Proker } } | null>(null);
  const [kabar, setKabar] = useState("");
  // Kalender dibuka di bulan kegiatan terdekat.
  const [bulan, setBulan] = useState(() =>
    bulanDari(susunAcara(proker).find((a) => a.mulai >= dariServer)?.mulai ?? dariServer),
  );
  // Arah geser kotak bulan. Kosong sampai bulannya diganti.
  const [gerak, setGerak] = useState("");

  const tanpaTanggal = proker.filter((p) => !p.tanggalMulai && (!asal || p.bidang.slug === asal) && (!jenis || p.jenis?.id === jenis));
  const jenisAda = semuaJenis.filter((j) => proker.some((p) => p.jenis?.id === j.id));
  const acara = susunAcara(proker.filter((p) => (!asal || p.bidang.slug === asal) && (!jenis || p.jenis?.id === jenis)));
  const bulanIni = acara.filter((a) => bulanDari(a.mulai) <= bulan && bulanDari(a.selesai) >= bulan);
  const perBulan = [...new Set(acara.map((a) => bulanDari(a.mulai)))];

  function pindahBulan(tujuan: string) {
    if (tujuan === bulan) return;
    setGerak(tujuan > bulan ? "gerak-[maju] [--lama:0.45s]" : "gerak-[mundur] [--lama:0.45s]");
    setBulan(tujuan);
  }

  const sesiHabis = () => {
    aturSesi(null);
    setMasuk({});
  };

  /** Membuka formulir. Yang belum masuk memilih perannya dulu, lalu langsung ke formulirnya. */
  function bukaFormulir(isi: { lama?: Proker }) {
    setKabar("");
    setDibuka(null);
    setMenyusul(null);
    if (sesi) setFormulir(isi);
    else setMasuk({ lanjut: isi });
  }

  const kelola = (p: Proker) =>
    sesi ? (
      <AksiJadwal
        proker={p}
        sesi={sesi}
        onUbah={() => bukaFormulir({ lama: p })}
        onTerhapus={(baris) => {
          if (baris) taruh(baris);
          else buang(p.id);
          setKabar(`“${p.nama}” sudah dihapus dari kalender.`);
          setDibuka(null);
          setMenyusul(null);
        }}
        onSesiHabis={sesiHabis}
      />
    ) : (
      <div className="flex flex-wrap items-center gap-x-4 border-t border-garis pt-4">
        <p className="text-base">Pengurus PSDM?</p>
        <button type="button" onClick={() => bukaFormulir({ lama: p })} className={TAUTAN}>
          Masuk untuk mengubah jadwal ini
        </button>
      </div>
    );

  function tersimpan(baris: BarisJadwal) {
    taruh(baris);
    setFormulir(null);
    // Pastikan jadwalnya langsung terlihat.
    pindahBulan(bulanDari(baris.tanggal_mulai!));
    if (asal !== baris.asal) setAsal(null);
    if (jenis !== baris.jenis) setJenis("");
    setKabar(`“${baris.nama}” sudah tersimpan dan tampil di kalender.`);
  }

  return (
    <div className="gerak-[naik] panel flex flex-col gap-5 p-[clamp(0.875rem,2vw,1.75rem)] [--tunda:260ms]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-x-5 max-sm:w-full max-sm:justify-between">
          <h2 aria-live="polite" className="judul sm:min-w-[8.4em] text-[clamp(1.625rem,2.4vw,2rem)] leading-tight">
            {tampilan === "bulan" ? namaBulan(bulan) : "Semua jadwal"}
          </h2>
          <div className="flex items-center gap-2">
            {tampilan === "bulan" && (
              <>
                <TombolBulan arah="kiri" onClick={() => pindahBulan(geserBulan(bulan, -1))} className="pejal-garis bg-kertas [--tebal:4px]" />
                <TombolBulan arah="kanan" onClick={() => pindahBulan(geserBulan(bulan, 1))} className="pejal-garis bg-kertas [--tebal:4px]" />
              </>
            )}
            <Bantuan id="kalender" className="ml-1" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-4 max-sm:w-full">
          {tampilan === "bulan" && (
            <button
              type="button"
              onClick={() => pindahBulan(bulanDari(hariIni))}
              className="pejal-garis min-h-[3.25rem] rounded-tombol bg-kertas px-4 text-base font-semibold [--tebal:4px]"
            >
              Hari ini
            </button>
          )}
          <div role="group" aria-label="Tampilan" className="flex flex-auto rounded-tombol bg-lembut p-1 shadow-[inset_0_2px_5px_rgb(56_38_14/0.22)]">
            {(["bulan", "daftar"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tampilan === t}
                onClick={() => setTampilan(t)}
                className={`min-h-11 flex-1 rounded-[7px] px-[1.125rem] text-base font-semibold capitalize ${tampilan === t ? "bg-kertas shadow-[inset_0_1px_0_#fff,0_2px_0_var(--color-garis),0_4px_8px_rgb(56_38_14/0.2)]" : "hover:bg-kertas/50"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => bukaFormulir({})}
            className="flex min-h-[3.25rem] items-center justify-center gap-2.5 pejal-hitam rounded-tombol bg-utama px-5 max-sm:w-full font-semibold text-kertas"
          >
            <Ikon nama="simpan" />
            Tambah jadwal
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-garis-muda pt-5">
        <div role="group" data-tur="filter" aria-label="Saring menurut asal" className="geser-samping flex gap-2 sm:flex-wrap">
          <Saring nama="Semua" warna="var(--utama)" aktif={!asal} onClick={() => setAsal(null)} />
          {semuaAsal.map((a) => (
            <Saring key={a.slug} nama={a.namaPendek ?? a.nama} warna={a.warna} aktif={asal === a.slug} onClick={() => setAsal(a.slug)} />
          ))}
        </div>
        <select
          aria-label="Jenis acara"
          value={jenis}
          onChange={(e) => setJenis(e.target.value)}
          className="min-h-11 max-w-full rounded-tombol border border-putus max-sm:w-full bg-kertas px-3 text-base font-semibold"
        >
          <option value="">Semua jenis acara</option>
          {jenisAda.map((j) => (
            <option key={j.id} value={j.id}>
              {j.nama}
            </option>
          ))}
        </select>
      </div>

      {sesi && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-tombol bg-lembut px-4 py-1.5">
          <p className="py-1.5 text-base">
            Masuk sebagai <strong>{sesi.nama ?? tulisPeran(sesi)}</strong>
            {sesi.nama && `, ${tulisPeran(sesi)}`}
          </p>
          <div className="flex gap-x-5">
            <Link href="/pengurus" className={`flex items-center ${TAUTAN}`}>
              Perubahan terakhir
            </Link>
            <button
              type="button"
              onClick={() => {
                keluar(sesi);
                setKabar("");
              }}
              className={TAUTAN}
            >
              Keluar
            </button>
          </div>
        </div>
      )}
      <p role="status" className={kabar ? "gerak-[naik] rounded-tombol border border-emas bg-lembut px-4 py-3 font-semibold" : "sr-only"}>
        {kabar}
      </p>

      <div data-tur="kalender" className="flex flex-col gap-5">
        {tampilan === "bulan" ? (
          <>
            <KotakBulan bulan={bulan} acara={acara} hariIni={hariIni} gerak={gerak} onBuka={setDibuka} />
            {bulanIni.length ? (
              <div key={bulan} className="md:hidden">
                <Agenda judul={`Agenda ${namaBulan(bulan)}`} acara={bulanIni} onBuka={setDibuka} />
              </div>
            ) : (
              <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">
                Belum ada jadwal di {namaBulan(bulan)}
                {(asal || jenis) && " untuk pilihan ini"}.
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
          <Kosong ikon="kalender">Belum ada jadwal{(asal || jenis) && " untuk pilihan ini"}.</Kosong>
        )}
      </div>

      {!!tanpaTanggal.length && (
        <section aria-labelledby="menyusul" className="flex flex-col gap-2.5 border-t border-garis-muda pt-5">
          <h3 id="menyusul" className="judul text-[1.375rem] leading-tight">
            Belum ada tanggalnya
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-3">
            {tanpaTanggal.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setMenyusul(p)}
                style={gayaBidang(p.bidang)}
                className="flex items-center gap-4 rounded-kartu border border-garis-muda bg-kertas p-3 text-left text-base leading-snug hover:border-aksen"
              >
                <KotakTanggal />
                <span className="min-w-0">
                  <span className="block text-[1.0625rem] font-bold">{p.nama}</span>
                  <span className="block font-semibold text-aksen-tua">{p.bidang.namaPendek ?? p.bidang.nama}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="text-base text-samar">
        {acara.some((a) => a.proker.contoh) && "Sebagian tanggal di sini masih contoh dan ditandai di detailnya. "}
        Semua pengurus PSDM boleh menambah dan mengubah jadwal. Setiap perubahan tercatat di{" "}
        <Link href="/pengurus" className="font-semibold text-tinta underline underline-offset-4">
          Ruang Pengurus
        </Link>
        .
      </p>

      {dibuka && (
        <DetailProker
          proker={dibuka.proker}
          tanggal={dibuka.mulai}
          kelola={kelola(dibuka.proker)}
          onTutup={() => setDibuka(null)}
        />
      )}
      {menyusul && <DetailProker proker={menyusul} kelola={kelola(menyusul)} onTutup={() => setMenyusul(null)} />}
      {formulir && (
        <FormJadwal
          sesi={sesi}
          lama={formulir.lama}
          tanggal={bulan === bulanDari(hariIni) ? hariIni : awalBulan(bulan)}
          onTersimpan={tersimpan}
          onSesiHabis={sesiHabis}
          onTutup={() => setFormulir(null)}
        />
      )}
      {masuk && (
        <MasukPengurus
          onTutup={() => setMasuk(null)}
          onMasuk={() => {
            setMasuk(null);
            if (masuk.lanjut) setFormulir(masuk.lanjut);
          }}
        />
      )}
    </div>
  );
}

const TAUTAN = "min-h-11 text-base font-semibold underline underline-offset-4 hover:decoration-2";

function Saring({ nama, warna, aktif, onClick }: { nama: string; warna: string; aktif: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onClick}
      style={gayaBidang({ warna })}
      className={`flex min-h-11 items-center gap-2 rounded-tombol flex-none px-3.5 py-1 text-left text-base leading-tight font-semibold [--tebal:4px] ${aktif ? "pejal-aksen-tua bg-aksen text-kertas" : "pejal-garis bg-kertas"}`}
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
  gerak,
  onBuka,
}: {
  bulan: string;
  acara: Acara[];
  hariIni: string;
  gerak: string;
  onBuka: (a: Acara) => void;
}) {
  return (
    <div className="overflow-hidden rounded-kartu border border-garis">
      <div aria-hidden="true" className="grid grid-cols-7 bg-lembut text-center text-[0.9375rem] font-semibold text-redup">
        {HARI_PENDEK.map((h) => (
          <span key={h} className="py-2.5">
            {h}
          </span>
        ))}
      </div>
      <div key={bulan} className={gerak}>
        {susunBulan(bulan, acara).map((m, i) => (
          <div
            key={m.hari[0].tanggal}
            style={{ "--jalur": Math.max(3, m.jumlahJalur), "--pekan": i } as CSSProperties}
            className="grid min-h-16 grid-cols-7 grid-rows-[34px_repeat(var(--jalur),minmax(4px,auto))_1fr] gap-y-[3px] border-t border-garis md:min-h-[7.75rem] md:grid-rows-[40px_repeat(var(--jalur),minmax(4px,auto))_1fr]"
          >
            {m.hari.map((h, i) => (
              <div
                key={h.tanggal}
                style={{ gridColumn: i + 1 }}
                className={`row-[1/-1] p-1.5 ${i ? "border-l border-garis-muda" : ""} ${h.diLuarBulan ? "bg-kapas text-putus" : "bg-kertas"}`}
              >
                <span
                  aria-current={h.tanggal === hariIni ? "date" : undefined}
                  className={`grid size-7 place-items-center rounded-tombol text-[0.9375rem] font-semibold ${h.tanggal === hariIni ? "bg-utama text-kertas" : ""}`}
                >
                  {angkaHari(h.tanggal)}
                </span>
              </div>
            ))}
            {m.batang.map((b) => (
              <BatangAcara key={b.acara.kunci} batang={b} awal={!gerak} onBuka={onBuka} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function BatangAcara({ batang: b, awal, onBuka }: { batang: Batang; awal: boolean; onBuka: (a: Acara) => void }) {
  const { proker, mulai, selesai } = b.acara;
  return (
    <button
      type="button"
      onClick={() => onBuka(b.acara)}
      aria-label={`${proker.nama}, ${tulisAntara(mulai, selesai)}`}
      style={{ ...gayaBidang(proker.bidang), gridColumn: `${b.kolom + 1} / span ${b.lebar}`, gridRow: b.jalur + 2, "--kolom": b.kolom } as CSSProperties}
      className={[
        "gerak-[lukis] [--lama:0.5s]",
        // Tergambar dari kiri atas ke kanan bawah. Saat halaman baru dibuka, menunggu panelnya naik dulu.
        awal ? "[--mulai:650ms]" : "[--mulai:120ms]",
        "[--tunda:calc(var(--mulai)+var(--pekan)*70ms+var(--kolom)*35ms)]",
        "z-[1] min-h-2 [--tebal:2px] md:pejal-aksen-tua text-left text-sm leading-tight font-semibold md:min-h-[1.875rem] md:px-2 md:py-[5px]",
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
      <h3 className="judul text-[1.375rem] leading-tight">{judul}</h3>
      {acara.map((a, i) => (
        <button
          key={a.kunci}
          type="button"
          onClick={() => onBuka(a)}
          style={{ ...gayaBidang(a.proker.bidang), "--tunda": `${Math.min(i, 8) * 45}ms` } as CSSProperties}
          className="gerak-[naik] flex w-full items-center gap-4 rounded-kartu border border-garis-muda bg-kertas p-3 text-left text-base leading-snug hover:border-aksen"
        >
          <KotakTanggal tanggal={a.mulai} />
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1">
            <span className="min-w-0 flex-[1_1_260px]">
              <span className="block text-[1.0625rem] font-bold">{a.proker.nama}</span>
              <span className="block font-semibold text-aksen-tua">
                {a.proker.bidang.namaPendek ?? a.proker.bidang.nama}
                {a.proker.jenis && `, ${a.proker.jenis.nama.toLowerCase()}`}
              </span>
            </span>
            <span className="min-w-0 flex-[1_1_240px] text-redup">
              <span className="block">{tulisAntara(a.mulai, a.selesai)}</span>
              <span className="block">{a.proker.jam ? tulisJamKairo(a.proker.jam, a.mulai) : "Tanpa jam tertentu"}</span>
              {a.proker.jam && <JamSetempat jam={a.proker.jam} tanggal={a.mulai} denganUtc={false} className="" />}
            </span>
            <LabelStatus status={a.proker.status} />
          </span>
        </button>
      ))}
    </section>
  );
}
