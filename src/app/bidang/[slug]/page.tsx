import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foto } from "@/components/Foto";
import { JadwalBidang } from "@/components/JadwalBidang";
import { Kepala } from "@/components/Kepala";
import { anggotaBidang, cariBidang, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";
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
    <main style={gayaBidang(b)} className="flex flex-col gap-tepi">
      <section className="overflow-hidden rounded-panel bg-aksen text-white">
        <Kepala terang />
        <div className="di-gelap flex flex-wrap items-end justify-between gap-x-14 px-isi">
          <div id="isi" className="flex min-w-0 flex-[1_1_520px] flex-col gap-[18px] self-center pt-3 pb-10">
            <nav aria-label="Pilih bidang" className="mb-3 flex flex-wrap gap-2">
              {semuaBidang.map((x) => (
                <Link
                  key={x.slug}
                  href={`/bidang/${x.slug}`}
                  aria-current={x === b ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full border-2 border-white px-4 text-base leading-tight font-semibold ${x === b ? "bg-white text-aksen-tua" : "hover:bg-white/15"}`}
                >
                  {x.nama}
                </Link>
              ))}
            </nav>
            <h1 className="font-judul text-[clamp(34px,4.6vw,58px)] leading-[1.12] tracking-[-0.01em] text-balance">{b.nama}</h1>
            <p className="max-w-[34em] text-xl text-pretty">{b.deskripsi}</p>
          </div>
          {b.gambar && <Image src={b.gambar} alt="" width={180} height={360} preload className="h-[360px] w-[180px] pt-1" />}
        </div>
      </section>

      <div className="flex flex-wrap gap-x-16 gap-y-10 rounded-panel bg-panel p-[clamp(20px,3vw,44px)]">
        <section aria-labelledby="tupoksi" className="flex min-w-0 flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="tupoksi" className="font-judul text-3xl leading-tight">
            Tupoksi
          </h2>
          <ul>
            {b.tupoksi.map((t) => (
              <li key={t} className="flex items-start gap-3.5 border-b border-garis-muda py-3.5 text-lg font-medium">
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
          <h2 id="pengurus" className="font-judul text-3xl leading-tight">
            Pengurus bidang
          </h2>
          <Link href="/struktur" className="flex items-center gap-[18px] rounded-3xl bg-aksen-muda p-[18px] hover:brightness-97">
            <Foto orang={kabid} className="size-[76px] rounded-xl bg-aksen text-white" />
            <span className="min-w-0">
              <span className="block text-base font-semibold text-aksen-tua">{kabid.jabatan}</span>
              <span className="block font-judul text-xl leading-snug">{kabid.nama}</span>
              <span className="block text-redup">{kabid.asalPPI}</span>
            </span>
          </Link>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] gap-3">
            {anggota.map((o) => (
              <li key={o.id} className={`rounded-xl border p-3.5 text-base ${belumDiisi(o.nama) ? "border-dashed border-putus" : "border-garis bg-white"}`}>
                <p className="font-semibold">{o.nama}</p>
                {o.jabatan !== "Anggota" && <p className="text-samar">{o.jabatan}</p>}
                <p className="text-samar">{o.asalPPI}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <JadwalBidang proker={semuaProker.filter((p) => p.bidang.slug === b.slug)} hariIni={hariIniKairo()} />
    </main>
  );
}
