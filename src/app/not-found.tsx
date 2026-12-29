import Link from "next/link";
import { JudulBlok } from "@/components/Panggung";

export default function TidakDitemukan() {
  return (
    <main>
      <title>Halaman tidak ditemukan</title>
      <div id="isi" className="flex flex-col items-start gap-5 px-pinggir pt-9 pb-20 md:pt-[5.25rem]">
        <JudulBlok baris={["Halaman tidak", "ditemukan"]} className="text-[clamp(2.125rem,4.6vw,3.625rem)] leading-[1.06]" />
        <p className="gerak-[naik] [--tunda:200ms]">Alamatnya mungkin salah ketik, atau halamannya sudah dipindah.</p>
        <Link href="/" className="flex min-h-[3.375rem] items-center pejal-hitam rounded-tombol bg-utama px-6 font-semibold text-kertas">
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
