import { situs } from "@/lib/konten";
import { belumDiisi } from "@/lib/tampilan";

export function Kaki() {
  const { email, instagram } = situs.kontak;
  const akun = instagram.replace(/^@/, "");
  return (
    <footer className="di-gelap flex flex-wrap justify-between gap-x-12 gap-y-6 rounded-panel bg-utama-tua px-[clamp(18px,3vw,44px)] py-9 text-white">
      <div className="flex max-w-[520px] flex-[1_1_340px] flex-col gap-2">
        <p className="font-judul text-[22px] leading-snug">{situs.nama}</p>
        <p className="text-base text-white/80">
          {situs.organisasiLengkap}, periode {situs.periode}.
        </p>
      </div>
      <div className="flex flex-col text-base text-white/80">
        <p className="font-semibold text-white">Kontak</p>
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
    </footer>
  );
}
