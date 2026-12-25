import type { ReactNode } from "react";

const JAUH = 1800;
const KETUPAT = `${JAUH},${-JAUH} 0,0 ${JAUH},${JAUH}`;

/**
 * Ketupat bergaris emas seperti di sampul booklet. Ujungnya menempel di tepi kiri wadah, lalu melebar
 * ke kanan sampai terpotong tepi bagian halamannya. Atur lewat `className`: `--ujung` tinggi ujungnya,
 * `--dalam` jarak ketupat dalam dari ketupat luar.
 */
export function Sudut({
  id,
  isi = "var(--color-perunggu)",
  className,
  children,
}: {
  id: string;
  /** Warna ketupat dalam. */
  isi?: string;
  className: string;
  children?: ReactNode;
}) {
  const emas = `url(#${id}-emas)`;
  return (
    <div className={`pointer-events-none ${className}`}>
      <svg aria-hidden="true" className="absolute top-(--ujung) left-0 size-px overflow-visible">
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
        <polygon points={KETUPAT} fill={`url(#${id}-gelap)`} />
        <polyline points={KETUPAT} fill="none" stroke={emas} strokeWidth="5" />
        <g className="translate-x-(--dalam)">
          <polygon points={KETUPAT} fill={isi} />
          <polygon points={KETUPAT} fill={`url(#${id}-redup)`} />
          <polyline points={KETUPAT} fill="none" stroke={emas} strokeWidth="3" />
        </g>
      </svg>
      {children}
    </div>
  );
}
