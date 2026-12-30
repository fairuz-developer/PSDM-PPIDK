import Image from "next/image";
import Link from "next/link";
import { Angka } from "@/components/Angka";
import { Debu } from "@/components/Debu";
import { Girih } from "@/components/Girih";
import { Ikon } from "@/components/Ikon";
import { JamNegara } from "@/components/JamNegara";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Medali } from "@/components/Medali";
import { Muncul } from "@/components/Muncul";
import { JudulBlok } from "@/components/Panggung";
import { PetaRingkas } from "@/components/peta/PetaRingkas";
import { Sambutan } from "@/components/Sambutan";
import { Sudut } from "@/components/Sudut";
import { TautanPengurus } from "@/components/TautanPengurus";
import { TombolWa } from "@/components/TombolWa";
import { jadwalServer } from "@/lib/jadwal";
import { prokerServer, semuaBidang, situs, strukturServer } from "@/lib/konten";
import { LAYANAN } from "@/lib/layanan";
import { kelompokNegara } from "@/lib/negara";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

// Halaman dibuat ulang paling lama sejam sekali, supaya kegiatan terdekat ikut tanggal hari ini.
export const revalidate = 3600;

// Panah di dalam tombol ikut bergeser saat tautannya disentuh kursor.
const GESER = "transition-[translate] duration-300 group-hover:translate-x-1";

