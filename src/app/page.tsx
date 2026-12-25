import Image from "next/image";
import Link from "next/link";
import { Ikon } from "@/components/Ikon";
import { KegiatanTerdekat } from "@/components/KegiatanTerdekat";
import { Panggung } from "@/components/Panggung";
import { susunAcara } from "@/lib/kalender";
import { kepalaBidang, semuaBidang, semuaProker, situs } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

// Halaman dibuat ulang paling lama sejam sekali, supaya kegiatan terdekat ikut tanggal hari ini.
export const revalidate = 3600;

function NamaDirektorat() {
  const { nama, namaDisorot } = situs;
  if (!namaDisorot) return nama;
  const [depan, belakang] = nama.split(namaDisorot);
  return (
    <>
      {depan}
      <span className="text-sorotan">{namaDisorot}</span>
      {belakang}
    </>
  );
}

export default function Beranda() {
  return (
    <main>
      <Panggung jenis="beranda">
        <div className="relative flex gap-9 px-[clamp(12px,2vw,26px)] pt-[clamp(12px,2vw,26px)]">
          <nav aria-label="Pintasan bidang" className="kaca flex flex-none flex-col gap-1 self-start rounded-full p-2 max-[1000px]:hidden">
            {semuaBidang.map((b) => (
              <Link
                key={b.slug}
                href={`/bidang/${b.slug}`}
                aria-label={`Bidang ${b.nama}`}
                title={b.nama}
                style={gayaBidang(b)}
                className="grid size-[52px] place-items-center rounded-full bg-aksen text-white hover:bg-aksen-tua"
              >
                <Ikon nama={b.ikon ?? "bintang"} ukuran={24} tebal={1.7} />
              </Link>
            ))}
          </nav>
          <div id="isi" className="flex min-w-0 flex-[0_1_780px] flex-col items-start gap-[18px] pt-2">
            <h1 className="font-judul text-[clamp(33px,4.5vw,58px)] leading-[1.12] tracking-[-0.015em] text-balance">
              <NamaDirektorat />
            </h1>
            <p className="max-w-[27em] text-[19px] text-pretty">{situs.tagline}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              <Link
                href="/kalender"
                className="flex min-h-[54px] items-center gap-3.5 rounded-full bg-utama px-6 font-semibold text-white hover:bg-utama-tua"
              >
                Buka kalender PSDM
                <Ikon nama="panah" />
              </Link>
              <Link href="/struktur" className="kaca flex min-h-[54px] items-center gap-3 rounded-full pr-[22px] pl-1 font-semibold hover:bg-white">
                <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-tinta">
                  <Ikon nama="bagan" ukuran={22} tebal={1.7} />
                </span>
                Kenali pengurusnya
              </Link>
            </div>
          </div>
        </div>
        <div className="jarak" aria-hidden="true" />
        <div className="relative flex flex-wrap items-stretch gap-3.5 p-[clamp(10px,1.6vw,20px)]">
          <KegiatanTerdekat acara={susunAcara(semuaProker)} hariIni={hariIniKairo()} />
          <Link
            href="/kalender"
            className="flex min-h-[150px] flex-[1_1_240px] flex-col justify-between gap-3.5 rounded-kartu bg-utama pt-5 pr-5 pb-[22px] pl-6 text-white hover:bg-utama-tua"
          >
            <span className="grid size-12 place-items-center self-end rounded-full bg-white text-utama">
              <Ikon nama="serong" />
            </span>
            <span className="font-judul text-2xl leading-tight">Semua jadwal bidang dalam satu kalender</span>
          </Link>
        </div>
      </Panggung>

      <section aria-labelledby="bidang" className="flex flex-col gap-5 pt-[clamp(24px,3.4vw,44px)] pb-[clamp(8px,1vw,12px)]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-[clamp(6px,1.6vw,24px)]">
          <h2 id="bidang" className="font-judul text-[clamp(32px,3.6vw,46px)] leading-tight">
            {semuaBidang.length === 3 ? "Tiga bidang" : "Bidang kami"}
          </h2>
          <Link
            href="/tentang"
            className="flex min-h-12 items-center rounded-full border-[1.5px] border-utama px-[22px] font-semibold hover:bg-white/50"
          >
            Tentang direktorat
          </Link>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-tepi">
          {semuaBidang.map((b) => {
            const kabid = kepalaBidang(b.slug);
            return (
              <li key={b.slug} style={gayaBidang(b)} className="flex">
                <Link
                  href={`/bidang/${b.slug}`}
                  className="group relative flex w-full flex-col items-center overflow-hidden rounded-panel bg-aksen-muda px-3 pt-[30px] pb-3"
                >
                  <span className="absolute top-[18px] right-[18px] grid size-12 place-items-center rounded-full bg-aksen text-white group-hover:bg-aksen-tua">
                    <Ikon nama="serong" />
                  </span>
                  {b.gambar && <Image src={b.gambar} alt="" width={178} height={356} className="h-[356px] w-[178px]" />}
                  <div className="relative -mt-[26px] flex flex-1 flex-col gap-2 self-stretch rounded-[22px] bg-panel px-[22px] pt-5 pb-[22px]">
                    <h3 className="font-judul text-[27px] leading-[1.15] text-aksen-tua">{b.nama}</h3>
                    <p className="text-base text-redup">{b.deskripsi}</p>
                    <div className="mt-auto border-t border-garis-muda pt-2.5 text-base">
                      <p className="text-redup">{kabid.jabatan}</p>
                      <p className="font-bold">
                        {kabid.nama}, {kabid.asalPPI}
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
