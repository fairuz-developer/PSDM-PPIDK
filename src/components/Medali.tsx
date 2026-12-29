import { Ikon } from "./Ikon";

/**
 * Kepala kartu berwarna `--aksen` dengan ikon di atas ketupat tebal. Sudut atasnya mengikuti kartu pembungkusnya.
 * Di dalam kartu ber-`group`, ketupatnya terangkat saat disentuh kursor.
 */
export function Medali({ ikon }: { ikon: string }) {
  return (
    <div className="pointer-events-none relative grid place-items-center max-sm:w-[4.75rem] max-sm:flex-none max-sm:rounded-l-[inherit] sm:h-[10.75rem] sm:rounded-t-[inherit] bg-linear-to-br from-aksen to-aksen-tua">
      <svg aria-hidden="true" viewBox="-200 -86 400 172" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full rounded-t-[inherit] fill-none max-sm:hidden stroke-kertas">
        <path d="M0 -122L122 0L0 122L-122 0ZM0 -176L176 0L0 176L-176 0ZM0 -230L230 0L0 230L-230 0Z" strokeOpacity=".16" strokeWidth="1.5" />
      </svg>
      <div className="ketupat ketupat-pejal grid size-11 rotate-45 place-items-center rounded-[10px] max-sm:min-h-0! max-sm:min-w-0! sm:size-[5.75rem] sm:rounded-[14px] bg-kertas text-aksen-tua transition-[translate] duration-500 ease-(--halus) group-hover:[translate:0_-10px]">
        <Ikon nama={ikon} ukuran={50} tebal={1.6} className="ketupat-isi size-6 -rotate-45 sm:size-[50px]" />
      </div>
    </div>
  );
}
