"use client";

import { AnimatePresence, animate, useInView } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { memo, useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent as SentuhanReact, type ReactNode } from "react";
import type { Negara, OrangPeta } from "@/lib/negara";
import peta from "@/lib/peta.json";
import type { Bidang } from "@/lib/tipe";
import { HALUS } from "../Gerak";

const [KIRI, ATAS, KANAN, BAWAH] = peta.batas;
const LEBAR = KANAN - KIRI;
const TINGGI = BAWAH - ATAS;
const TENGAH = { x: KIRI + LEBAR / 2, y: ATAS + TINGGI / 2 };
const TERDEKAT = 7;
const ASPEK_RINGKAS = 7 / 4;

/** Bagian peta yang terlihat: titik tengahnya, dan berapa kali diperbesar. */
type Pandang = { x: number; y: number; k: number };
const AWAL: Pandang = { ...TENGAH, k: 1 };

const jepit = (n: number, a: number, b: number) => Math.min(Math.max(n, a), b);
/** Peta tidak bisa digeser sampai keluar dari kawasannya. */
function batasi({ x, y, k }: Pandang): Pandang {
  k = jepit(k, 1, TERDEKAT);
  const [dx, dy] = [(LEBAR / 2) * (1 - 1 / k), (TINGGI / 2) * (1 - 1 / k)];
  return { x: jepit(x, TENGAH.x - dx, TENGAH.x + dx), y: jepit(y, TENGAH.y - dy, TENGAH.y + dy), k };
}

/** Pandangan yang memuat semua negara di `negara`, untuk kotak dengan perbandingan lebar dan tinggi `aspek`. */
function muatSemua(negara: Negara[], aspek: number): Pandang {
  if (!negara.length) return AWAL;
  const [xs, ys] = [negara.map((n) => n.x), negara.map((n) => n.y)];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(Math.max(LEBAR, TINGGI * aspek) / (x1 - x0 + 110), Math.max(TINGGI, LEBAR / aspek) / (y1 - y0 + 110), 3);
  return batasi({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, k });
}

const DaratanMentah = () => (
  <>
    <path d={peta.luar} className="fill-[color-mix(in_srgb,var(--latar)_72%,#fffdf6)]" />
    {Object.entries(peta.negara).map(([id, n]) => (
      <path key={id} d={n.d} className="fill-kertas" />
    ))}
  </>
);
const Daratan = memo(DaratanMentah);

/** Cincin penanda: bagiannya mengikuti jumlah pengurus dari tiap bidang, dengan warna bidangnya. */
function cincin(orang: OrangPeta[]) {
  const jumlah = new Map<string, number>();
  for (const { bidang } of orang) jumlah.set(bidang?.warna ?? "var(--sorotan)", (jumlah.get(bidang?.warna ?? "var(--sorotan)") ?? 0) + 1);
  let sudah = 0;
  return `conic-gradient(${[...jumlah].map(([warna, n]) => `${warna} ${(sudah / orang.length) * 100}% ${((sudah += n) / orang.length) * 100}%`).join(", ")})`;
}

type Isi = {
  negara: Negara[];
  /** Penanda dan negaranya memakai warna bidang ini. Kosong berarti semua bidang. */
  bidang?: Bidang;
  dipilih?: string;
  className?: string;
} & ({ onPilih: (id: string) => void } | { tujuan: (n: Negara) => string });

/**
 * Peta kawasan dengan penanda di setiap negara yang punya pengurus. Dengan `onPilih`, petanya bisa diperbesar dan
 * digeser; dengan `tujuan`, petanya diam, dekat ke negara yang ada pengurusnya, dan setiap penandanya berupa tautan.
 */
