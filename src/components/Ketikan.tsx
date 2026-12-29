import type { CSSProperties } from "react";

/** Lama satu huruf, sama dengan yang di globals.css. */
const HURUF = 42;

/**
 * Tulisan yang terketik huruf demi huruf, mulai setelah `mulai` huruf. Pembaca layar membacanya utuh, dan tulisannya
 * langsung lengkap kalau pengunjung meminta gerak dikurangi. `kursor` menambahkan kursor yang berkedip di ujungnya.
 */
export function Ketikan({ teks, mulai = 0, kursor = false }: { teks: string; mulai?: number; kursor?: boolean }) {
  return (
    // Diketik ulang kalau tulisannya berganti, misalnya saat pagi menjadi siang.
    <span key={teks}>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true">
        {[...teks].map((h, i) => (
          <span key={i} style={{ "--ke": mulai + i } as CSSProperties} className="huruf">
            {h}
          </span>
        ))}
        {kursor && <span style={{ "--tunda": `${(mulai + teks.length) * HURUF}ms` } as CSSProperties} className="kursor" />}
      </span>
    </span>
  );
}
