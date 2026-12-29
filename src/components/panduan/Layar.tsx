import type { CSSProperties, ReactNode } from "react";
import { Ikon } from "../Ikon";

/* Potongan layar tiruan untuk tutorial. Hanya gambar: semuanya di dalam wadah `aria-hidden` dan tidak bisa dipilih. */

/** `data-tuju` menandai tempat jari akan mengetuk. */
type Tuju = { tuju?: string };

export const Atas = ({ judul, buka }: { judul: string; buka?: boolean }) => (
  <div className="flex flex-none items-center justify-between border-b-2 border-emas bg-utama px-3 py-2 text-kertas">
    <span className="judul text-[13px]">{judul}</span>
    <span data-tuju="menu" className={`flex items-center gap-1 rounded-md border border-emas px-1.5 py-0.5 text-[11px] font-semibold ${buka ? "bg-kertas/20" : ""}`}>
      <Ikon nama={buka ? "tutup" : "menu"} ukuran={11} />
      Menu
    </span>
  </div>
);

export const Isi = ({ children }: { children: ReactNode }) => <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-3">{children}</div>;

export const Judul = ({ children }: { children: ReactNode }) => <p className="judul text-[17px] leading-tight">{children}</p>;

export const Tekan = ({ tuju, ikon, nyala, biasa, warna, children }: Tuju & { ikon?: string; nyala?: boolean; biasa?: boolean; warna?: string; children: ReactNode }) => (
  <span
    data-tuju={tuju}
    style={warna ? { background: warna } : undefined}
    className={`flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold transition-[scale,box-shadow] duration-200 ${biasa ? "border border-putus bg-kertas" : "bg-utama text-kertas"} ${nyala ? "scale-95" : "shadow-[0_3px_0_rgb(30_20_10/0.35)]"}`}
  >
    {ikon && <Ikon nama={ikon} ukuran={14} />}
    {children}
  </span>
);

/** Tulisan yang muncul huruf demi huruf. */
export const Ketik = ({ children }: { children: string }) => (
  <span className="ketik" style={{ "--huruf": children.length } as CSSProperties}>
    {children}
  </span>
);

export const Kotak = ({ tuju, nama, isi, ketik, aktif }: Tuju & { nama: string; isi?: string; ketik?: boolean; aktif?: boolean }) => (
  <span className="flex flex-col gap-0.5 text-[11px] font-semibold">
    {nama}
    <span data-tuju={tuju} className={`flex min-h-8 items-center rounded-lg border bg-white px-2 text-[12px] font-normal ${aktif ? "border-utama outline-2 outline-utama" : "border-putus"}`}>
      {isi && (ketik ? <Ketik>{isi}</Ketik> : isi)}
    </span>
  </span>
);

export const Pilih = ({ tuju, nyala, children }: Tuju & { nyala?: boolean; children: ReactNode }) => (
  <span data-tuju={tuju} className={`flex min-h-8 items-center justify-center rounded-lg border px-1.5 text-center text-[11px] leading-tight font-semibold transition-colors ${nyala ? "border-utama bg-utama text-kertas" : "border-putus bg-kertas"}`}>
    {children}
  </span>
);

export const Kartu = ({ warna = "#A81E22", judul, ket, kanan, tuju, baru, coret, children }: Tuju & { warna?: string; judul: string; ket?: ReactNode; kanan?: ReactNode; baru?: boolean; coret?: boolean; children?: ReactNode }) => (
  <div data-tuju={tuju} style={{ borderLeftColor: warna }} className={`flex items-center gap-2 rounded-lg border border-l-4 border-garis bg-kertas px-2 py-1.5 text-[11px] leading-snug ${baru ? "gerak-[timbul] [--lama:0.5s]" : ""}`}>
    {children}
    <span className="min-w-0 flex-1">
      <span className={`block text-[12px] font-bold ${coret ? "line-through" : ""}`}>{judul}</span>
      {ket && <span className="block text-redup">{ket}</span>}
    </span>
    {kanan}
  </div>
);

/** Jendela yang naik dari bawah layar. */
export const Jendela = ({ judul, warna = "#A81E22", children }: { judul: string; warna?: string; children: ReactNode }) => (
  <div className="absolute inset-0 flex items-end bg-[rgb(30_20_10/0.55)] p-2 pt-9">
    <div className="gerak-[naik] flex w-full flex-col overflow-hidden rounded-xl bg-kertas [--lama:0.45s]">
      <p style={{ background: warna }} className="flex items-center justify-between border-b-2 border-emas px-3 py-2 text-kertas">
        <span className="judul text-[14px]">{judul}</span>
        <Ikon nama="tutup" ukuran={12} tebal={2.4} />
      </p>
      <div className="flex flex-col gap-2 p-3">{children}</div>
    </div>
  </div>
);

export const Berhasil = ({ children }: { children: ReactNode }) => (
  <p className="gerak-[timbul] flex items-center gap-1.5 rounded-lg bg-[#0d694a] px-2.5 py-2 text-[12px] font-semibold text-kertas [--lama:0.5s]">
    <Ikon nama="perisai" ukuran={14} />
    {children}
  </p>
);

/** Gambar pemandangan kecil sebagai pengganti foto. */
export const Potret = ({ n = 0, className = "" }: { n?: number; className?: string }) => (
  <span className={`block overflow-hidden rounded-md ${className}`}>
    <svg viewBox="0 0 60 44" preserveAspectRatio="xMidYMid slice" className="block size-full">
      <path d="M0 0H60V44H0Z" fill={["#e9c98a", "#b9cfd0", "#e3b08c"][n % 3]} />
      <circle cx={[44, 16, 30][n % 3]} cy="12" r="6" fill="#fff6d6" />
      <path d="M0 34L16 18L30 32L42 22L60 36V44H0Z" fill={["#8a5a2b", "#24545A", "#7c3b2a"][n % 3]} />
      <g fill="#382B1F">
        <circle cx="22" cy="31" r="3" />
        <path d="M17 44C17 34 27 34 27 44Z" />
        <circle cx="33" cy="31" r="3" />
        <path d="M28 44C28 34 38 34 38 44Z" />
      </g>
    </svg>
  </span>
);

export const Wajah = ({ foto }: { foto?: boolean }) => (
  <span className="grid size-8 flex-none place-items-end justify-center overflow-hidden rounded-md border-2 border-emas bg-lembut text-utama">
    {foto ? (
      <svg viewBox="0 0 30 30" className="gerak-[pudar] size-full">
        <path d="M0 0H30V30H0Z" fill="#b9cfd0" />
        <circle cx="15" cy="12" r="6" fill="#c98f63" />
        <path d="M9 11C9 3 21 3 21 11C18 8 12 8 9 11Z" fill="#382B1F" />
        <path d="M4 30C4 18 26 18 26 30Z" fill="#24545A" />
      </svg>
    ) : (
      <svg viewBox="0 0 30 30" fill="currentColor" className="size-full opacity-35">
        <circle cx="15" cy="12" r="6" />
        <path d="M4 30C4 18 26 18 26 30Z" />
      </svg>
    )}
  </span>
);