export default async function Beranda() {
  const [struktur, proker, jadwal] = await Promise.all([strukturServer(), prokerServer(), jadwalServer()]);
  const { bidang } = struktur;
  const jumlah = 1 + bidang.reduce((n, b) => n + 1 + b.anggota.length, 0);
  const { negara } = kelompokNegara(struktur);
  const angka = [
    { nilai: jumlah, nama: "Pengurus", ket: "di seluruh bidang", ikon: "orang" },
    { nilai: negara.length, nama: "Negara", ket: "asal pengurusnya", ikon: "peta" },
    { nilai: bidang.length, nama: "Bidang", ket: "di bawah direktorat", ikon: "bagan" },
    { nilai: proker.length, nama: "Proker", ket: "dalam satu periode", ikon: "panji" },
  ];
  return (
    <main>
      <Sambutan teks={situs.sambutan} />
      <section id="isi" data-arah className="potong relative bg-linear-to-b from-latar to-latar/30">
        <Debu />
        <Girih terus className="absolute! top-1/2 -right-40 size-[22rem] -translate-y-1/2 text-utama opacity-12 sm:hidden" />
        <div className="relative z-[1] flex flex-col items-start gap-4 px-pinggir pt-7 pb-20 sm:gap-6 sm:pt-10 sm:pb-24 md:min-h-[36rem] md:max-w-[60%] md:justify-center md:pt-14 md:pb-28 md:pr-0">
          <JudulBlok baris={situs.judulBeranda} className="max-sm:text-[1.875rem] sm:text-[clamp(2.0625rem,4.7vw,4.125rem)] leading-[1.1]" />
          <p className="gerak-[naik] max-w-[27em] md:max-w-[min(27em,calc(54vw-var(--spacing-pinggir)-3.5rem))] text-[1.0625rem] sm:text-[1.1875rem] leading-relaxed font-medium text-pretty [--tunda:200ms]">{situs.tagline}</p>
          <div className="gerak-[naik] flex flex-wrap gap-2.5 max-sm:w-full sm:gap-x-4 sm:gap-y-5 [--tunda:300ms]">
            <Link
              href="/kalender"
              className="group kilau flex min-h-[3.375rem] items-center justify-center gap-2.5 pejal-hitam rounded-tombol bg-utama px-3.5 font-semibold text-kertas [--tebal:6px] max-sm:flex-1 sm:gap-3.5 sm:px-6"
            >
              <span>
                Buka kalender<span className="max-sm:hidden"> PSDM</span>
              </span>
              <Ikon nama="panah" className={`max-[359px]:hidden ${GESER}`} />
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
          terus
          className="[--dalam:44px] [--ujung:38%] max-sm:hidden max-md:relative max-md:ml-auto max-md:-mt-4 max-md:h-[14.75rem] max-md:w-[min(100%-7.25rem,20.625rem)] min-[680px]:max-md:-mt-[84px] md:absolute md:inset-y-0 md:right-0 md:w-[46%] md:[--dalam:clamp(48px,6.5vw,92px)] md:[--ujung:46%] [--girih:clamp(26rem,46vw,42rem)] [--pusat:calc(var(--dalam)*2+clamp(5.6rem,11.5vw,9.4rem))]"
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

      {/* Panel angka duduk di batas sampul dan pita kegiatan. */}
      <div className="gerak-[naik] relative z-[2] -mt-12 -mb-12 px-pinggir sm:-mt-16 sm:-mb-16 [--tunda:450ms]">
        <dl aria-label="PSDM dalam angka" className="grid grid-cols-4 rounded-kartu border border-emas/70 bg-kertas shadow-[0_4px_0_var(--sisi-emas),0_26px_46px_-14px_rgb(30_20_8/0.5)] sm:rounded-panel">
          {angka.map((a) => (
            <div key={a.nama} className="relative flex min-h-24 flex-col items-center justify-center px-1 py-3 text-center not-first:border-l not-first:border-garis-muda sm:min-h-32 lg:flex-row lg:justify-start lg:gap-5 lg:px-7 lg:text-left">
              <span className="grid size-14 flex-none place-items-center rounded-tombol bg-utama text-emas-muda max-lg:hidden">
                <Ikon nama={a.ikon} ukuran={30} tebal={1.6} gambar />
              </span>
              <div className="flex flex-col-reverse">
                <dt className="text-base leading-snug font-bold">
                  {a.nama}
                  <span className="block font-normal text-redup max-xl:hidden">{a.ket}</span>
                </dt>
                <dd className="judul text-[1.875rem] leading-tight sm:text-[2.75rem] sm:leading-none sm:mb-1">
                  <Angka nilai={a.nilai} />
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <KegiatanTerdekat proker={proker} jadwal={jadwal} hariIni={hariIniKairo()} className="pt-[4.75rem] pb-7 sm:pt-28 sm:pb-16" />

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
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] sm:max-lg:grid-cols-2 sm:max-lg:[&>:last-child:nth-child(odd)]:col-span-2 gap-3 sm:gap-[clamp(1.25rem,1.9vw,1.625rem)]">
          {bidang.map(({ bidang: b, kabid }) => {
            return (
              <Muncul sebagai="li" key={b.slug} data-arah style={gayaBidang(b)} className="flex">
                <article className="group ikut-kursor terangkat pejal-garis relative flex w-full rounded-panel bg-panel sm:flex-col transition-[transform,translate,box-shadow] duration-300 ease-out [--tebal:8px]">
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

      <section aria-labelledby="sebaran" className="px-pinggir pb-8 sm:pb-[clamp(3rem,6vw,5rem)]">
        <Muncul className="pejal-garis grid items-center gap-4 rounded-panel bg-panel p-3.5 [--tebal:8px] sm:p-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
          <PetaRingkas negara={negara} />
          <div className="flex flex-col gap-3 max-lg:order-first sm:gap-4">
            <h2 id="sebaran" className="judul text-2xl leading-tight sm:text-[clamp(1.75rem,3vw,2.375rem)]">
              Sebaran pengurus
            </h2>
            <p className="text-pretty text-redup">
              {jumlah} pengurus PSDM berasal dari {negara.length} negara di Timur Tengah dan Afrika. Pilih penandanya untuk melihat siapa saja yang ada di sana.
            </p>
            <Link href="/peta" className="group pejal-hitam flex min-h-[3.25rem] items-center gap-3 self-start rounded-tombol bg-utama px-5 font-semibold text-kertas">
              Buka peta
              <Ikon nama="panah" className={GESER} />
            </Link>
          </div>
        </Muncul>
      </section>

      <section aria-label="Panduan dan aplikasi" className="grid gap-2.5 px-pinggir pb-8 sm:grid-cols-2 sm:gap-[clamp(0.875rem,1.6vw,1.375rem)] sm:pb-[clamp(3rem,6vw,5rem)]">
        {[
          { href: "/panduan", ikon: "putar", judul: "Baru pertama kali?", ket: "Lihat demo singkat cara memakai website ini." },
          { href: "/unduh", ikon: "ponsel", judul: "Pasang di HP", ket: "Unduh aplikasi Android, atau pasang di iPhone." },
        ].map((l) => (
          <Muncul key={l.href} className="flex">
            <Link href={l.href} className="group kilau pejal-hitam flex w-full items-center gap-3 rounded-kartu bg-utama p-3 text-kertas sm:gap-5 sm:p-5">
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
        <ul className="grid grid-cols-2 gap-2.5 min-[1120px]:grid-cols-4 sm:gap-[clamp(0.875rem,1.6vw,1.375rem)]">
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
                <Ikon nama="panah" ukuran={18} className={`mt-1 text-samar max-sm:hidden ${GESER}`} />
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
