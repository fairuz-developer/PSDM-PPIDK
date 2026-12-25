import type { Metadata } from "next";
import Link from "next/link";
import { DaftarIsian, Isian } from "@/components/Isian";
import { Medali } from "@/components/Medali";
import { Panggung } from "@/components/Panggung";
import { cariBidang, tentang } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Visi dan misi PPIDK Timtengka, fokus Direktorat PSDM, dan program unggulan kabinet.",
};

export default function HalamanTentang() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Tentang kami" ikon="orang">
        {tentang.pengantar}
      </Panggung>

      <div className="panel flex flex-wrap gap-x-14 gap-y-8 p-[clamp(20px,3vw,44px)]">
        <section aria-labelledby="visi" className="flex flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="visi" className="judul text-4xl leading-tight">
            Visi
          </h2>
          <Isian teks={tentang.visi} />
        </section>
        <section aria-labelledby="misi" className="flex flex-[1_1_380px] flex-col gap-3.5">
          <h2 id="misi" className="judul text-4xl leading-tight">
            Misi
          </h2>
          <DaftarIsian isi={tentang.misi} render={(m) => <li key={m}>{m}</li>} />
        </section>
      </div>

      <section aria-labelledby="fokus" className="panel flex flex-col gap-6 p-[clamp(20px,3vw,44px)]">
        <h2 id="fokus" className="judul text-4xl leading-tight">
          Fokus direktorat
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-10 gap-y-8">
          {tentang.fokus.map((f) => {
            const bidang = cariBidang(f.bidang)!;
            return (
              <div key={f.judul} style={gayaBidang(bidang)} className="flex flex-col gap-2 border-t-4 border-aksen pt-4">
                <h3 className="text-[21px] leading-snug font-bold text-aksen-tua">{f.judul}</h3>
                <p>{f.isi}</p>
                <Link
                  href={`/bidang/${bidang.slug}`}
                  className="flex min-h-11 items-center self-start font-semibold text-aksen-tua underline underline-offset-[5px]"
                >
                  Bidang {bidang.nama}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="unggulan" className="di-gelap panel flex flex-col gap-6 border-emas bg-utama p-[clamp(14px,3vw,44px)]">
        <h2 id="unggulan" className="judul text-4xl leading-tight text-kertas max-sm:px-2 max-sm:pt-2">
          Program unggulan kabinet
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] gap-6">
          {tentang.programUnggulan.map((p) => (
            <article key={p.nama} style={gayaBidang({ warna: "var(--color-perunggu)" })} className="flex flex-col overflow-hidden rounded-kartu border border-emas bg-panel text-tinta">
              <Medali ikon={p.ikon ?? "bintang"} />
              <div className="flex flex-col gap-3 px-7 pt-6 pb-7">
                <h3 className="judul text-2xl leading-tight">{p.nama}</h3>
                <Isian teks={p.deskripsi} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
