import dataBidang from "@content/bidang.json";
import type { ReactNode } from "react";
import { cariNegara } from "@/lib/negara";
import peta from "@/lib/peta.json";
import { Ikon } from "../Ikon";
import { Atas, Isi, Judul, Kartu, Wajah } from "./Layar";

/* Gambar demo untuk tombol "?" dan halaman /panduan. Nama orang dan acaranya hanya contoh. */

type Adegan = {
  href: string;
  /** Yang diklik kursor secara berurutan, sesuai `data-tuju` di gambarnya. */
  klik: string[];
  /** `n` banyaknya klik yang sudah terjadi. */
  layar: (n: number) => ReactNode;
};

const [KADER, KARIR, EVENT] = dataBidang;
const NYALA = "bg-kertas text-tinta";

const Menu = ({ aktif, tuju }: { aktif: string; tuju?: string }) => (
  <div className="flex flex-none items-center justify-between gap-2 border-b-2 border-emas bg-utama px-2.5 py-1.5 text-kertas">
    <span className="judul text-[13px]">PSDM</span>
    <span className="flex gap-0.5 text-[11px] font-semibold">
      {["Beranda", "Kalender", "Struktur", "Peta"].map((m) => (
        <span key={m} data-tuju={m === tuju ? "menu" : undefined} className={`rounded-md px-2 py-1.5 transition-colors duration-200 ${m === aktif ? NYALA : ""}`}>
          {m}
        </span>
      ))}
    </span>
  </div>
);

type Acara = { hari: number; warna: string };
const ACARA: Acara[] = [
  { hari: 3, warna: KADER.warna },
  { hari: 5, warna: KARIR.warna },
  { hari: 9, warna: EVENT.warna },
  { hari: 12, warna: KADER.warna },
  { hari: 17, warna: EVENT.warna },
  { hari: 19, warna: KARIR.warna },
];
const Bulan = ({ hanya, nyala }: { hanya?: string; nyala?: number }) => (
  <div className="grid grid-cols-7 gap-0.5 rounded-lg border border-garis bg-kertas p-1.5 text-center text-[11px] leading-none">
    {["S", "S", "R", "K", "J", "S", "M"].map((h, i) => (
      <span key={i} className="pb-0.5 font-bold text-redup">
        {h}
      </span>
    ))}
    {Array.from({ length: 21 }, (_, i) => {
      const a = ACARA.find((x) => x.hari === i + 1 && (!hanya || x.warna === hanya));
      return (
        <span
          key={i}
          data-tuju={i === 16 ? "tanggal" : undefined}
          style={a && { background: a.warna }}
          className={`grid h-6 place-items-center rounded transition-colors duration-300 ${a ? "font-bold text-kertas" : ""} ${nyala === i + 1 ? "outline-2 outline-offset-1 outline-utama" : ""}`}
        >
          {i + 1}
        </span>
      );
    })}
  </div>
);

/** Jendela detail yang naik dari bawah gambar. */
const Lembar = ({ judul, ket, warna, children }: { judul: string; ket: string; warna: string; children: ReactNode }) => (
  <div className="gerak-[naik] absolute inset-x-2 bottom-0 overflow-hidden rounded-t-xl border border-b-0 border-emas bg-kertas shadow-[0_-6px_18px_rgb(30_20_10/0.35)] [--lama:0.4s]">
    <p style={{ background: warna }} className="flex items-center justify-between px-3 py-1.5 text-kertas">
      <span className="judul text-[14px]">{judul}</span>
      <span className="text-[11px] font-semibold">{ket}</span>
    </p>
    <div className="flex flex-col gap-1.5 p-2.5 text-[12px]">{children}</div>
  </div>
);

const Pil = ({ warna, nyala, tuju, children }: { warna: string; nyala: boolean; tuju?: string; children: string }) => (
  <span data-tuju={tuju} style={{ borderColor: warna, ...(nyala ? { background: warna } : { color: warna }) }} className={`rounded-md border-[1.5px] px-2 py-1.5 text-[11px] leading-none font-semibold transition-colors duration-200 ${nyala ? "text-kertas" : "bg-kertas"}`}>
    {children}
  </span>
);

const Baris = ({ nama, ket, warna, tuju, nyala }: { nama: string; ket: string; warna: string; tuju?: string; nyala?: boolean }) => (
  <div className={`rounded-lg transition-[scale] duration-200 ${nyala ? "scale-97" : ""}`}>
    <Kartu tuju={tuju} judul={nama} ket={ket} warna={warna}>
      <Wajah />
    </Kartu>
  </div>
);

const NEGARA_CONTOH = [
  { nama: "Maroko", n: 2 },
  { nama: "Libya", n: 3 },
  { nama: "Mesir", n: 4 },
  { nama: "Yaman", n: 2 },
].map((x) => ({ ...x, ...peta.negara[cariNegara(x.nama) as keyof typeof peta.negara] }));

