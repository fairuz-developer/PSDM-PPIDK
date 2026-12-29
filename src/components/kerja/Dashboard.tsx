"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { adalahBidang, semuaAsal, tulisPeran } from "@/lib/asal";
import {
  gabungPantauan,
  JENIS_LAPORAN,
  lihatSemua,
  namaBidang,
  rataProgres,
  STATUS_LAPORAN,
  type BarisPantauan,
  type ProkerPantau,
  type Ringkasan,
} from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { tulisTanggal, ZONA } from "@/lib/tanggal";
import type { Bidang } from "@/lib/tipe";
import { useAmbil } from "@/lib/useKerja";
import { useKabar } from "@/lib/useKabar";
import { useLatar } from "@/lib/useLatar";
import { keluar } from "@/lib/useSesi";
import { useWaktu } from "@/lib/useWaktu";
import { pesanWa } from "@/lib/whatsapp";
import { TOMBOL_BIASA } from "../Formulir";
import { Panggung } from "../Panggung";
import { TautanWa } from "../TombolWa";
import { Angka, Bagian, Batang, Kosong, Label, Lalu, Memuat, TAUTAN } from "./Bagian";
import { DaftarKabar } from "./DaftarKabar";
import { KartuPengumuman } from "./Pengumuman";
import { DaftarPerhatian, susunPerhatian } from "./Perhatian";
import { IsiSistem } from "./Sistem";
import { KartuTugas } from "./Tugas";

/** Halaman pertama Ruang Pengurus. `agenda` berisi pita kegiatan terdekat. */
export function Dashboard({ agenda }: { agenda: ReactNode }) {
  const { sesi } = useLatar();
  if (sesi.peran !== "admin") return <DashboardKerja agenda={agenda} />;
  return (
    <>
      <Salam />
      <IsiSistem />
    </>
  );
}

