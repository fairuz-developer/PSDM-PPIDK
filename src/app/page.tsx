import Image from "next/image";
import Link from "next/link";
import { Ikon } from "@/components/Ikon";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Medali } from "@/components/Medali";
import { Muncul } from "@/components/Muncul";
import { JudulBlok } from "@/components/Panggung";
import { Sudut } from "@/components/Sudut";
import { TautanPengurus } from "@/components/TautanPengurus";
import { jadwalServer } from "@/lib/jadwal";
import { kepalaBidang, semuaBidang, semuaProker, situs } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

// Halaman dibuat ulang paling lama sejam sekali, supaya kegiatan terdekat ikut tanggal hari ini.
export const revalidate = 3600;

// Panah di dalam tautan ikut bergeser saat tautannya disentuh kursor.
const GESER = "transition-[translate] duration-300 group-hover:translate-x-1";
const SERONG = "transition-[translate] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5";

export default async function Beranda() {
  return (
    <main>
      <section id="isi" className="relative overflow-hidden">
        <div className="relative z-[1] flex flex-col items-start gap-5 px-pinggir pt-9 md:min-h-[560px] md:max-w-[58%] md:pr-0 md:justify-center md:pt-[76px] md:pb-14">
          <JudulBlok baris={situs.judulBeranda} className="text-[clamp(33px,4.8vw,66px)] leading-[1.06]" />
          <p className="gerak-[naik] max-w-[27em] [--tunda:200ms] text-[19px] font-medium text-pretty">{situs.tagline}</p>
          <div className="gerak-[naik] flex flex-wrap gap-3 [--tunda:300ms]">
            <Link
              href="/kalender"
              className="group flex min-h-[54px] items-center gap-3.5 rounded-tombol bg-utama px-6 font-semibold text-kertas hover:bg-utama-tua"
            >
              Buka kalender PSDM
              <Ikon nama="panah" className={GESER} />
            </Link>
            <Link
              href="/struktur"
              className="flex min-h-[54px] items-center gap-3 rounded-tombol border-[1.5px] border-utama bg-panel px-5 font-semibold hover:bg-kertas"
            >
              <Ikon nama="bagan" ukuran={22} tebal={1.7} />
              Kenali pengurusnya
            </Link>
          </div>
          <TautanPengurus />
        </div>
        <Sudut
          id="sampul"
          className="[--dalam:44px] [--ujung:62%] max-md:relative max-md:ml-auto max-md:h-[300px] max-md:w-[214px] min-[680px]:max-md:-mt-[130px] md:absolute md:inset-y-0 md:right-0 md:w-[46%] md:[--dalam:clamp(48px,6.5vw,92px)] md:[--ujung:50%]"
        >
          <Image
            src={situs.logo}
            alt=""
            width={300}
            height={300}
            preload
            className="absolute top-(--ujung) left-[72px] size-[132px] -translate-y-1/2 object-contain md:left-[calc(var(--dalam)*2)] md:size-[clamp(180px,23vw,300px)]"
          />
        </Sudut>
      </section>

      <div className="beralur relative bg-perunggu py-[clamp(18px,2.4vw,32px)]">
        <div className="logam absolute inset-x-0 top-0 h-[3px]" aria-hidden="true" />
        <div className="logam absolute inset-x-0 bottom-0 h-[3px]" aria-hidden="true" />
        <div className="mx-auto flex w-[min(100%-2*var(--spacing-tepi),1440px)] flex-wrap items-stretch gap-3.5">
          <KegiatanTerdekat proker={[...semuaProker, ...(await jadwalServer())]} hariIni={hariIniKairo()} />
          <Link
            href="/kalender"
            className="group di-gelap flex min-h-[150px] flex-[1_1_240px] flex-col justify-between gap-3.5 rounded-kartu border border-emas bg-utama pt-5 pr-5 pb-[22px] pl-6 text-kertas hover:bg-utama-tua"
          >
            <span className="grid size-12 place-items-center self-end rounded-tombol bg-lembut text-utama">
              <Ikon nama="serong" className={SERONG} />
            </span>
            <span className="judul text-2xl leading-tight">Semua jadwal bidang dalam satu kalender</span>
          </Link>
        </div>
      </div>

      <section aria-labelledby="bidang" className="mx-auto flex w-[min(100%-2*var(--spacing-tepi),1440px)] flex-col gap-5 pt-[clamp(28px,3.6vw,52px)] pb-14">
        <Muncul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-1">
          <h2 id="bidang" className="judul text-[clamp(32px,3.6vw,46px)] leading-tight">
            {semuaBidang.length === 3 ? "Tiga bidang" : "Bidang kami"}
          </h2>
          <Link
            href="/tentang"
            className="flex min-h-12 items-center rounded-tombol border-[1.5px] border-utama px-[22px] font-semibold hover:bg-kertas/50"
          >
            Tentang direktorat
          </Link>
        </Muncul>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-tepi">
          {semuaBidang.map((b) => {
            const kabid = kepalaBidang(b.slug);
            return (
              <Muncul sebagai="li" key={b.slug} style={gayaBidang(b)} className="flex">
                <Link
                  href={`/bidang/${b.slug}`}
                  className="group relative flex w-full flex-col overflow-hidden rounded-panel border border-garis bg-panel shadow-[0_10px_30px_rgb(56_38_14/0.16)] hover:-translate-y-1.5 hover:border-emas"
                >
                  <Medali ikon={b.ikon ?? "bintang"} />
                  <span className="absolute top-3.5 right-3.5 grid size-11 place-items-center rounded-tombol bg-lembut text-utama group-hover:bg-kertas">
                    <Ikon nama="serong" className={SERONG} />
                  </span>
                  <div className="flex flex-1 flex-col gap-2 border-t-4 border-aksen px-[22px] pt-5 pb-[22px]">
                    <h3 className="judul text-[27px] leading-[1.15] text-aksen-tua">{b.nama}</h3>
                    <p className="text-base text-redup">{b.deskripsi}</p>
                    <div className="mt-auto border-t border-garis-muda pt-2.5 text-base">
                      <p className="text-redup">{kabid.jabatan}</p>
                      <p className="font-bold">
                        {kabid.nama}, {kabid.asalPPI}
                      </p>
                    </div>
                  </div>
                </Link>
              </Muncul>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
