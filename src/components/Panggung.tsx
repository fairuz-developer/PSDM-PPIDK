import type { ReactNode } from "react";
import { Ikon } from "./Ikon";
import { Sudut } from "./Sudut";

/** Judul dengan blok gelap di awal kata, seperti judul di booklet. Tiap isi `baris` ditulis di barisnya sendiri. */
export function JudulBlok({ baris, className }: { baris: string[]; className: string }) {
  return (
    <h1 className={`judul judul-blok ${className}`}>
      <span>
        {baris.map((b) => (
          <span key={b} className="block">
            {b}{" "}
          </span>
        ))}
      </span>
    </h1>
  );
}

/** Bagian atas halaman Kalender, Struktur, dan Tentang. */
export function Panggung({ judul, ikon, children }: { judul: string; ikon: string; children: ReactNode }) {
  return (
    <section id="isi" className="bilah-bawah relative overflow-hidden">
      <Sudut id="panggung" className="absolute inset-y-0 right-0 w-[36%] [--dalam:52px] [--ujung:50%] max-md:hidden">
        <Ikon nama={ikon} ukuran={104} tebal={1.3} className="absolute top-1/2 left-[clamp(130px,52%,280px)] -translate-y-1/2 text-emas-muda" />
      </Sudut>
      <div className="relative flex flex-col gap-5 px-pinggir pt-9 pb-11 md:max-w-[66%] md:pr-0 md:pt-[84px] md:pb-16">
        <JudulBlok baris={[judul]} className="text-[clamp(38px,4.8vw,62px)] leading-[1.04]" />
        <p className="gerak-[naik] max-w-[40em] [--tunda:200ms] text-[17.5px] font-medium text-pretty">{children}</p>
      </div>
    </section>
  );
}