function DashboardKerja({ agenda }: { agenda: ReactNode }) {
  const { sesi, kepala, proker, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<Ringkasan>("ringkasan");
  const { kabar } = useKabar();

  const bidang = semuaAsal.filter((b) => adalahBidang(b) && (lihatSemua(sesi) || b.slug === sesi.asal));
  const pantauan = gabungPantauan(proker, (data?.pantauan ?? []) as BarisPantauan[]).filter((p) => bidang.some((b) => b.slug === p.bidang));
  const perhatian = kabar ? susunPerhatian(kabar, sesi, proker, hariIni) : [];
  const jumlah = (cocok: (t: Ringkasan["tugas"][number]) => boolean, apa: "n" | "telat" = "n") => data?.tugas.filter(cocok).reduce((n, t) => n + t[apa], 0) ?? 0;
  const telat = jumlah(() => true, "telat");

  return (
    <>
      <Salam />
      {perhatian.length > 0 && (
        <Bagian judul="Perlu perhatian">
          <DaftarPerhatian butir={perhatian.slice(0, 6)} />
          {perhatian.length > 6 && (
            <Link href="/pengurus/kabar" className={`${TAUTAN} self-start`}>
              Lihat {perhatian.length - 6} lainnya
            </Link>
          )}
        </Bagian>
      )}
      {!!kabar?.pengumuman.length && (
        <Bagian
          judul="Pengumuman"
          aksi={
            <Link href="/pengurus/kabar" className={TAUTAN}>
              Semua pengumuman
            </Link>
          }
        >
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] gap-3">
            {kabar.pengumuman.slice(0, 2).map((p) => (
              <KartuPengumuman key={p.id} p={p} sesi={sesi} />
            ))}
          </ul>
        </Bagian>
      )}
      <Bagian
        judul="Ringkasan"
        ket={lihatSemua(sesi) ? "Seluruh bidang, diperbarui sendiri." : `Bidang ${namaBidang(sesi.asal)}, diperbarui sendiri.`}
        aksi={
          sesi.peran !== "anggota" && (
            <Link href="/pengurus/kinerja" className={TAUTAN}>
              Kinerja enam bulan
            </Link>
          )
        }
      >
        {data ? (
          <>
            <ul className="grid grid-cols-2 gap-3 min-[900px]:grid-cols-4">
              <Kotak nama="Anggota aktif" nilai={Object.values(data.anggota).reduce((n, x) => n + x, 0)} ket="Direktur, Kepala Bidang, Sekretaris, dan anggota" href="/struktur" />
              <Kotak nama="Tugas sedang dikerjakan" nilai={jumlah((t) => t.status === "dikerjakan" || t.status === "revisi")} ket="Termasuk yang direvisi" href="/pengurus/tugas" />
              <Kotak nama="Tugas belum selesai" nilai={jumlah((t) => t.status !== "selesai")} ket={telat ? `${telat} lewat tenggat` : "Tidak ada yang lewat tenggat"} bahaya={telat > 0} href="/pengurus/tugas" />
              <Kotak nama="Proker selesai" nilai={pantauan.filter((p) => p.status === "selesai").length} ket={`dari ${pantauan.length} proker`} href="/pengurus/proker" />
            </ul>
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-3">
              {bidang.map((b) => (
                <KartuBidang key={b.slug} bidang={b} data={data} proker={pantauan.filter((p) => p.bidang === b.slug)} kepala={kepala.find((k) => k.asal === b.slug)?.nama} />
              ))}
            </ul>
          </>
        ) : (
          <Memuat galat={galat} onCoba={muat} />
        )}
      </Bagian>
      {agenda}
      <div className="flex flex-col gap-6 min-[1080px]:mx-auto min-[1080px]:w-[min(100%-2*var(--spacing-tepi),90rem)] min-[1080px]:flex-row min-[1080px]:*:*:w-full">
        <div className="flex min-w-0 flex-[3] flex-col gap-6">
          <Bagian
            judul="Tugas berjalan"
            ket="Yang tenggatnya paling dekat."
            aksi={
              <Link href="/pengurus/tugas" className={TAUTAN}>
                Semua tugas
              </Link>
            }
          >
            {!data && <Memuat galat={galat} onCoba={muat} />}
            {data?.berjalan.length === 0 && <Kosong>Belum ada tugas yang berjalan.</Kosong>}
            <ul className="flex flex-col gap-3">
              {data?.berjalan.map((t) => (
                <KartuTugas key={t.id} t={t} hariIni={hariIni} proker={proker} href={`/pengurus/tugas?buka=${t.id}`} />
              ))}
            </ul>
          </Bagian>
          {sesi.peran !== "anggota" && (
            <Bagian
              judul="Laporan terbaru"
              aksi={
                <Link href="/pengurus/laporan" className={TAUTAN}>
                  Semua laporan
                </Link>
              }
            >
              {!data && <Memuat galat={galat} onCoba={muat} />}
              {data?.laporan.length === 0 && <Kosong>Belum ada laporan.</Kosong>}
              <ul className="flex flex-col gap-3">
                {data?.laporan.map((l) => (
                  <li key={l.id} style={gayaBidang(semuaAsal.find((b) => b.slug === l.bidang)!)}>
                    <Link href={`/pengurus/laporan?buka=${l.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3 text-base leading-snug hover:bg-lembut">
                      <span className="min-w-0 flex-[1_1_200px]">
                        <span className="block font-bold break-words">{l.judul}</span>
                        <span className="block text-redup">
                          {JENIS_LAPORAN[l.jenis]}, {namaBidang(l.bidang)}, <Lalu pada={l.diubah} />
                        </span>
                      </span>
                      <Label nada={l.status === "diajukan" ? "kuat" : l.status === "revisi" ? "bahaya" : "biasa"}>{STATUS_LAPORAN[l.status]}</Label>
                    </Link>
                  </li>
                ))}
              </ul>
            </Bagian>
          )}
        </div>
        <div className="flex min-w-0 flex-[2] flex-col gap-6">
          <Bagian
            judul="Kabar terbaru"
            aksi={
              <Link href="/pengurus/kabar" className={TAUTAN}>
                Semua kabar
              </Link>
            }
          >
            {!kabar && <Memuat />}
            {kabar?.kabar.length === 0 && <Kosong>Belum ada kabar.</Kosong>}
            {kabar && <DaftarKabar kabar={kabar.kabar.slice(0, 6)} sesi={sesi} />}
          </Bagian>
          <Bagian judul="Hubungi Kepala Bidang">
            <ul className="flex flex-col gap-3">
              {kepala
                .filter((k) => !(sesi.peran === "kepala" && k.asal === sesi.asal))
                .map((k) => (
                  <li key={k.asal} style={gayaBidang(semuaAsal.find((b) => b.slug === k.asal)!)} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3">
                    <span className="min-w-0 flex-[1_1_130px] sm:flex-[1_1_170px] text-base leading-snug">
                      <span className="block font-bold">{k.nama}</span>
                      <span className="block text-redup">{k.bidang}</span>
                    </span>
                    {k.whatsapp && (
                      <TautanWa tujuan={pesanWa(k.whatsapp, `Halo Kak ${k.nama}, `)} label={`Kirim pesan ke ${k.nama}, lewat WhatsApp`}>
                        Kirim pesan
                      </TautanWa>
                    )}
                  </li>
                ))}
            </ul>
          </Bagian>
        </div>
      </div>
    </>
  );
}

/** Sapaan yang mengikuti jam di tempat pembacanya, dengan jam Kairo yang berjalan. */
function Salam() {
  const { sesi, namaku, hariIni } = useLatar();
  const sekarang = useWaktu();
  const jam = new Date(sekarang).getHours();
  const waktu = jam >= 4 && jam < 11 ? "pagi" : jam >= 11 && jam < 15 ? "siang" : jam >= 15 && jam < 18 ? "sore" : "malam";
  return (
    <Panggung judul={namaku ? [`Selamat ${waktu},`, namaku] : `Selamat ${waktu}`} ikon={jam >= 5 && jam < 18 ? "matahari" : "bulan"} ringkas>
      <p>
        Kamu masuk sebagai <strong>{tulisPeran(sesi)}</strong>.
      </p>
      <p className="mt-0.5">
        {tulisTanggal(hariIni, true)}, pukul{" "}
        <span className="tabular-nums">{new Date(sekarang).toLocaleTimeString("id-ID", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> di Kairo
      </p>
      <button type="button" onClick={() => keluar(sesi)} className={`${TOMBOL_BIASA} mt-2.5 [--tebal:4px] sm:mt-4 sm:[--tebal:5px]`}>
        Keluar
      </button>
    </Panggung>
  );
}

function Kotak({ nama, nilai, ket, bahaya = false, href }: { nama: string; nilai: number; ket: string; bahaya?: boolean; href?: string }) {
  const isi = (
    <>
      <span className="font-semibold">{nama}</span>
      <span className="judul text-[1.75rem] sm:text-[clamp(2.25rem,3.4vw,2.75rem)] leading-none">
        <Angka nilai={nilai} />
      </span>
      <span className={`text-base leading-snug ${bahaya ? "font-bold text-[#8a171b]" : "text-redup"}`}>{ket}</span>
    </>
  );
  const kelas = "flex w-full flex-col gap-1 rounded-kartu bg-kertas p-3 leading-snug sm:gap-2 sm:p-4";
  return (
    <li className="flex">
      {href ? (
        <Link href={href} className={`pejal-garis ${kelas}`}>
          {isi}
        </Link>
      ) : (
        <div className={`border border-garis ${kelas}`}>{isi}</div>
      )}
    </li>
  );
}

function KartuBidang({ bidang, data, proker, kepala }: { bidang: Bidang; data: Ringkasan; proker: ProkerPantau[]; kepala?: string }) {
  const tugas = data.tugas.filter((t) => t.bidang === bidang.slug);
  const belum = tugas.filter((t) => t.status !== "selesai").reduce((n, t) => n + t.n, 0);
  const telat = tugas.reduce((n, t) => n + t.telat, 0);
  const rata = rataProgres(proker);
  const baris = [
    ["Proker berjalan", proker.filter((p) => p.status === "berjalan").length],
    ["Proker selesai", `${proker.filter((p) => p.status === "selesai").length} dari ${proker.length}`],
    ["Tugas belum selesai", telat ? `${belum} (${telat} lewat tenggat)` : belum],
    ["Anggota aktif", data.anggota[bidang.slug] ?? 0],
  ];
  return (
    <li style={gayaBidang(bidang)} className="flex flex-col gap-3.5 rounded-kartu border border-garis border-t-[6px] border-t-aksen bg-kertas p-4">
      <div>
        <h3 className="text-lg leading-snug font-bold text-aksen-tua">{bidang.nama}</h3>
        {kepala && <p className="text-base text-redup">{kepala}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-baseline justify-between gap-3">
          <span className="text-base">Rata-rata progres proker</span>
          <strong className="text-xl">
            <Angka nilai={rata} satuan="%" />
          </strong>
        </p>
        <Batang persen={rata} nama={`Rata-rata progres proker ${bidang.nama}`} />
      </div>
      <dl className="flex flex-col text-base">
        {baris.map(([nama, isi]) => (
          <div key={nama} className="flex justify-between gap-4 border-t border-garis-muda py-1.5">
            <dt>{nama}</dt>
            <dd className="text-right font-bold">{isi}</dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
