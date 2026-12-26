import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Foto } from "@/components/Foto";
import { Ikon } from "@/components/Ikon";
import { JadwalBidang } from "@/components/JadwalBidang";
import { Sudut } from "@/components/Sudut";
import { anggotaBidang, cariBidang, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";
import { jadwalServer } from "@/lib/jadwal";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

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

  return (
    <main style={gayaBidang(b)} className="flex flex-col gap-6 pb-10">
      <section id="isi" className="di-gelap beralur relative overflow-hidden bg-utama text-kertas">
        <Sudut
          id="bidang"
          isi="var(--aksen)"
          className="absolute inset-y-0 right-0 w-[40%] [--dalam:64px] [--ujung:50%] max-md:hidden"
        >
          <Ikon
            nama={b.ikon ?? "bintang"}
            ukuran={132}
            tebal={1.2}
            className="absolute top-1/2 left-[clamp(120px,48%,330px)] -translate-y-1/2 text-kertas"
          />
        </Sudut>
        <div className="relative flex flex-col gap-[18px] px-pinggir pt-7 pb-12 md:max-w-[60%] md:pr-0 md:pt-[72px] md:pb-16">
          <nav aria-label="Pilih bidang" className="mb-3 flex flex-wrap gap-2">
            {semuaBidang.map((x) => (
              <Link
                key={x.slug}
                href={`/bidang/${x.slug}`}
                aria-current={x === b ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-tombol border-[1.5px] px-4 text-base leading-tight font-semibold ${x === b ? "border-lembut bg-lembut text-tinta focus-visible:outline-emas!" : "border-emas hover:bg-kertas/12"}`}
              >
                {x.nama}
              </Link>
            ))}
          </nav>
          <h1 className="gerak-[naik] judul text-[clamp(34px,4.6vw,58px)] leading-[1.12] tracking-[-0.01em] text-balance">{b.nama}</h1>
          <p className="gerak-[naik] max-w-[34em] [--tunda:120ms] text-xl text-pretty">{b.deskripsi}</p>
        </div>
        <div className="logam absolute inset-x-0 bottom-0 h-[3px]" aria-hidden="true" />
      </section>

      <div className="gerak-[naik] panel flex flex-wrap gap-x-16 [--tunda:260ms] gap-y-10 p-[clamp(20px,3vw,44px)]">
        <section aria-labelledby="tupoksi" className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="tupoksi" className="judul text-3xl leading-tight">
            Tupoksi
          </h2>
          <ul>
            {b.tupoksi.map((t, i) => (
              <li
                key={t}
                style={{ "--tunda": `${450 + i * 90}ms` } as CSSProperties}
                className="gerak-[mundur] flex items-start gap-3.5 border-b border-garis-muda py-3.5 text-lg font-medium"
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
          <Link
            href="/struktur"
            className="flex items-center gap-[18px] rounded-kartu bg-aksen-muda p-[18px] hover:brightness-97"
          >
            <Foto orang={kabid} ukuran="h-[98px] w-[84px]" className="bg-aksen text-kertas" />
            <span className="min-w-0">
              <span className="block text-base font-semibold text-aksen-tua">{kabid.jabatan}</span>
              <span className="block judul text-xl leading-snug">{kabid.nama}</span>
              <span className="block text-redup">{kabid.asalPPI}</span>
            </span>
          </Link>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] gap-3">
            {anggota.map((o) => (
              <li
                key={o.id}
                className={`rounded-tombol border p-3.5 text-base ${belumDiisi(o.nama) ? "border-dashed border-putus" : "border-garis bg-kertas"}`}
              >
                <p className="font-semibold">{o.nama}</p>
                {o.jabatan !== "Anggota" && <p className="text-samar">{o.jabatan}</p>}
                <p className="text-samar">{o.asalPPI}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <JadwalBidang
        bidang={b.slug}
        proker={[...semuaProker, ...(await jadwalServer())].filter((p) => p.bidang.slug === b.slug)}
        hariIni={hariIniKairo()}
      />
    </main>
  );
}
