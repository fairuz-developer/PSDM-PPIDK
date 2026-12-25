import Link from "next/link";
import { Kepala } from "@/components/Kepala";

export default function TidakDitemukan() {
  return (
    <main className="rounded-panel bg-panel">
      <title>Halaman tidak ditemukan</title>
      <Kepala />
      <div id="isi" className="flex flex-col items-start gap-4 px-isi pt-10 pb-20">
        <h1 className="font-judul text-[clamp(34px,4.6vw,58px)] leading-tight">Halaman tidak ditemukan</h1>
        <p>Alamatnya mungkin salah ketik, atau halamannya sudah dipindah.</p>
        <Link href="/" className="flex min-h-[54px] items-center rounded-full bg-utama px-6 font-semibold text-white hover:bg-utama-tua">
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
