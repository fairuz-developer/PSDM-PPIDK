import type { ReactNode } from "react";
import { Girih } from "./Girih";
import { Ikon } from "./Ikon";
import { Ketikan } from "./Ketikan";
import { Sudut } from "./Sudut";

/** Judul besar dengan kata pertama di dalam blok gelap, seperti judul di booklet. Tiap isi `baris` ditulis di barisnya sendiri. `ketik` membuatnya terketik huruf demi huruf. */
export function JudulBlok({ baris, className, ketik = false }: { baris: string[]; className: string; ketik?: boolean }) {
  const [kata, ...sisa] = baris[0].split(" ");
  return (
    <h1 className={`judul text-utama [text-shadow:0_2px_0_rgb(255_255_255/0.4)] ${className}`}>
      <span className="block">
        <span className="judul-blok">
          <span>{kata}</span>
        </span>{" "}
        {ketik ? <Ketikan teks={sisa.join(" ")} mulai={kata.length + 1} /> : sisa.join(" ")}{" "}
      </span>
      {baris.slice(1).map((b, i) => (
        <span key={b} className="block">
          {ketik ? <Ketikan teks={b} mulai={baris.slice(0, i + 1).join("").length} /> : b}{" "}
        </span>
      ))}
    </h1>
  );
}

/** Bagian atas halaman Kalender, Struktur, dan Tentang. Yang `ringkas` lebih pendek, untuk Ruang Pengurus. `samping` ditaruh di kiri judul. */
export function Panggung({
  judul,
  ikon,
  ringkas = false,
  ketik = false,
  samping,
  children,
}: {
  judul: string | string[];
  ikon: string;
  ringkas?: boolean;
  ketik?: boolean;
  samping?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id="isi" data-arah className="bilah-bawah potong relative bg-linear-to-b from-latar to-latar/30">
      <Sudut id="panggung" className="absolute inset-y-0 right-0 w-[36%] [--dalam:52px] [--girih:25rem] [--pusat:calc(clamp(130px,52%,280px)+52px)] [--ujung:50%] max-md:hidden">
        <Ikon
          nama={ikon}
          ukuran={ringkas ? 76 : 104}
          tebal={1.3}
          gambar
          className="lambang absolute top-1/2 left-[clamp(130px,52%,280px)] -translate-y-1/2 text-emas-muda"
        />
      </Sudut>
      <Girih className="absolute! top-1/2 -right-24 size-64 -translate-y-1/2 text-utama opacity-12 md:hidden" />
      <div className={`relative ${samping ? "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 sm:gap-x-7" : "flex flex-col"} px-pinggir md:max-w-[66%] md:pr-0 ${ringkas ? "gap-2 pt-5 pb-8 sm:gap-3 sm:pt-7 sm:pb-9 md:pt-11 md:pb-12" : "gap-3 pt-6 pb-9 sm:gap-5 sm:pt-9 sm:pb-11 md:pt-[5.25rem] md:pb-16"}`}>
        {samping && <div className="sm:row-span-2 sm:self-start">{samping}</div>}
        <JudulBlok
          ketik={ketik}
          baris={typeof judul === "string" ? [judul] : judul}
          className={ringkas ? "max-sm:text-[1.625rem] sm:text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.14] break-words" : "max-sm:text-[1.875rem] sm:text-[clamp(2.375rem,4.8vw,3.875rem)] leading-[1.04]"}
        />
        <div className={`${samping ? "max-sm:col-span-2" : ""} gerak-[naik] max-w-[40em] [--tunda:200ms] font-medium text-pretty ${ringkas ? "max-sm:text-base sm:text-[1.0625rem]" : "text-base sm:text-lg"}`}>{children}</div>
      </div>
    </section>
  );
}
