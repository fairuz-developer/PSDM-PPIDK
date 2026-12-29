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
import { prokerServer, semuaBidang, situs, strukturServer } from "@/lib/konten";
import { LAYANAN } from "@/lib/layanan";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

// Halaman dibuat ulang paling lama sejam sekali, supaya kegiatan terdekat ikut tanggal hari ini.
export const revalidate = 3600;

// Panah di dalam tombol ikut bergeser saat tautannya disentuh kursor.
const GESER = "transition-[translate] duration-300 group-hover:translate-x-1";

export default async function Beranda() {
  const [{ bidang }, proker, jadwal] = await Promise.all([strukturServer(), prokerServer(), jadwalServer()]);
  return (
    <main>
      <Sambutan teks={situs.sambutan} />
      <section id="isi" data-arah className="potong relative bg-linear-to-b from-latar to-latar/30">
        <Debu />
        <div className="relative z-[1] flex flex-col items-start gap-4 px-pinggir pt-7 pb-8 sm:gap-6 sm:py-10 md:min-h-[33.75rem] md:max-w-[60%] md:justify-center md:py-16 md:pr-0">
          <JudulBlok baris={situs.judulBeranda} className="max-sm:text-[1.875rem] sm:text-[clamp(2.0625rem,4.7vw,4.125rem)] leading-[1.1]" />
          <p className="gerak-[naik] max-w-[27em] text-[1.0625rem] sm:text-[1.1875rem] leading-relaxed font-medium text-pretty [--tunda:200ms]">{situs.tagline}</p>
          <div className="gerak-[naik] flex flex-wrap gap-2.5 max-sm:w-full sm:gap-x-4 sm:gap-y-5 [--tunda:300ms]">
            <Link
              href="/kalender"
              className="group flex min-h-[3.375rem] items-center justify-center gap-2.5 pejal-hitam rounded-tombol bg-utama px-3.5 font-semibold text-kertas [--tebal:6px] max-sm:flex-1 sm:gap-3.5 sm:px-6"
            >
              <span>
                Buka kalender<span className="max-sm:hidden"> PSDM</span>
              </span>
              <Ikon nama="panah" className={GESER} />
            </Link>
            <Link
              href="/struktur"
              className="flex min-h-[3.375rem] items-center justify-center gap-2.5 pejal-garis rounded-tombol bg-kertas px-3.5 font-semibold [--tebal:6px] max-sm:flex-1 sm:gap-3 sm:px-5"
            >
              <Ikon nama="bagan" ukuran={22} tebal={1.7} />
              <span className="sm:hidden">Struktur</span>
              <span className="max-sm:hidden">Kenali pengurusnya</span>
            </Link>
          </div>
          <TautanPengurus />
        </div>
        <Sudut
          id="sampul"
          className="[--dalam:44px] [--ujung:55%] max-sm:hidden max-md:relative max-md:ml-auto max-md:-mt-4 max-md:h-[14.75rem] max-md:w-[min(100%-7.25rem,20.625rem)] min-[680px]:max-md:-mt-[84px] md:absolute md:inset-y-0 md:right-0 md:w-[46%] md:[--dalam:clamp(48px,6.5vw,92px)] md:[--ujung:50%]"
        >
          <Image
            src={situs.logo}
            alt=""
            width={300}
            height={300}
            preload
            className="lambang absolute top-(--ujung) size-[clamp(6.5rem,34vw,8.75rem)] max-md:right-[clamp(8px,4vw,60px)] -translate-y-1/2 object-contain md:left-[calc(var(--dalam)*2)] md:size-[clamp(11.25rem,23vw,18.75rem)]"
          />
        </Sudut>
      </section>

      <KegiatanTerdekat proker={proker} jadwal={jadwal} hariIni={hariIniKairo()} />

      <section aria-labelledby="bidang" className="flex flex-col gap-4 px-pinggir pt-7 pb-8 sm:gap-7 sm:pt-[clamp(2.25rem,4.6vw,4rem)] sm:pb-[clamp(3rem,6vw,5rem)]">
        <Muncul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="bidang" className="judul text-2xl leading-tight sm:text-[clamp(2rem,3.6vw,2.875rem)]">
            {semuaBidang.length === 3 ? "Tiga bidang" : "Bidang kami"}
          </h2>
          <Link
            href="/tentang"
            className="pejal-garis flex min-h-12 items-center rounded-tombol bg-kertas px-4 font-semibold max-sm:[--tebal:4px] sm:px-[1.375rem]"
          >
            Tentang direktorat
          </Link>
        </Muncul>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-3 sm:gap-[clamp(1.25rem,1.9vw,1.625rem)]">
          {bidang.map(({ bidang: b, kabid }) => {
            return (
              <Muncul sebagai="li" key={b.slug} data-arah style={gayaBidang(b)} className="flex">
                <article className="group ikut-kursor pejal-garis relative flex w-full rounded-panel bg-panel sm:flex-col transition-[transform,box-shadow] duration-300 ease-out [--tebal:8px]">
                  <Medali ikon={b.ikon ?? "bintang"} />
                  <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:gap-2.5 sm:p-6">
                    <h3 className="judul text-xl leading-[1.2] sm:text-[1.5625rem] text-aksen-tua">
                      {/* Seluruh kartu bisa dipilih, kecuali tombol WhatsApp yang ada di atasnya. */}
                      <Link
                        href={`/bidang/${b.slug}`}
                        className="after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-utama"
                      >
                        {b.nama}
                      </Link>
                    </h3>
                    <p className="text-base text-redup max-sm:line-clamp-2">{b.deskripsi}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-garis-muda pt-2.5 sm:pt-4 text-base leading-snug">
                      <div className="min-w-0 flex-[1_1_100px] sm:flex-[1_1_150px]">
                        <p className="text-redup max-sm:hidden">{kabid.jabatan}</p>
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

      <section aria-label="Cara pakai dan aplikasi" className="grid gap-2.5 px-pinggir pb-8 sm:grid-cols-2 sm:gap-[clamp(0.875rem,1.6vw,1.375rem)] sm:pb-[clamp(3rem,6vw,5rem)]">
        {[
          { href: "/panduan", ikon: "putar", judul: "Baru pertama kali?", ket: "Tonton tutorial bergerak cara memakai website ini." },
          { href: "/unduh", ikon: "ponsel", judul: "Pasang di HP", ket: "Unduh aplikasi Android, atau pasang di iPhone." },
        ].map((l) => (
          <Muncul key={l.href} className="flex">
            <Link href={l.href} className="group pejal-hitam flex w-full items-center gap-3 rounded-kartu bg-utama p-3 text-kertas sm:gap-5 sm:p-5">
              <span className="grid size-11 flex-none place-items-center rounded-tombol bg-emas text-utama-tua sm:size-14">
                <Ikon nama={l.ikon} ukuran={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="judul block text-lg leading-snug sm:text-[1.3125rem]">{l.judul}</span>
                <span className="mt-0.5 block text-base text-pretty text-kertas/85">{l.ket}</span>
              </span>
              <Ikon nama="panah" className={GESER} />
            </Link>
          </Muncul>
        ))}
      </section>

      <section aria-labelledby="layanan" className="flex flex-col gap-3.5 px-pinggir pb-8 sm:gap-6 sm:pb-[clamp(3rem,6vw,5rem)]">
        <Muncul>
          <h2 id="layanan" className="judul text-2xl leading-tight sm:text-[clamp(1.75rem,3vw,2.375rem)]">
            Untuk pelajar
          </h2>
          <p className="mt-1.5 text-redup">Bisa dipakai siapa saja, tanpa masuk.</p>
        </Muncul>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] sm:gap-[clamp(0.875rem,1.6vw,1.375rem)]">
          {LAYANAN.map((l) => (
            <Muncul sebagai="li" key={l.href} className="flex">
              <Link href={l.href} className="group pejal-garis flex w-full items-center gap-2.5 rounded-kartu bg-panel p-3 sm:items-start sm:gap-4 sm:p-5">
                <span className="grid size-9 flex-none place-items-center sm:size-12 rounded-tombol bg-utama text-emas-muda">
                  <Ikon nama={l.ikon} ukuran={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="judul block text-base leading-snug sm:text-[1.3125rem]">{l.ajakan}</span>
                  <span className="mt-1 block text-base text-pretty text-redup max-sm:hidden">{l.ket}</span>
                </span>
              </Link>
            </Muncul>
          ))}
        </ul>
      </section>

      <section aria-labelledby="jam" className="flex flex-col gap-3.5 px-pinggir pb-8 sm:gap-6 sm:pb-[clamp(3rem,6vw,5rem)]">
        <Muncul>
          <h2 id="jam" className="judul text-2xl leading-tight sm:text-[clamp(1.75rem,3vw,2.375rem)]">
            Jam di negara pengurus
          </h2>
          <p className="mt-1.5 text-redup">Berguna sebelum mengirim pesan atau mengatur rapat.</p>
        </Muncul>
        <JamNegara tempat={situs.jamNegara} />
      </section>
    </main>
  );
}