export function KotakPeta({ negara, bidang, dipilih, className = "", ...aksi }: Isi) {
  const hidup = "onPilih" in aksi;
  const wadah = useRef<HTMLDivElement>(null);
  const [digeser, setPandang] = useState(AWAL);
  const kini = useRef(AWAL);
  const [unit, setUnit] = useState(1);
  const terlihat = useInView(wadah, { once: true, amount: 0.25 });
  const jalan = useRef<{ stop: () => void }>(undefined);
  const jari = useRef(new Map<number, { x: number; y: number }>());
  const geser = useRef(0);

  const taruh = (p: Pandang) => {
    kini.current = batasi(p);
    setPandang(kini.current);
  };
  function pindah(tujuan: Pandang) {
    jalan.current?.stop();
    const [a, b] = [kini.current, batasi(tujuan)];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return taruh(b);
    jalan.current = animate(0, 1, {
      duration: 0.45,
      ease: HALUS,
      onUpdate: (t) => taruh({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k: a.k + (b.k - a.k) * t }),
    });
  }
  const perbesar = (kali: number) => pindah({ ...kini.current, k: kini.current.k * kali });

  /** Memperbesar di sekitar satu titik layar, supaya yang ada di bawah kursor atau jari tetap di tempatnya. */
  function perbesarDi(clientX: number, clientY: number, kali: number, halus = false) {
    const r = wadah.current!.getBoundingClientRect();
    const { x, y, k } = kini.current;
    const baru = jepit(k * kali, 1, TERDEKAT);
    const [dx, dy] = [(clientX - r.left - r.width / 2) / unit, (clientY - r.top - r.height / 2) / unit];
    (halus ? pindah : taruh)({ x: x + dx / k - dx / baru, y: y + dy / k - dy / baru, k: baru });
  }

  // Berapa piksel untuk satu satuan peta. Letak penanda tidak memakainya, supaya sudah benar sejak dari server.
  useEffect(() => {
    const e = wadah.current!;
    const awas = new ResizeObserver(() => setUnit(Math.min(e.clientWidth / LEBAR, e.clientHeight / TINGGI)));
    awas.observe(e);
    return () => awas.disconnect();
  }, []);

  // Di layar kecil, peta mendekat ke negara yang ada pengurusnya, supaya penandanya tidak berimpitan.
  const dekati = useEffectEvent(() => {
    const e = wadah.current!;
    if (!hidup || e.clientWidth > 640) return;
    pindah(muatSemua(negara, e.clientWidth / e.clientHeight));
  });
  useEffect(() => {
    if (terlihat) dekati();
  }, [terlihat]);

  // Roda tetikus menggulir halaman seperti biasa. Dengan Ctrl atau cubitan di papan sentuh, petanya yang membesar.
  const roda = useEffectEvent((e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    jalan.current?.stop();
    perbesarDi(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.01));
  });
  useEffect(() => {
    const e = wadah.current!;
    if (!hidup) return;
    const dengar = (x: WheelEvent) => roda(x);
    e.addEventListener("wheel", dengar, { passive: false });
    return () => e.removeEventListener("wheel", dengar);
  }, [hidup]);

  function turun(e: SentuhanReact) {
    if (e.button) return;
    if (!jari.current.size) geser.current = 0;
    jalan.current?.stop();
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  function gerak(e: SentuhanReact) {
    const lalu = jari.current.get(e.pointerId);
    if (!lalu) return;
    const lain = [...jari.current].find(([id]) => id !== e.pointerId)?.[1];
    const ini = { x: e.clientX, y: e.clientY };
    geser.current += Math.hypot(ini.x - lalu.x, ini.y - lalu.y);
    // Geseran kecil dianggap ketukan. Setelah lewat, jarinya dipegang supaya tetap terbaca di luar peta.
    if (geser.current > 5) wadah.current!.setPointerCapture(e.pointerId);
    jari.current.set(e.pointerId, ini);
    const { x, y, k } = kini.current;
    if (lain) {
      const jarak = (a: { x: number; y: number }) => Math.max(Math.hypot(a.x - lain.x, a.y - lain.y), 1);
      perbesarDi((ini.x + lain.x) / 2, (ini.y + lain.y) / 2, jarak(ini) / jarak(lalu));
    } else if (geser.current > 5) taruh({ x: x - (ini.x - lalu.x) / (unit * k), y: y - (ini.y - lalu.y) / (unit * k), k });
  }
  const lepas = (e: SentuhanReact) => jari.current.delete(e.pointerId);

  /** Penanda yang difokus dengan papan ketik dibawa ke dalam peta kalau sedang di luar. */
  function tampakkan(n: Negara) {
    const { x, y, k } = kini.current;
    if (Math.abs(n.x - x) * k > LEBAR * 0.46 || Math.abs(n.y - y) * k > TINGGI * 0.46) pindah({ x: n.x, y: n.y, k });
  }

  const { x, y, k } = hidup ? digeser : muatSemua(negara, ASPEK_RINGKAS);
  const warna = bidang?.warna ?? "var(--sorotan)";
  return (
    <div
      ref={wadah}
      role="group"
      aria-label="Peta sebaran pengurus"
      style={{ "--unit": `min(100cqw / ${LEBAR}, 100cqh / ${TINGGI})`, "--aksen": warna } as CSSProperties}
      className={`relative overflow-hidden rounded-kartu border border-garis bg-[color-mix(in_srgb,#9fb9b8_34%,var(--color-lembut))] shadow-[inset_0_2px_10px_rgb(56_38_14/0.14)] [container-type:size] ${hidup ? `select-none ${k > 1.01 ? "cursor-grab touch-none active:cursor-grabbing" : "touch-pan-y"}` : "aspect-7/4"} ${className}`}
      {...(hidup && {
        onPointerDown: turun,
        onPointerMove: gerak,
        onPointerUp: lepas,
        onPointerCancel: lepas,
        onDoubleClick: (e) => !(e.target as Element).closest("button") && perbesarDi(e.clientX, e.clientY, 2, true),
        onClickCapture: (e) => {
          // Setelah menyeret, lepasnya bukan klik. Tombol yang ditekan dengan papan ketik (`detail` nol) tetap jalan.
          if (geser.current > 5 && e.detail) e.stopPropagation();
          geser.current = 0;
        },
        onKeyDown: (e) => {
          const arah = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          if (!arah || kini.current.k <= 1.01) return;
          e.preventDefault();
          pindah({ ...kini.current, x: kini.current.x + (arah[0] * LEBAR) / 5 / k, y: kini.current.y + (arah[1] * TINGGI) / 5 / k });
        },
      })}
    >
      <svg viewBox={`${KIRI} ${ATAS} ${LEBAR} ${TINGGI}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        <g transform={`translate(${TENGAH.x} ${TENGAH.y}) scale(${k}) translate(${-x} ${-y})`}>
          <Daratan />
          {negara.map((n) => (
            <path
              key={n.id}
              d={peta.negara[n.id as keyof typeof peta.negara].d}
              onClick={hidup ? () => aksi.onPilih(n.id) : undefined}
              className={`transition-[fill] duration-300 ${dipilih === n.id ? "fill-[color-mix(in_srgb,var(--aksen)_78%,var(--color-kertas))]" : "fill-[color-mix(in_srgb,var(--aksen)_42%,var(--color-kertas))]"} ${hidup ? "cursor-pointer hover:fill-[color-mix(in_srgb,var(--aksen)_62%,var(--color-kertas))]" : ""}`}
            />
          ))}
          <path d={peta.garis} vectorEffect="non-scaling-stroke" className="pointer-events-none fill-none stroke-[color-mix(in_srgb,var(--utama)_34%,var(--latar))]" strokeWidth="0.8" />
        </g>
      </svg>

      <AnimatePresence>
        {negara.map((n, i) => (
          <m.div
            key={`${n.id}-${bidang?.slug ?? "semua"}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={terlihat ? { opacity: 1, scale: 1 } : undefined}
            exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4, ease: HALUS, delay: i * 0.09 }}
            style={{ left: `calc(50% + var(--unit) * ${((n.x - x) * k).toFixed(2)})`, top: `calc(50% + var(--unit) * ${((n.y - y) * k).toFixed(2)})`, zIndex: dipilih === n.id ? 2 : 1 }}
            className="absolute size-0"
          >
            <Penanda n={n} nyala={dipilih === n.id} bidang={bidang} nama={unit * k > 0.95} tunda={i * 0.09 + 0.3} tujuan={hidup ? undefined : aksi.tujuan(n)} onPilih={hidup ? () => aksi.onPilih(n.id) : undefined} onFokus={hidup ? () => tampakkan(n) : undefined} />
          </m.div>
        ))}
      </AnimatePresence>

      {hidup && (
        <div className="absolute right-2.5 bottom-2.5 z-[3] flex gap-1.5 sm:flex-col">
          <TombolPeta nama="Perbesar peta" mati={k >= TERDEKAT - 0.01} onClick={() => perbesar(1.7)}>
            <path d="M12 5V19M5 12H19" />
          </TombolPeta>
          <TombolPeta nama="Perkecil peta" mati={k <= 1.01} onClick={() => perbesar(1 / 1.7)}>
            <path d="M5 12H19" />
          </TombolPeta>
          <TombolPeta nama="Lihat seluruh kawasan" mati={k <= 1.01} onClick={() => pindah(AWAL)}>
            <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" />
          </TombolPeta>
        </div>
      )}
    </div>
  );
}

