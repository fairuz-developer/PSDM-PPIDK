import type { ReactNode } from "react";
import { Ikon } from "./Ikon";
import { Sudut } from "./Sudut";

/** Judul besar dengan kata pertama di dalam blok gelap, seperti judul di booklet. Tiap isi `baris` ditulis di barisnya sendiri. */
export function JudulBlok({ baris, className }: { baris: string[]; className: string }) {
  const [kata, ...sisa] = baris[0].split(" ");
  return (
    <h1 className={`judul text-utama [text-shadow:0_2px_0_rgb(255_255_255/0.4)] ${className}`}>
      <span className="block">
        <span className="judul-blok">
          <span>{kata}</span>
        </span>{" "}
        {sisa.join(" ")}{" "}
      </span>
      {baris.slice(1).map((b) => (
        <span key={b} className="block">
          {b}{" "}
        </span>
      ))}
    </h1>
  );
}

/** Bagian atas halaman Kalender, Struktur, dan Tentang. Yang `ringkas` lebih pendek, untuk Ruang Pengurus. */
export function Panggung({ judul, ikon, ringkas = false, children }: { judul: string | string[]; ikon: string; ringkas?: boolean; children: ReactNode }) {
  return (
    <section id="isi" data-arah className="bilah-bawah potong relative bg-linear-to-b from-latar to-latar/30">
      <Sudut id="panggung" className="absolute inset-y-0 right-0 w-[36%] [--dalam:52px] [--ujung:50%] max-md:hidden">
        <Ikon
          nama={ikon}
          ukuran={ringkas ? 76 : 104}
          tebal={1.3}
          className="lambang absolute top-1/2 left-[clamp(130px,52%,280px)] -translate-y-1/2 text-emas-muda"
        />
      </Sudut>
      <div className={`relative flex flex-col px-pinggir md:max-w-[66%] md:pr-0 ${ringkas ? "gap-2 pt-5 pb-8 sm:gap-3 sm:pt-7 sm:pb-9 md:pt-11 md:pb-12" : "gap-3 pt-6 pb-9 sm:gap-5 sm:pt-9 sm:pb-11 md:pt-[5.25rem] md:pb-16"}`}>
        <JudulBlok
          baris={typeof judul === "string" ? [judul] : judul}
          className={ringkas ? "max-sm:text-[1.625rem] sm:text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.14] break-words" : "max-sm:text-[1.875rem] sm:text-[clamp(2.375rem,4.8vw,3.875rem)] leading-[1.04]"}
        />
        <div className={`gerak-[naik] max-w-[40em] [--tunda:200ms] font-medium text-pretty ${ringkas ? "max-sm:text-base sm:text-[1.0625rem]" : "text-base sm:text-lg"}`}>{children}</div>
      </div>
    </section>
  );
}
