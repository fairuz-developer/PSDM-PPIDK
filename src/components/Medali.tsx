import { Ikon } from "./Ikon";

/**
 * Kepala kartu berwarna `--aksen` dengan ikon di dalam ketupat.
 * Di dalam kartu ber-`group`, ketupatnya berputar seperempat saat disentuh kursor.
 */
export function Medali({ ikon }: { ikon: string }) {
  return (
    <div className="relative grid h-[172px] place-items-center overflow-hidden bg-linear-to-br from-aksen to-aksen-tua">
      <svg aria-hidden="true" viewBox="-200 -86 400 172" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full fill-none stroke-kertas">
        <path d="M0 -122L122 0L0 122L-122 0ZM0 -176L176 0L0 176L-176 0ZM0 -230L230 0L0 230L-230 0Z" strokeOpacity=".16" strokeWidth="1.5" />
      </svg>
      <div className="ketupat grid size-[92px] rotate-45 place-items-center rounded-[14px] bg-kertas text-aksen-tua shadow-[0_8px_22px_rgb(0_0_0/0.28)] transition-[rotate] duration-700 ease-(--halus) group-hover:rotate-[135deg]">
        <Ikon nama={ikon} ukuran={50} tebal={1.6} className="ketupat-isi -rotate-45 transition-[rotate] duration-700 ease-(--halus) group-hover:-rotate-[135deg]" />
      </div>
    </div>
  );
}
