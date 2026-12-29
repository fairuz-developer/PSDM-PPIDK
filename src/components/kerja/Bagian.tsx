"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { useWaktu } from "@/lib/useWaktu";
import { ISIAN, PesanGalat } from "../Formulir";
import { Ikon } from "../Ikon";

// Potongan kecil yang dipakai berulang di Ruang Pengurus.

export const TAUTAN = "inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4 hover:decoration-2";

/** Panel berjudul. `aksi` berisi tombol di sebelah kanan judulnya. */
export function Bagian({ judul, ket, aksi, className = "", children }: { judul: string; ket?: ReactNode; aksi?: ReactNode; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`gerak-[naik] panel flex flex-col gap-3.5 p-3.5 sm:gap-5 sm:p-[clamp(1rem,2.6vw,2.25rem)] ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:gap-x-6 sm:gap-y-3">
        <div className="min-w-0 flex-[1_1_130px] sm:flex-[1_1_260px]">
          <h2 id={id} className="judul text-[1.375rem] sm:text-[clamp(1.5rem,2.5vw,1.9375rem)] leading-tight">
            {judul}
          </h2>
          {ket && <p className="mt-1 text-base text-pretty text-redup">{ket}</p>}
        </div>
        {aksi}
      </div>
      {children}
    </section>
  );
}

export const Kosong = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col items-start gap-2 rounded-kartu border border-dashed border-putus px-5 py-5 text-pretty text-redup">{children}</div>
);

/** Selama data belum datang: pesan galat, atau kotak kosong yang berdenyut. */
export function Memuat({ galat, onCoba }: { galat?: string; onCoba?: () => void }) {
  if (galat) {
    return (
      <div className="flex flex-col items-start gap-3">
        <PesanGalat>{galat}</PesanGalat>
        {onCoba && (
          <button type="button" onClick={onCoba} className={TAUTAN}>
            Coba lagi
          </button>
        )}
      </div>
    );
  }
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Memuat</span>
      {[100, 88, 94].map((lebar) => (
        <span key={lebar} style={{ width: `${lebar}%` }} className="block h-16 rounded-kartu bg-garis-muda motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

/** Angka yang berhitung naik. Pembaca layar langsung membaca angka akhirnya. */
export function Angka({ nilai, satuan = "" }: { nilai: number; satuan?: string }) {
  return (
    <span>
      <span aria-hidden="true" className="hitung" style={{ "--angka": nilai } as CSSProperties} />
      <span className="sr-only">{nilai}</span>
      {satuan}
    </span>
  );
}

/** Batang progres dengan warna `--aksen`. Angkanya selalu ditulis di dekatnya. */
export function Batang({ persen, nama }: { persen: number; nama: string }) {
  return (
    <span
      role="progressbar"
      aria-label={nama}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={persen}
      className="block h-2.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--aksen)_20%,var(--color-lembut))]"
    >
      <span
        style={{ width: `${persen}%` }}
        className="block h-full origin-left rounded-full bg-aksen motion-safe:transition-[width] motion-safe:duration-700 motion-safe:ease-out motion-safe:starting:w-0!"
      />
    </span>
  );
}

const TERDEKAT = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });

/** "baru saja", "5 menit yang lalu", "kemarin", lalu tanggalnya. Berubah sendiri selama halaman terbuka. */
export function Lalu({ pada }: { pada: string }) {
  const sekarang = useWaktu("menit");
  const saat = new Date(pada);
  const menit = Math.round((sekarang - saat.getTime()) / 60_000);
  const lengkap = saat.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
  let teks = saat.toLocaleDateString("id-ID", { dateStyle: "medium" });
  if (menit < 1) teks = "baru saja";
  else if (menit < 60) teks = TERDEKAT.format(-menit, "minute");
  else if (menit < 60 * 24) teks = TERDEKAT.format(-Math.round(menit / 60), "hour");
  else if (menit < 60 * 24 * 7) teks = TERDEKAT.format(-Math.round(menit / 60 / 24), "day");
  return (
    <time dateTime={pada} title={lengkap}>
      {teks}
    </time>
  );
}

export function Cari({ nilai, onUbah, nama }: { nilai: string; onUbah: (teks: string) => void; nama: string }) {
  return (
    <label className="flex min-w-0 flex-[2_1_220px] flex-col gap-1">
      <span className="text-[0.9375rem] font-semibold">{nama}</span>
      <input type="search" value={nilai} onChange={(e) => onUbah(e.target.value)} className={ISIAN} />
    </label>
  );
}

/** Saringan berupa daftar pilihan. Nilai kosong berarti semuanya. */
export function Saring<T extends string>({
  nama,
  nilai,
  semua,
  pilihan,
  onUbah,
}: {
  nama: string;
  nilai: T | "";
  /** Tulisan untuk pilihan kosong. Tanpa ini, salah satu pilihan harus dipakai. */
  semua?: string;
  pilihan: { id: T; nama: string }[];
  onUbah: (id: T | "") => void;
}) {
  return (
    <label className="flex min-w-0 flex-[1_1_132px] flex-col gap-1">
      <span className="text-[0.9375rem] font-semibold">{nama}</span>
      <select value={nilai} onChange={(e) => onUbah(e.target.value as T | "")} className={ISIAN}>
        {semua && <option value="">{semua}</option>}
        {pilihan.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nama}
          </option>
        ))}
      </select>
    </label>
  );
}

type Nada = "biasa" | "kuat" | "tenang" | "bahaya";
const NADA: Record<Nada, string> = {
  biasa: "border-garis bg-lembut text-redup",
  kuat: "border-utama bg-utama text-kertas",
  tenang: "border-garis bg-kertas text-samar",
  bahaya: "border-[#A81E22] bg-[#fbeceb] text-[#8a171b]",
};
export const Label = ({ nada = "biasa", children }: { nada?: Nada; children: ReactNode }) => (
  <span className={`inline-flex flex-none items-center gap-1.5 rounded-tombol border px-2.5 py-0.5 text-[0.9375rem] leading-snug font-semibold ${NADA[nada]}`}>{children}</span>
);

/** Meminta kepastian sebelum menghapus. */
export function TombolHapus({ yakin, sibuk, tanya, onYakin, onHapus }: { yakin: boolean; sibuk: boolean; tanya: string; onYakin: (ya: boolean) => void; onHapus: () => void }) {
  if (!yakin) {
    return (
      <button type="button" onClick={() => onYakin(true)} className="flex min-h-12 items-center justify-center rounded-tombol px-4 font-semibold text-[#8a171b] underline underline-offset-4 hover:decoration-2">
        Hapus
      </button>
    );
  }
  return (
    <span className="flex w-full flex-wrap items-center gap-2.5 rounded-kartu border-[1.5px] border-[#A81E22] bg-[#fbeceb] p-3.5">
      <span className="w-full font-semibold text-pretty text-[#8a171b]">{tanya}</span>
      <button type="button" disabled={sibuk} onClick={onHapus} className="flex min-h-12 items-center rounded-tombol bg-[#A81E22] px-5 font-semibold text-kertas hover:bg-[#8a171b] disabled:opacity-70">
        {sibuk ? "Menghapus" : "Ya, hapus"}
      </button>
      <button type="button" onClick={() => onYakin(false)} className="flex min-h-12 items-center rounded-tombol border border-putus bg-kertas px-4 font-semibold">
        Batal
      </button>
    </span>
  );
}

/** Tautan lampiran. Alamatnya sudah dipastikan http atau https oleh database. */
export function TautanLuar({ alamat }: { alamat: string }) {
  let nama = alamat;
  try {
    const u = new URL(alamat);
    nama = u.hostname.replace(/^www\./, "") + (u.pathname.length > 1 ? u.pathname : "");
  } catch {}
  return (
    <a href={alamat} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 max-w-full items-center gap-2 font-semibold underline underline-offset-4 hover:decoration-2">
      <Ikon nama="serong" ukuran={16} tebal={2.2} />
      <span className="truncate">{nama}</span>
    </a>
  );
}

/** Teks panjang yang mempertahankan pergantian barisnya. */
export const Teks = ({ children }: { children: string }) => <p className="break-words whitespace-pre-line text-pretty">{children}</p>;
