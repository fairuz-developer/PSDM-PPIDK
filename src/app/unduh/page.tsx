import { statSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Ikon } from "@/components/Ikon";
import { Muncul } from "@/components/Muncul";
import { Panggung } from "@/components/Panggung";
import { tulisUkuran } from "@/lib/berkas";

export const metadata: Metadata = { title: "Unduh aplikasi", description: "Unduh aplikasi Android PSDM Timtengka, atau pasang website ini di layar utama iPhone." };

const APK = "psdm-timtengka.apk";
const ukuran = tulisUkuran(statSync(join(process.cwd(), "public", APK)).size);

const CARA = [
  {
    judul: "Android, lewat APK",
    ikon: "ponsel",
    langkah: [
      "Tekan tombol Unduh APK di atas.",
      "Buka berkasnya dari notifikasi atau folder Download.",
      "Kalau HP bertanya soal sumber yang tidak dikenal, izinkan browsermu memasang aplikasi.",
      "Tekan Pasang, lalu Buka.",
    ],
    catatan: "HP bisa memberi peringatan karena aplikasinya tidak diunduh dari Play Store.",
  },
  {
    judul: "Android, tanpa APK",
    ikon: "unduh",
    langkah: ["Buka website ini di Chrome.", "Tekan titik tiga di pojok kanan atas.", "Pilih Tambahkan ke layar utama, lalu Instal."],
    catatan: "Pakai cara ini kalau HP-mu menolak memasang APK. Isinya sama.",
  },
  {
    judul: "iPhone",
    ikon: "ponsel",
    langkah: ["Buka website ini di Safari.", "Tekan tombol Bagikan.", "Pilih Tambah ke Layar Utama, lalu Tambah."],
    catatan: "APK hanya untuk Android, jadi iPhone memakai cara ini.",
  },
];

export default function HalamanUnduh() {
  return (
    <main className="flex flex-col gap-3.5 pb-7 sm:gap-6 sm:pb-10">
      <Panggung judul="Unduh aplikasi" ikon="ponsel">
        Pasang di HP supaya tidak perlu mengetik alamat website lagi. Isinya selalu sama dengan website.
      </Panggung>

      <section aria-label="Aplikasi Android" className="gerak-[naik] panel flex flex-wrap items-center gap-4 p-4 [--tunda:260ms] sm:gap-6 sm:p-[clamp(1.25rem,2.4vw,2.25rem)]">
        <Image src="/ikon-192.png" alt="" width={96} height={96} className="size-16 flex-none rounded-2xl border-2 border-emas sm:size-24" />
        <div className="min-w-0 flex-[1_1_180px]">
          <h2 className="judul text-2xl leading-tight sm:text-[2rem]">PSDM Timtengka</h2>
          <p className="mt-1 text-base text-redup">Untuk Android 7 ke atas, {ukuran}, versi 1.0</p>
        </div>
        <a href={`/${APK}`} download className="flex min-h-12 items-center justify-center gap-2.5 pejal-hitam rounded-tombol bg-utama px-5 font-semibold text-kertas disabled:opacity-70 max-sm:w-full">
          <Ikon nama="unduh" />
          Unduh APK
        </a>
      </section>

      <div className="mx-auto grid w-[min(100%-2*var(--spacing-tepi),1440px)] gap-3.5 sm:gap-6 md:grid-cols-3">
        {CARA.map((c, i) => (
          <Muncul key={c.judul} style={{ "--tunda": `${i * 70}ms` } as React.CSSProperties} className="flex">
            <section aria-labelledby={`cara-${i}`} className="panel flex w-full flex-col gap-3 p-4 sm:p-6">
              <h2 id={`cara-${i}`} className="judul flex items-center gap-2.5 text-xl leading-snug">
                <Ikon nama={c.ikon} ukuran={24} />
                {c.judul}
              </h2>
              <ol className="flex flex-col gap-2.5">
                {c.langkah.map((l, n) => (
                  <li key={l} className="flex gap-3 text-base leading-snug">
                    <span aria-hidden="true" className="grid size-6 flex-none place-items-center rounded-full bg-utama text-sm font-bold text-kertas">
                      {n + 1}
                    </span>
                    <span className="min-w-0 flex-1 pt-px">{l}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-auto border-t border-garis pt-3 text-base text-redup">{c.catatan}</p>
            </section>
          </Muncul>
        ))}
      </div>

      <p className="px-pinggir text-base">
        Sudah terpasang?{" "}
        <Link href="/panduan" className="font-semibold underline underline-offset-4 hover:decoration-2">
          Lihat cara memakainya
        </Link>
      </p>
    </main>
  );
}
