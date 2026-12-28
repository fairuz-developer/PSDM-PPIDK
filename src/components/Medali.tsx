import { Ikon } from "./Ikon";

/**
 * Kepala kartu berwarna `--aksen` dengan ikon di atas ketupat tebal. Sudut atasnya mengikuti kartu pembungkusnya.
 * Di dalam kartu ber-`group`, ketupatnya terangkat saat disentuh kursor.
 */
export function Medali({ ikon }: { ikon: string }) {
  return (
    <div className="pointer-events-none relative grid h-[172px] place-items-center rounded-t-[inherit] bg-linear-to-br from-aksen to-aksen-tua transform-3d">
      <svg aria-hidden="true" viewBox="-200 -86 400 172" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full rounded-t-[inherit] fill-none stroke-kertas">
        <path d="M0 -122L122 0L0 122L-122 0ZM0 -176L176 0L0 176L-176 0ZM0 -230L230 0L0 230L-230 0Z" strokeOpacity=".16" strokeWidth="1.5" />
      </svg>
      <div className="ketupat ketupat-pejal grid size-[92px] rotate-45 place-items-center rounded-[14px] bg-kertas text-aksen-tua transition-[translate] duration-500 ease-(--halus) group-hover:[translate:0_-8px_44px]">
        <Ikon nama={ikon} ukuran={50} tebal={1.6} className="ketupat-isi -rotate-45" />
      </div>
    </div>
  );
}
