import type { Metadata } from "next";
import Link from "next/link";
import { Girih } from "@/components/Girih";
import { Ikon } from "@/components/Ikon";
import { Isian } from "@/components/Isian";
import { Medali } from "@/components/Medali";
import { Muncul } from "@/components/Muncul";
import { Panggung } from "@/components/Panggung";
import { strukturServer, tentang } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Deskripsi Direktorat PSDM, profil PPIDK Timtengka beserta visi dan misinya, dan program unggulan kabinet.",
};

export const revalidate = 3600;

export default async function HalamanTentang() {
  const { bidang } = await strukturServer();
  return (
    <main style={gayaBidang({ warna: "var(--sorotan)" })} className="flex flex-col gap-6 pb-10">
      <Panggung judul="Tentang kami" ikon="orang">
        {tentang.pengantar}
      </Panggung>

      <section aria-labelledby="fokus" className="gerak-[naik] panel flex flex-col gap-6 p-[clamp(1.25rem,3vw,2.75rem)] [--tunda:260ms]">
        <div className="flex flex-wrap gap-x-14 gap-y-4">
          <h2 id="fokus" className="judul flex-[1_1_260px] text-4xl leading-tight">
            Fokus direktorat
          </h2>
          <div className="flex flex-[2_1_520px] flex-col gap-4 text-pretty">
            <p>{tentang.fokus}</p>
            <p>Dalam menjalankan tugas dan fungsinya, direktorat ini membawahi bidang-bidang sebagai berikut:</p>
          </div>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {bidang.map(({ bidang: b, kabid }) => {
            return (
              <li key={b.slug} style={gayaBidang(b)} className="flex">
                <Link
                  href={`/bidang/${b.slug}`}
                  className="group flex w-full flex-col gap-1 rounded-kartu bg-aksen-muda px-5 pt-4 pb-5 hover:-translate-y-1"
                >
                  <Ikon nama={b.ikon ?? "bintang"} ukuran={34} tebal={1.6} gambar className="mb-2 text-aksen-tua" />
                  <span className="judul text-[1.3125rem] leading-snug text-aksen-tua group-hover:underline group-hover:underline-offset-4">
                    Bidang {b.nama}
                  </span>
                  <span className="mt-auto pt-1 font-semibold">{kabid.nama}</span>
                  <span className="text-base text-redup">{kabid.asalPPI}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <Muncul className="panel flex flex-col gap-10 p-[clamp(1.25rem,3vw,2.75rem)]">
        <section aria-labelledby="profil" className="flex flex-wrap gap-x-14 gap-y-4">
          <h2 id="profil" className="judul flex-[1_1_260px] text-4xl leading-tight">
            Profil PPIDK Timtengka
          </h2>
          <div className="flex flex-[2_1_520px] flex-col gap-4 text-pretty">
            {tentang.profil.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      </Muncul>

      <Muncul sebagai="section" aria-labelledby="visi" className="di-gelap panel relative overflow-hidden border-emas bg-utama p-[clamp(1.5rem,4.4vw,4rem)] text-kertas [--sisi:var(--sisi-emas)]">
        <Girih className="absolute! top-1/2 -right-32 size-[27rem] -translate-y-1/2 text-emas opacity-30 sm:-right-20 sm:size-[34rem]" />
        <div className="relative max-w-[56rem]">
          <h2 id="visi" className="judul text-4xl leading-tight text-emas-muda">
            Visi
          </h2>
          <Isian teks={tentang.visi} className="mt-4 text-[clamp(1.25rem,2.2vw,1.8125rem)] leading-[1.5] font-semibold text-pretty" />
        </div>
      </Muncul>

      <section aria-labelledby="misi" className="panel flex flex-col gap-6 p-[clamp(1.25rem,3vw,2.75rem)]">
        <h2 id="misi" className="judul text-4xl leading-tight">
          Misi
        </h2>
        <ol className="grid gap-x-14 sm:grid-cols-2">
          {tentang.misi.map((m, i) => (
            <Muncul sebagai="li" key={m} className="flex items-start gap-5 border-t border-garis py-5 sm:gap-6 sm:py-6">
              <span className="judul w-8 flex-none text-[2.5rem] leading-none text-aksen-tua">{i + 1}</span>
              <Isian teks={m} className="min-w-0 flex-1 text-pretty" />
            </Muncul>
          ))}
        </ol>
      </section>

      <Muncul sebagai="section" aria-labelledby="unggulan" className="di-gelap panel flex flex-col gap-6 border-emas bg-utama p-[clamp(1rem,3vw,2.75rem)] [--sisi:var(--sisi-emas)]">
        <h2 id="unggulan" className="judul text-4xl leading-tight text-kertas max-sm:px-2 max-sm:pt-2">
          Program unggulan kabinet
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] gap-6">
          {tentang.programUnggulan.map((p) => (
            <Muncul
              sebagai="article"
              key={p.nama}
              style={gayaBidang({ warna: "var(--color-perunggu)" })}
              className="pejal-garis flex flex-col rounded-kartu bg-panel text-tinta [--tebal:7px]"
            >
              <Medali ikon={p.ikon ?? "bintang"} />
              <div className="flex flex-col gap-4 px-[clamp(1.25rem,2.4vw,1.75rem)] pt-6 pb-7">
                <h3 className="judul text-2xl leading-tight">{p.nama}</h3>
                <Isian teks={p.deskripsi} className="text-pretty" />
                {p.fokus && (
                  <div>
                    <h4 className="font-bold">Fokus</h4>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {p.fokus.map((f) => (
                        <li key={f} className="rounded-tombol border border-garis bg-kertas px-3 py-1.5 text-base leading-snug font-medium">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Muncul>
          ))}
        </div>
      </Muncul>
    </main>
  );
}
