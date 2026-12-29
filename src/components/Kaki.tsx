import Image from "next/image";
import Link from "next/link";
import { situs } from "@/lib/konten";
import { LAYANAN } from "@/lib/layanan";
import { belumDiisi } from "@/lib/tampilan";

export function Kaki() {
  const { email, instagram } = situs.kontak;
  const akun = instagram.replace(/^@/, "");
  return (
    <footer className="di-gelap relative mt-auto overflow-hidden bg-utama-tua text-kertas">
      <svg aria-hidden="true" viewBox="0 0 230 200" preserveAspectRatio="xMinYMid slice" className="absolute inset-y-0 left-0 h-full w-[230px] stroke-emas max-md:hidden">
        <path d="M-10 -40H70L210 100L70 240H-10Z" className="fill-utama" strokeWidth="2.5" />
        <path d="M-10 -40H34L174 100L34 240H-10Z" className="fill-perunggu" strokeWidth="2.5" />
      </svg>
      <div className="logam absolute inset-x-0 top-0 h-[3px]" aria-hidden="true" />
      <div className="relative flex flex-wrap items-center justify-between gap-x-12 gap-y-7 px-pinggir py-11 md:pl-[max(250px,var(--spacing-pinggir))]">
        <Image
          src={situs.logo}
          alt=""
          width={104}
          height={104}
          className="size-[104px] object-contain md:absolute md:top-1/2 md:left-[34px] md:-translate-y-1/2"
        />
        <div className="flex max-w-[560px] flex-[1_1_340px] flex-col gap-2">
          <p className="judul text-[22px] leading-snug">{situs.nama}</p>
          <p className="text-base text-kertas/80">
            {situs.organisasiLengkap}, periode {situs.periode}.
          </p>
        </div>
        <nav aria-label="Layanan" className="flex flex-col text-base text-kertas/80">
          <p className="font-semibold text-kertas">Untuk pelajar</p>
          <ul className="grid grid-cols-2 gap-x-6">
            {LAYANAN.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center underline underline-offset-4">
                  {l.nama}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col text-base text-kertas/80">
          <p className="font-semibold text-kertas">Kontak</p>
          {belumDiisi(email) ? (
            <p className="mt-2">{email}</p>
          ) : (
            <a href={`mailto:${email}`} className="flex min-h-11 items-center underline underline-offset-4">
              {email}
            </a>
          )}
          {belumDiisi(instagram) ? (
            <p className="mt-2">{instagram}</p>
          ) : (
            <a href={`https://www.instagram.com/${akun}/`} className="flex min-h-11 items-center underline underline-offset-4">
              Instagram @{akun}
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
