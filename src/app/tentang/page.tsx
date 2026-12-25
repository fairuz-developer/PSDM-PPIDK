import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DaftarIsian, Isian } from "@/components/Isian";
import { JudulPanggung } from "@/components/JudulPanggung";
import { Panggung } from "@/components/Panggung";
import { cariBidang, tentang } from "@/lib/konten";
import { gayaBidang } from "@/lib/tampilan";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Visi dan misi PPIDK Timtengka, fokus Direktorat PSDM, dan program unggulan kabinet.",
};

export default function HalamanTentang() {
  return (
    <main className="flex flex-col gap-tepi">
      <Panggung jenis="tentang">
        <div className="jarak" aria-hidden="true" />
        <div className="flex flex-wrap items-end gap-3.5 p-[clamp(10px,1.6vw,20px)]">
          <JudulPanggung judul="Tentang kami" className="flex-[1_1_420px]">
            {tentang.pengantar}
          </JudulPanggung>
          <div className="kaca relative flex flex-[1_1_420px] flex-col gap-2.5 rounded-kartu px-7 pt-6 pb-7">
            <h2 className="font-judul text-[28px] leading-tight">Visi</h2>
            <Isian teks={tentang.visi} />
            <h2 className="mt-1.5 font-judul text-[28px] leading-tight">Misi</h2>
            <DaftarIsian isi={tentang.misi} render={(m) => <li key={m}>{m}</li>} />
          </div>
        </div>
      </Panggung>

      <section aria-labelledby="fokus" className="flex flex-col gap-6 rounded-panel bg-panel p-[clamp(20px,3vw,44px)]">
        <h2 id="fokus" className="font-judul text-4xl leading-tight">
          Fokus direktorat
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-10 gap-y-8">
          {tentang.fokus.map((f) => {
            const bidang = cariBidang(f.bidang)!;
            return (
              <div key={f.judul} style={gayaBidang(bidang)} className="flex flex-col gap-2">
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

      <section aria-labelledby="unggulan" className="di-gelap flex flex-col gap-6 rounded-panel bg-utama p-[clamp(14px,3vw,44px)]">
        <h2 id="unggulan" className="font-judul text-4xl leading-tight text-white max-sm:px-2 max-sm:pt-2">
          Program unggulan kabinet
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] gap-6">
          {tentang.programUnggulan.map((p) => (
            <article key={p.nama} className="flex flex-col overflow-hidden rounded-kartu bg-panel">
              {p.gambar && <Image src={p.gambar} alt="" width={600} height={250} className="h-auto w-full" />}
              <div className="flex flex-col gap-3 px-7 pt-6 pb-7">
                <h3 className="font-judul text-2xl leading-tight">{p.nama}</h3>
                <Isian teks={p.deskripsi} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
