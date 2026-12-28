import type { CSSProperties } from "react";

/** Letak dari kiri (persen), besar (piksel), lama naik, dan mulai (detik). */
const BUTIR = [
  [3, 5, 19, -2], [9, 3, 24, -14], [16, 7, 17, -8], [23, 4, 22, -19], [31, 3, 26, -5], [38, 6, 18, -11], [45, 4, 23, -16], [52, 5, 20, -3],
  [58, 3, 25, -21], [64, 7, 18, -9], [71, 4, 22, -13], [77, 5, 19, -6], [84, 3, 24, -17], [90, 6, 21, -1], [96, 4, 23, -10],
];

/** Serbuk emas yang naik perlahan di belakang judul Beranda. Berhenti bersama tulisan sambutan, dan tidak ada kalau gerak dikurangi. */
export const Debu = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    {BUTIR.map(([kiri, besar, lama, mulai]) => (
      <span key={kiri} style={{ left: `${kiri}%`, width: besar, height: besar, "--lama": `${lama}s`, "--tunda": `${mulai}s` } as CSSProperties} className="debu absolute bottom-0 rotate-45 bg-emas" />
    ))}
  </div>
);
