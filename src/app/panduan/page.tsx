import panduan from "@content/panduan.json";
import type { Metadata } from "next";
import Link from "next/link";
import { Ikon } from "@/components/Ikon";
import { Muncul } from "@/components/Muncul";
import { ADEGAN } from "@/components/panduan/adegan";
import { Demo } from "@/components/panduan/Demo";
import { Panduan } from "@/components/panduan/Panduan";
import { UlangiTur } from "@/components/panduan/UlangiTur";
import { Panggung } from "@/components/Panggung";

export const metadata: Metadata = {
  title: "Panduan",
  description: "Cara memakai website Direktorat PSDM dengan demo bergerak: kalender, filter bidang, halaman bidang, struktur, peta sebaran, dan semua yang dikerjakan pengurus.",
};

export default function HalamanPanduan() {
  return (
    <main className="flex flex-col gap-3.5 pb-7 sm:gap-6 sm:pb-10">
      <Panggung judul="Panduan website" ikon="buku">
        <p>Demo singkat untuk setiap fitur. Mau ditunjukkan langsung di halamannya? Jalankan turnya lagi.</p>
        <div className="mt-4 flex">
          <UlangiTur />
        </div>
      </Panggung>

      <section aria-labelledby="fitur" className="gerak-[naik] panel flex flex-col gap-4 p-3.5 [--tunda:200ms] sm:gap-6 sm:p-[clamp(1.25rem,2.4vw,2.25rem)]">
        <h2 id="fitur" className="judul text-2xl leading-tight sm:text-[2rem]">
          Untuk semua pengunjung
        </h2>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3.5 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {panduan.fitur.map((f) => (
            <Muncul sebagai="li" key={f.id} className="flex">
              <article className="angkat flex w-full min-w-0 flex-col gap-3 rounded-kartu border border-garis bg-kertas p-3 sm:p-4">
                <Demo id={f.id} nama={f.nama} />
                <h3 className="judul text-xl leading-tight">{f.nama}</h3>
                <p className="text-base text-pretty">{f.penjelasan}</p>
                <Link href={ADEGAN[f.id].href} aria-label={`Coba ${f.nama}`} className="mt-auto flex min-h-11 items-center gap-2 self-start font-semibold underline underline-offset-4 hover:decoration-2">
                  Coba sekarang
                  <Ikon nama="panah" ukuran={18} />
                </Link>
              </article>
            </Muncul>
          ))}
        </ul>
      </section>

      <Panduan />
    </main>
  );
}
