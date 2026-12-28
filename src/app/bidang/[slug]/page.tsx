import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { AnggotaMenyusul } from "@/components/AnggotaMenyusul";
import { Foto } from "@/components/Foto";
import { FotoPublik } from "@/components/FotoData";
import { Ikon } from "@/components/Ikon";
import { JadwalBidang } from "@/components/JadwalBidang";
import { Sudut } from "@/components/Sudut";
import { TombolWa } from "@/components/TombolWa";
import { anggotaBidang, cariBidang, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";
import { anggotaServer, jadwalServer } from "@/lib/jadwal";
import type { AnggotaPublik } from "@/lib/kerja";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";
import type { Pengurus } from "@/lib/tipe";

export const revalidate = 3600;
export const dynamicParams = false;

export const generateStaticParams = () => semuaBidang.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/bidang/[slug]">): Promise<Metadata> {
  const bidang = cariBidang((await params).slug);
  return { title: bidang?.nama, description: bidang?.deskripsi };
}

export default async function HalamanBidang({ params }: PageProps<"/bidang/[slug]">) {
  const b = cariBidang((await params).slug);
  if (!b) notFound();
  const kabid = kepalaBidang(b.slug);
  const anggota = anggotaBidang(b.slug);
  const [jadwal, publik] = await Promise.all([jadwalServer(), anggotaServer()]);

  return (
    <main style={gayaBidang(b)} className="flex flex-col gap-6 pb-10">
      <section id="isi" data-arah className="di-gelap potong relative bg-utama text-kertas">
        <Sudut
          id="bidang"
          isi="var(--aksen)"
          className="absolute inset-y-0 right-0 w-[40%] [--dalam:64px] [--ujung:50%] max-md:hidden"
        >
          <Ikon
            nama={b.ikon ?? "bintang"}
            ukuran={132}
            tebal={1.2}
            className="lambang absolute top-1/2 left-[clamp(120px,48%,330px)] -translate-y-1/2 text-kertas [--sisi:color-mix(in_srgb,var(--aksen)_45%,black)]"
          />
        </Sudut>
        <div className="relative flex flex-col gap-[18px] px-pinggir pt-7 pb-12 md:max-w-[60%] md:pr-0 md:pt-[72px] md:pb-16">
          <nav aria-label="Pilih bidang" className="mb-3 flex flex-wrap gap-2 max-md:grid max-md:grid-cols-3">
            {semuaBidang.map((x) => (
              <Link
                key={x.slug}
                href={`/bidang/${x.slug}`}
                aria-current={x === b ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-tombol border-[1.5px] px-4 text-base leading-tight font-semibold max-md:flex-col max-md:px-1.5 max-md:py-2.5 max-md:text-center max-md:text-sm ${x === b ? "border-lembut bg-lembut text-tinta focus-visible:outline-emas!" : "border-emas/70 hover:bg-kertas/12"}`}
              >
                <Ikon nama={x.ikon ?? "bintang"} />
                {x.namaPendek ?? x.nama}
              </Link>
            ))}
          </nav>
          <h1 className="gerak-[naik] judul text-[clamp(34px,4.4vw,56px)] leading-[1.12] text-balance">{b.nama}</h1>
          <p className="gerak-[naik] max-w-[34em] text-[clamp(17.5px,1.5vw,20px)] leading-relaxed text-pretty [--tunda:120ms]">{b.deskripsi}</p>
          <TombolWa orang={kabid} bidang={b} tulisan="Hubungi Kepala Bidang" className="gerak-[naik] mt-1 self-start [--tunda:220ms]" />
        </div>
        <div className="logam absolute inset-x-0 bottom-0 h-[3px]" aria-hidden="true" />
      </section>

      <div className="gerak-[naik] panel flex flex-wrap gap-x-16 gap-y-10 p-[clamp(20px,3vw,44px)] [--tunda:260ms]">
        <section aria-labelledby="tupoksi" className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="tupoksi" className="judul text-3xl leading-tight">
            Tupoksi
          </h2>
          <ul>
            {b.tupoksi.map((t, i) => (
              <li
                key={t}
                style={{ "--tunda": `${450 + i * 90}ms` } as CSSProperties}
                className="gerak-[mundur] flex items-start gap-3.5 border-b border-garis-muda py-3.5 text-[17px] last:border-0"
              >
                <svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true" className="mt-0.5 flex-none fill-aksen">
                  <rect x="-8" y="-8" width="16" height="16" />
                  <rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="pengurus" className="flex min-w-0 flex-[1_1_480px] flex-col gap-3.5">
          <h2 id="pengurus" className="judul text-3xl leading-tight">
            Pengurus bidang
          </h2>
          <div className="flex flex-col gap-5 rounded-kartu bg-aksen-muda p-[clamp(16px,2vw,24px)]">
            <div className="flex items-center gap-[18px]">
              <Foto orang={kabid} ukuran="h-[98px] w-[84px]" className="bg-aksen text-kertas" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-aksen-tua">{kabid.jabatan}</p>
                <p className="judul text-xl leading-snug">{kabid.nama}</p>
                <p className="text-redup">{kabid.asalPPI}</p>
              </div>
            </div>
            {kabid.whatsapp && (
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-4 border-t border-aksen/20 pt-5">
                <div className="min-w-0 flex-[1_1_220px]">
                  <p className="font-bold">Ada pertanyaan soal bidang ini?</p>
                  <p className="text-base text-redup">
                    WhatsApp <span className="whitespace-nowrap">{kabid.whatsapp}</span>
                  </p>
                </div>
                <TombolWa orang={kabid} bidang={b} tulisan="Kirim pesan" className="max-sm:w-full" />
              </div>
            )}
          </div>
          <DaftarAnggota anggota={anggota} publik={publik.filter((a) => a.bidang === b.slug)} />
        </section>
      </div>

      <JadwalBidang
        bidang={b.slug}
        proker={semuaProker}
        jadwal={jadwal}
        hariIni={hariIniKairo()}
      />
    </main>
  );
}

/** Anggota yang sudah ada namanya, lalu satu baris untuk yang belum. */
function DaftarAnggota({ anggota, publik }: { anggota: Pengurus[]; publik: AnggotaPublik[] }) {
  const ada = anggota.filter((o) => !belumDiisi(o.nama));
  const kosong = anggota.length - ada.length - publik.length;
  return (
    <>
      {ada.length + publik.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] gap-3">
          {ada.map((o) => (
            <li key={o.id} className="rounded-tombol border border-garis bg-kertas p-3.5 text-base">
              <p className="font-semibold">{o.nama}</p>
              {o.jabatan !== "Anggota" && <p className="text-samar">{o.jabatan}</p>}
              <p className="text-samar">{o.asalPPI}</p>
            </li>
          ))}
          {publik.map((o) => (
            <li key={o.id} className="flex items-center gap-3 rounded-tombol border border-garis bg-kertas p-3.5 text-base leading-snug">
              <FotoPublik id={o.id} versi={o.foto} nama={o.nama} ukuran="size-12" className="bg-aksen-muda text-aksen-tua" />
              <span className="min-w-0 break-words">
                <span className="block font-semibold">{o.nama}</span>
                <span className="block text-samar">{[o.jabatan !== "Anggota" && o.jabatan, o.asal_ppi].filter(Boolean).join(", ")}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <AnggotaMenyusul jumlah={kosong} />
    </>
  );
}
