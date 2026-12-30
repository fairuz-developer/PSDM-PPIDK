import type { ReactNode } from "react";
import { Girih } from "./Girih";

const JAUH = 1800;
const KETUPAT = `${JAUH},${-JAUH} 0,0 ${JAUH},${JAUH}`;
/** Sisi bawah ketupat, supaya terlihat tebal. */
const SISI = (tebal: number) => `${JAUH},${-JAUH} 0,0 0,${tebal} ${JAUH},${JAUH + tebal}`;

/**
 * Ketupat bergaris emas seperti di sampul booklet. Ujungnya menempel di tepi kiri wadah, lalu melebar
 * ke kanan sampai terpotong tepi bagian halamannya. Atur lewat `className`: `--ujung` tinggi ujungnya,
 * `--dalam` jarak ketupat dalam dari ketupat luar, `--pusat` titik tengah hiasan bintangnya dari kiri, dan `--girih` lebarnya.
 */
export function Sudut({
  id,
  isi = "var(--color-perunggu)",
  className,
  terus,
  children,
}: {
  id: string;
  /** Warna ketupat dalam. */
  isi?: string;
  className: string;
  /** Hiasannya terus berputar; lihat Girih.tsx. */
  terus?: boolean;
  children?: ReactNode;
}) {
  const emas = `url(#${id}-emas)`;
  return (
    <div className={`pointer-events-none ${className}`}>
      <Lapis kedalaman="lapis-4">
        <defs>
          <linearGradient id={`${id}-emas`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="420" y2="0" spreadMethod="reflect">
            <stop stopColor="var(--color-emas)" />
            <stop offset=".45" stopColor="var(--color-emas-muda)" />
            <stop offset="1" stopColor="var(--color-emas)" />
          </linearGradient>
          <linearGradient id={`${id}-gelap`} gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="300" y2="300">
            <stop stopColor="var(--color-utama)" />
            <stop offset="1" stopColor="var(--color-utama-tua)" />
          </linearGradient>
          <linearGradient id={`${id}-redup`} gradientUnits="userSpaceOnUse" x1="0" y1="-260" x2="480" y2="300">
            <stop stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".42" />
          </linearGradient>
        </defs>
        {/* Bayangan dari garis bertumpuk; lebih ringan di HP daripada filter blur. */}
        {[44, 38, 32, 26, 20, 14].map((tebal) => (
          <polyline key={tebal} points={KETUPAT} fill="none" stroke="#2a1c08" strokeOpacity=".05" strokeWidth={tebal} />
        ))}
        <polygon points={SISI(18)} fill="var(--sisi-emas)" />
        <polygon points={KETUPAT} fill={`url(#${id}-gelap)`} />
        <polyline points={KETUPAT} fill="none" stroke={emas} strokeWidth="5" />
      </Lapis>
      <Lapis className="[--tunda:140ms]" kedalaman="lapis-10" geser="translate-x-(--dalam)">
        <polygon points={SISI(14)} fill="#000" fillOpacity=".38" />
        <polygon points={KETUPAT} fill={isi} />
        <polygon points={KETUPAT} fill={`url(#${id}-redup)`} />
        <polyline points={KETUPAT} fill="none" stroke={emas} strokeWidth="3" />
      </Lapis>
      {/* Hiasannya dipotong mengikuti ketupat dalam, seperti ukiran di permukaannya. */}
      <div className="gerak-[pudar] lapis-10 absolute inset-0 [--lama:0.5s] [--tunda:500ms] [clip-path:polygon(var(--dalam)_var(--ujung),calc(var(--dalam)+1800px)_calc(var(--ujung)-1800px),calc(var(--dalam)+1800px)_calc(var(--ujung)+1800px))]">
        <Girih terus={terus} className="absolute top-(--ujung) left-(--pusat) size-(--girih) -translate-1/2 text-emas-muda opacity-35" />
      </div>
      {children && <div className="gerak-[timbul] lapis-20 absolute inset-0 [--tunda:420ms]">{children}</div>}
    </div>
  );
}

/** Satu ketupat yang membuka dari kanan. Wadahnya dilebihkan ke kiri dan atas untuk bayangan dan sudut yang keluar batas. */
function Lapis({ className = "", geser = "", kedalaman, children }: { className?: string; geser?: string; kedalaman: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className={`gerak-[buka] absolute -top-40 right-0 bottom-0 -left-12 overflow-hidden [--lama:0.5s] ${className}`}>
      <div className={`absolute top-40 right-0 bottom-0 left-12 ${kedalaman}`}>
        <svg className={`absolute top-(--ujung) left-0 size-px overflow-visible ${geser}`}>{children}</svg>
      </div>
    </div>
  );
}
