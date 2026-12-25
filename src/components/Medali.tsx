import { Ikon } from "./Ikon";

/** Bidang cokelat dengan ketupat bergaris emas dan ikon di tengahnya. Warna ketupatnya ikut `--aksen`. */
export function Medali({ ikon }: { ikon: string }) {
  return (
    <div className="beralur relative grid h-[196px] place-items-center overflow-hidden bg-utama">
      <svg aria-hidden="true" viewBox="0 0 400 196" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full fill-none stroke-emas">
        <path d="M-10 108L108 -10M-10 130L130 -10M410 88L292 206M410 66L270 206" strokeWidth="2" />
      </svg>
      <div className="logam relative grid size-[118px] rotate-45 place-items-center p-[3px] shadow-[0_0_0_9px_var(--color-utama),0_0_0_10px_var(--color-emas),0_10px_30px_rgb(0_0_0/0.5)]">
        <div className="grid size-full place-items-center bg-aksen text-kertas">
          <Ikon nama={ikon} ukuran={60} tebal={1.5} className="-rotate-45" />
        </div>
      </div>
    </div>
  );
}