export const ADEGAN: Record<string, Adegan> = {
  menu: {
    href: "/",
    klik: ["menu"],
    layar: (n) => (
      <>
        <Menu aktif={n ? "Kalender" : "Beranda"} tuju="Kalender" />
        <Isi>
          {n ? (
            <div key="kalender" className="gerak-[pudar] flex flex-col gap-2 [--lama:0.3s]">
              <Judul>Kalender PSDM</Judul>
              <Bulan />
            </div>
          ) : (
            <div key="beranda" className="flex flex-col gap-2">
              <Judul>Selamat datang</Judul>
              <span className="h-2 w-4/5 rounded bg-garis" />
              <span className="h-2 w-3/5 rounded bg-garis" />
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {dataBidang.map((b) => (
                  <span key={b.slug} style={{ background: b.warna }} className="grid h-20 place-items-center rounded-lg text-kertas">
                    <Ikon nama={b.ikon} ukuran={24} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </Isi>
      </>
    ),
  },
  kalender: {
    href: "/kalender",
    klik: ["tanggal"],
    layar: (n) => (
      <>
        <Atas judul="Kalender PSDM" />
        <Isi>
          <Bulan nyala={n ? 17 : undefined} />
        </Isi>
        {n > 0 && (
          <Lembar judul="Ngopi Santai" ket="17 Februari" warna={EVENT.warna}>
            <p className="font-semibold">Pukul 20.00 waktu Kairo</p>
            <p className="text-redup">{EVENT.nama}</p>
          </Lembar>
        )}
      </>
    ),
  },
  filter: {
    href: "/kalender",
    klik: ["event", "semua"],
    layar: (n) => (
      <>
        <Atas judul="Kalender PSDM" />
        <Isi>
          <div className="flex gap-1">
            <Pil warna="#382B1F" nyala={n !== 1} tuju="semua">
              Semua
            </Pil>
            <Pil warna={KADER.warna} nyala={false}>
              Kaderisasi
            </Pil>
            <Pil warna={EVENT.warna} nyala={n === 1} tuju="event">
              Event dan Komunitas
            </Pil>
          </div>
          <Bulan hanya={n === 1 ? EVENT.warna : undefined} />
        </Isi>
      </>
    ),
  },
  bidang: {
    href: `/bidang/${KADER.slug}`,
    klik: ["karir"],
    layar: (n) => {
      const b = n ? KARIR : KADER;
      return (
        <>
          <div className="flex flex-none flex-col gap-2 border-b-2 border-emas bg-utama p-2.5 text-kertas">
            <div className="grid grid-cols-3 gap-1 text-center text-[11px] leading-tight font-semibold">
              {dataBidang.map((x) => (
                <span key={x.slug} data-tuju={x === KARIR ? "karir" : undefined} className={`grid min-h-9 place-items-center rounded-md border px-1 transition-colors duration-200 ${x === b ? `border-kertas ${NYALA}` : "border-emas/70"}`}>
                  {x.namaPendek ?? x.nama}
                </span>
              ))}
            </div>
            <p key={b.slug} className="gerak-[pudar] judul text-[16px] leading-tight [--lama:0.3s]">
              {b.nama}
            </p>
          </div>
          <Isi>
            <div key={b.slug} className="gerak-[naik] flex flex-col gap-1.5 [--lama:0.4s]">
              <p className="judul text-[13px]">Tupoksi</p>
              {b.tupoksi.slice(0, 3).map((t) => (
                <p key={t} className="flex gap-2 text-[11px] leading-snug">
                  <span style={{ background: b.warna }} className="mt-1 size-2 flex-none rotate-45" />
                  <span className="truncate">{t}</span>
                </p>
              ))}
              <Baris nama="Hafsa Contoh" ket="Kepala Bidang" warna={b.warna} />
            </div>
          </Isi>
        </>
      );
    },
  },
  struktur: {
    href: "/struktur",
    klik: ["kepala"],
    layar: (n) => (
      <>
        <Atas judul="Struktur PSDM" />
        <Isi>
          <Baris nama="Zaid Contoh" ket="Direktur" warna="#382B1F" />
          <Baris nama="Umar Contoh" ket="Kepala Bidang Event dan Komunitas" warna={EVENT.warna} tuju="kepala" nyala={n > 0} />
          <Baris nama="Hafsa Contoh" ket="Kepala Bidang Kaderisasi" warna={KADER.warna} />
        </Isi>
        {n > 0 && (
          <Lembar judul="Umar Contoh" ket="Kepala Bidang" warna={EVENT.warna}>
            <p className="font-bold">Tugas dan tanggung jawab</p>
            <span className="h-2 w-11/12 rounded bg-garis" />
            <span className="h-2 w-3/4 rounded bg-garis" />
          </Lembar>
        )}
      </>
    ),
  },
  peta: {
    href: "/peta",
    klik: ["mesir"],
    layar: (n) => (
      <div className="relative flex-1 bg-[#d3d9c8]">
        <svg viewBox="-75 -315 465 330" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          <path d={peta.luar} fill="#d2c8ad" />
          {Object.entries(peta.negara).map(([id, x]) => (
            <path key={id} d={x.d} fill="#fcf9f1" />
          ))}
          {NEGARA_CONTOH.map((x) => (
            <path key={x.nama} d={x.d} fill={n && x.nama === "Mesir" ? "#b8935a" : "#e2cfae"} className="transition-[fill] duration-300" />
          ))}
          <path d={peta.garis} fill="none" stroke="#b9ab8b" strokeWidth="0.9" />
        </svg>
        {NEGARA_CONTOH.map((x) => (
          <span key={x.nama} data-tuju={x.nama === "Mesir" ? "mesir" : undefined} style={{ left: `${((x.x + 75) / 465) * 100}%`, top: `${((x.y + 315) / 330) * 100}%` }} className="absolute -mt-3.5 -ml-3.5 grid size-7 place-items-center rounded-full border-[3px] border-emas bg-kertas text-[12px] leading-none font-extrabold shadow-[0_2px_5px_rgb(30_20_10/0.4)]">
            {x.n}
          </span>
        ))}
        {n > 0 && (
          <Lembar judul="Mesir" ket="4 pengurus" warna="#382B1F">
            <Baris nama="Zaid Contoh" ket="Direktur" warna="#382B1F" />
            <Baris nama="Hafsa Contoh" ket="Anggota Kaderisasi" warna={KADER.warna} />
          </Lembar>
        )}
      </div>
    ),
  },
};