const TombolPeta = ({ nama, mati, onClick, children }: { nama: string; mati: boolean; onClick: () => void; children: ReactNode }) => (
  // Tidak memakai `disabled`, supaya fokusnya tidak hilang saat batasnya tercapai.
  <button type="button" aria-label={nama} title={nama} aria-disabled={mati} onClick={mati ? undefined : onClick} className="grid size-11 place-items-center rounded-tombol border border-putus bg-kertas shadow-[0_3px_0_var(--color-garis)] hover:bg-lembut aria-disabled:cursor-default aria-disabled:text-samar/60 aria-disabled:hover:bg-kertas">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  </button>
);

function Penanda({ n, nyala, bidang, nama, tunda, tujuan, onPilih, onFokus }: { n: Negara; nyala: boolean; bidang?: Bidang; nama: boolean; tunda: number; tujuan?: string; onPilih?: () => void; onFokus?: () => void }) {
  const label = `${n.nama}, ${n.orang.length} pengurus`;
  const isi = (
    <>
      {/* Berdenyut beberapa kali lalu diam, dan berdenyut lagi saat disentuh kursor. */}
      <span aria-hidden="true" style={{ "--tunda": `${tunda}s` } as CSSProperties} className="denyut-penanda absolute inset-2 rounded-full bg-aksen" />
      <span
        aria-hidden="true"
        style={{ background: bidang ? bidang.warna : cincin(n.orang) }}
        className={`relative grid size-9 place-items-center rounded-full p-1 shadow-[0_3px_7px_rgb(30_20_10/0.4)] transition-[scale] duration-200 group-hover:scale-112 group-active:scale-95 ${nyala ? "scale-112 outline-3 outline-offset-2 outline-utama" : ""}`}
      >
        <span className={`grid size-full place-items-center rounded-full text-[15px] leading-none font-extrabold ${bidang ? "text-kertas" : "bg-kertas text-tinta"}`}>{n.orang.length}</span>
      </span>
      {nama && (
        <span aria-hidden="true" className="absolute top-[calc(100%-3px)] text-[13px] leading-none font-bold whitespace-nowrap text-tinta [text-shadow:0_0_3px_var(--color-kertas),0_0_3px_var(--color-kertas),0_0_4px_var(--color-kertas),0_0_5px_var(--color-kertas)]">
          {n.nama}
        </span>
      )}
    </>
  );
  const gaya = "group absolute -top-[22px] -left-[22px] grid size-11 place-items-center rounded-full";
  return tujuan ? (
    <Link href={tujuan} aria-label={label} className={gaya}>
      {isi}
    </Link>
  ) : (
    <button type="button" aria-label={label} aria-pressed={nyala} onClick={onPilih} onFocus={onFokus} className={gaya}>
      {isi}
    </button>
  );
}

