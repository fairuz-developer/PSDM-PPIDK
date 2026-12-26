import type { Metadata } from "next";
import Link from "next/link";
import { GaleriFoto } from "@/components/GaleriFoto";
import { Isian } from "@/components/Isian";
import { Muncul } from "@/components/Muncul";
import { Panggung } from "@/components/Panggung";
import { semuaDokumentasi } from "@/lib/konten";
import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisTanggal } from "@/lib/tanggal";

export const metadata: Metadata = {
  title: "Dokumentasi",
  description: "Ringkasan, foto, dan materi dari proker Direktorat PSDM yang sudah berjalan.",
};

export default function HalamanDokumentasi() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Dokumentasi" ikon="kamera">
        Ringkasan, foto, dan materi dari proker yang sudah berjalan. Yang terbaru ada di atas.
      </Panggung>

      {semuaDokumentasi.map(({ proker: p, ...d }) => (
        <Muncul
          sebagai="article"
          key={d.jangkar}
          id={d.jangkar}
          aria-labelledby={`judul-${d.jangkar}`}
          style={gayaBidang(p.bidang)}
          className="panel flex scroll-mt-6 flex-wrap gap-x-12 gap-y-7 border-t-4 border-t-aksen p-[clamp(20px,3vw,44px)]"
        >
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
            <div>
              <Link href={`/bidang/${p.bidang.slug}`} className="inline-flex min-h-11 items-center font-semibold text-aksen-tua underline underline-offset-4">
                {p.bidang.nama}
              </Link>
              <h2 id={`judul-${d.jangkar}`} className="judul text-3xl leading-tight">
                {p.nama}
              </h2>
              <p className="mt-1.5 text-redup">
                {p.sesi?.find((s) => s.tanggal === d.tanggal)?.judul && `${p.sesi.find((s) => s.tanggal === d.tanggal)!.judul}, `}
                {tulisTanggal(d.tanggal, true)}
                {p.contoh && " (contoh)"}
              </p>
            </div>
            <Isian teks={d.ringkasan} className="max-w-[42em] text-pretty whitespace-pre-line" />
            {!!d.materi?.length && (
              <div>
                <h3 className="font-bold">Materi</h3>
                <ul className="mt-2 flex flex-wrap gap-2.5">
                  {d.materi.map((m) => (
                    <li key={m.nama}>
                      {belumDiisi(m.tautan) ? (
                        <span className="flex min-h-11 items-center rounded-tombol border-[1.5px] border-dashed border-putus px-4 text-base">
                          {m.nama} {m.tautan}
                        </span>
                      ) : (
                        <a
                          href={m.tautan}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center rounded-tombol border-[1.5px] border-aksen px-4 text-base font-semibold hover:bg-aksen-muda"
                        >
                          {m.nama}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {!!d.foto?.length && (
            <div className="min-w-0 flex-[1.6_1_440px] max-sm:flex-[1_1_100%]">
              <GaleriFoto foto={d.foto} judul={p.nama} gaya={gayaBidang(p.bidang)} />
            </div>
          )}
        </Muncul>
      ))}

      {!semuaDokumentasi.length && (
        <p className="panel p-[clamp(20px,3vw,44px)] text-lg">Belum ada dokumentasi. Isinya muncul di sini setelah proker pertama selesai.</p>
      )}
    </main>
  );
}
