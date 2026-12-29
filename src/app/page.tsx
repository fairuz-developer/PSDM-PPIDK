import Image from "next/image";
import Link from "next/link";
import { Debu } from "@/components/Debu";
import { Ikon } from "@/components/Ikon";
import { JamNegara } from "@/components/JamNegara";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Medali } from "@/components/Medali";
import { Muncul } from "@/components/Muncul";
import { JudulBlok } from "@/components/Panggung";
import { Sambutan } from "@/components/Sambutan";
import { Sudut } from "@/components/Sudut";
import { TautanPengurus } from "@/components/TautanPengurus";
import { TombolWa } from "@/components/TombolWa";
import { jadwalServer } from "@/lib/jadwal";
import { kepalaBidang, semuaBidang, semuaProker, situs } from "@/lib/konten";
import { LAYANAN } from "@/lib/layanan";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

// Halaman dibuat ulang paling lama sejam sekali, supaya kegiatan terdekat ikut tanggal hari ini.
export const revalidate = 3600;

// Panah di dalam tombol ikut bergeser saat tautannya disentuh kursor.
const GESER = "transition-[translate] duration-300 group-hover:translate-x-1";

export default async function Beranda() {
  return (
    <main>
      <Sambutan teks={situs.sambutan} />
      <section id="isi" data-arah className="potong relative bg-linear-to-b from-latar to-latar/30">
        <Debu />
        <div className="relative z-[1] flex flex-col items-start gap-6 px-pinggir pt-10 pb-10 md:min-h-[540px] md:max-w-[60%] md:justify-center md:py-16 md:pr-0">
          <JudulBlok baris={situs.judulBeranda} className="text-[clamp(33px,4.7vw,66px)] leading-[1.1]" />
          <p className="gerak-[naik] max-w-[27em] text-[19px] leading-relaxed font-medium text-pretty [--tunda:200ms]">{situs.tagline}</p>
          <div className="gerak-[naik] flex flex-wrap gap-x-4 gap-y-5 [--tunda:300ms]">
            <Link
              href="/kalender"
              className="group flex min-h-[54px] items-center gap-3.5 pejal-hitam rounded-tombol bg-utama px-6 font-semibold text-kertas [--tebal:6px]"
            >
              Buka kalender PSDM
              <Ikon nama="panah" className={GESER} />
            </Link>
            <Link
              href="/struktur"
              className="flex min-h-[54px] items-center gap-3 pejal-garis rounded-tombol bg-kertas px-5 font-semibold [--tebal:6px]"
            >
              <Ikon nama="bagan" ukuran={22} tebal={1.7} />
              Kenali pengurusnya
            </Link>
          </div>
          <TautanPengurus />
        </div>
        <Sudut
          id="sampul"
          className="[--dalam:44px] [--ujung:55%] max-md:relative max-md:ml-auto max-md:-mt-4 max-md:h-[236px] max-md:w-[min(100%-116px,330px)] min-[680px]:max-md:-mt-[84px] md:absolute md:inset-y-0 md:right-0 md:w-[46%] md:[--dalam:clamp(48px,6.5vw,92px)] md:[--ujung:50%]"
        >
          <Image
            src={situs.logo}
            alt=""
            width={300}
            height={300}
            preload
            className="lambang absolute top-(--ujung) size-[clamp(104px,34vw,140px)] max-md:right-[clamp(8px,4vw,60px)] -translate-y-1/2 object-contain md:left-[calc(var(--dalam)*2)] md:size-[clamp(180px,23vw,300px)]"
          />
        </Sudut>
      </section>

      <KegiatanTerdekat proker={semuaProker} jadwal={await jadwalServer()} hariIni={hariIniKairo()} />

      <section aria-labelledby="bidang" className="flex flex-col gap-7 px-pinggir pt-[clamp(36px,4.6vw,64px)] pb-[clamp(48px,6vw,80px)]">
        <Muncul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="bidang" className="judul text-[clamp(32px,3.6vw,46px)] leading-tight">
            {semuaBidang.length === 3 ? "Tiga bidang" : "Bidang kami"}
          </h2>
          <Link
            href="/tentang"
            className="pejal-garis flex min-h-12 items-center rounded-tombol bg-kertas px-[22px] font-semibold"
          >
            Tentang direktorat
          </Link>
        </Muncul>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-[clamp(20px,1.9vw,26px)]">
          {semuaBidang.map((b) => {
            const kabid = kepalaBidang(b.slug);
            return (
              <Muncul sebagai="li" key={b.slug} data-arah style={gayaBidang(b)} className="flex">
                <article className="group ikut-kursor pejal-garis relative flex w-full flex-col rounded-panel bg-panel transition-[transform,box-shadow] duration-300 ease-out [--tebal:8px]">
                  <Medali ikon={b.ikon ?? "bintang"} />
                  <div className="flex flex-1 flex-col gap-2.5 px-6 pt-6 pb-6">
                    <h3 className="judul text-[25px] leading-[1.2] text-aksen-tua">
                      {/* Seluruh kartu bisa dipilih, kecuali tombol WhatsApp yang ada di atasnya. */}
                      <Link
                        href={`/bidang/${b.slug}`}
                        className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-utama"
                      >
                        {b.nama}
                      </Link>
                    </h3>
                    <p className="text-base text-redup">{b.deskripsi}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-garis-muda pt-4 text-base leading-snug">
                      <div className="min-w-0 flex-[1_1_150px]">
                        <p className="text-redup">{kabid.jabatan}</p>
                        <p className="font-bold">{kabid.nama}</p>
                        <p>{kabid.asalPPI}</p>
                      </div>
                      <TombolWa orang={kabid} bidang={b} tulisan="Hubungi" className="relative z-[1] px-4! [--tebal:4px]" />
                    </div>
                  </div>
                </article>
              </Muncul>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="layanan" className="flex flex-col gap-6 px-pinggir pb-[clamp(48px,6vw,80px)]">
        <Muncul>
          <h2 id="layanan" className="judul text-[clamp(28px,3vw,38px)] leading-tight">
            Untuk pelajar
          </h2>
          <p className="mt-1.5 text-redup">Bisa dipakai siapa saja, tanpa masuk.</p>
        </Muncul>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-[clamp(14px,1.6vw,22px)]">
          {LAYANAN.map((l) => (
            <Muncul sebagai="li" key={l.href} className="flex">
              <Link href={l.href} className="group pejal-garis flex w-full items-start gap-4 rounded-kartu bg-panel p-5">
                <span className="grid size-12 flex-none place-items-center rounded-tombol bg-utama text-emas-muda">
                  <Ikon nama={l.ikon} ukuran={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="judul block text-[21px] leading-snug">{l.ajakan}</span>
                  <span className="mt-1 block text-base text-pretty text-redup">{l.ket}</span>
                </span>
              </Link>
            </Muncul>
          ))}
        </ul>
      </section>

      <section aria-labelledby="jam" className="flex flex-col gap-6 px-pinggir pb-[clamp(48px,6vw,80px)]">
        <Muncul>
          <h2 id="jam" className="judul text-[clamp(28px,3vw,38px)] leading-tight">
            Jam di negara pengurus
          </h2>
          <p className="mt-1.5 text-redup">Berguna sebelum mengirim pesan atau mengatur rapat.</p>
        </Muncul>
        <JamNegara tempat={situs.jamNegara} />
      </section>
    </main>
  );
}
