"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";
import { cariNegara, kelompokNegara, type Negara, type OrangPeta } from "@/lib/negara";
import type { AnggotaPublik } from "@/lib/kerja";
import { susunStruktur } from "@/lib/struktur";
import { gayaBidang } from "@/lib/tampilan";
import type { Bidang, Pengurus, Proker } from "@/lib/tipe";
import { useMedia } from "@/lib/useMedia";
import { usePublik } from "@/lib/usePublik";
import { Angka } from "../Angka";
import { Dialog } from "../Dialog";
import { FotoOrang } from "../FotoData";
import { Ikon } from "../Ikon";
import { Bantuan } from "../panduan/Bantuan";
import { PanelPengurus } from "../PanelPengurus";
import { KotakPeta } from "./KotakPeta";

/** Peta sebaran di halaman /peta. Semua isinya dihitung dari struktur pengurus, jadi tidak ada data peta sendiri. */
export function PetaSebaran({ berkas, semuaBidang, publik: awal, proker }: { berkas: Pengurus[]; semuaBidang: Bidang[]; publik: AnggotaPublik[]; proker: Proker[] }) {
  const publik = usePublik(awal);
  const [saring, setSaring] = useState<string | null>(null);
  const [pilihan, setPilihan] = useState<string | null>(null);
  const [orang, setOrang] = useState<OrangPeta | null>(null);
  const lebar = useMedia("(width >= 64rem)");
  const samping = useRef<HTMLDivElement>(null);

  const { negara: semua, lain } = useMemo(() => kelompokNegara(susunStruktur(berkas, semuaBidang, publik)), [berkas, semuaBidang, publik]);
  const bidang = semuaBidang.find((b) => b.slug === saring);
  const negara = useMemo(
    () => (saring ? semua.map((n) => ({ ...n, orang: n.orang.filter((o) => o.bidang?.slug === saring) })).filter((n) => n.orang.length) : semua),
    [semua, saring],
  );
  const dipilih = negara.find((n) => n.id === pilihan);
  const jumlah = negara.reduce((x, n) => x + n.orang.length, 0);

  // Tautan dari Beranda membawa nama negaranya, misalnya /peta#mesir.
  useEffect(() => {
    const buka = () => {
      const id = cariNegara(decodeURIComponent(location.hash.slice(1)).replaceAll("-", " "));
      if (id) setPilihan(id);
    };
    buka();
    addEventListener("hashchange", buka);
    return () => removeEventListener("hashchange", buka);
  }, []);

  function pilih(id: string | null) {
    setPilihan(id);
    // Di laptop isinya berganti di samping peta, jadi pembaca layar dibawa ke sana.
    if (lebar) requestAnimationFrame(() => samping.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="gerak-[naik] panel flex flex-col gap-4 p-[clamp(0.875rem,2vw,1.75rem)] [--tunda:200ms] sm:gap-5">
      <div role="group" aria-label="Saring menurut bidang" className="geser-samping flex gap-2 sm:flex-wrap">
        {[undefined, ...semuaBidang].map((b) => (
          <button
            key={b?.slug ?? "semua"}
            type="button"
            aria-pressed={bidang === b}
            onClick={() => setSaring(b?.slug ?? null)}
            style={gayaBidang(b ?? { warna: "var(--utama)" })}
            className="flex min-h-11 flex-none items-center gap-2 rounded-tombol border-[1.5px] border-aksen bg-kertas px-3.5 text-base font-semibold whitespace-nowrap text-aksen-tua transition-colors duration-200 hover:bg-aksen-muda aria-pressed:bg-aksen aria-pressed:text-kertas"
          >
            {b && <span aria-hidden="true" className="size-3 rounded-full border-2 border-kertas bg-aksen outline-1 outline-aksen" />}
            {b ? (b.namaPendek ?? b.nama) : "Semua bidang"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.42fr)] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-2.5">
          <div data-tur="peta" className="relative">
            <KotakPeta negara={negara} bidang={bidang} dipilih={dipilih?.id} onPilih={pilih} className="aspect-square w-full sm:aspect-[5/4]" />
            <Bantuan id="peta" className="absolute! top-2.5 right-2.5 z-[3]" />
          </div>
          <p className="text-base text-redup lg:hidden">Pilih penandanya untuk melihat pengurusnya. Cubit untuk memperbesar, lalu geser petanya.</p>
          <p className="text-base text-redup max-lg:hidden">Pilih penandanya untuk melihat pengurusnya. Tombol di sudut kanan bawah memperbesar petanya, lalu petanya bisa digeser.</p>
        </div>

        <div ref={samping} tabIndex={-1} role="region" aria-label="Pengurus menurut negara" className="flex min-w-0 flex-col gap-3 outline-none">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={(lebar && dipilih?.id) || "semua"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.3 }} className="flex flex-col gap-3">
              {lebar && dipilih ? (
                <>
                  <button type="button" onClick={() => pilih(null)} className="flex min-h-11 items-center gap-2 self-start font-semibold underline underline-offset-4 hover:decoration-2">
                    <Ikon nama="kiri" ukuran={18} />
                    Semua negara
                  </button>
                  <div>
                    <h2 className="judul text-[1.75rem] leading-tight">{dipilih.nama}</h2>
                    <p className="text-redup">
                      {dipilih.orang.length} pengurus{bidang && ` bidang ${bidang.nama}`}
                    </p>
                  </div>
                  <DaftarOrang orang={dipilih.orang} onBuka={setOrang} />
                </>
              ) : (
                <>
                  <h2 className="judul text-[1.375rem] leading-tight sm:text-[1.625rem]">
                    <Angka nilai={jumlah} /> pengurus di <Angka nilai={negara.length} /> negara
                  </h2>
                  <ul className="grid gap-2 sm:max-lg:grid-cols-2">
                    {negara.map((n) => (
                      <li key={n.id}>
                        <BarisNegara n={n} onPilih={() => pilih(n.id)} />
                      </li>
                    ))}
                  </ul>
                  {!!lain.length && !saring && (
                    <p className="rounded-tombol border border-dashed border-putus px-3.5 py-2.5 text-base text-redup">{lain.length} pengurus belum ada di peta karena negara di asal PPI-nya belum diisi atau belum dikenali.</p>
                  )}
                </>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>

      {!lebar && dipilih && (
        <Dialog lembar atas="Peta sebaran pengurus" judul={dipilih.nama} bawah={`${dipilih.orang.length} pengurus${bidang ? ` bidang ${bidang.nama}` : ""}`} latar="bg-utama" onTutup={() => setPilihan(null)}>
          <DaftarOrang orang={dipilih.orang} onBuka={setOrang} />
        </Dialog>
      )}
      {orang && <PanelPengurus {...orang} proker={proker} onTutup={() => setOrang(null)} />}
    </div>
  );
}

function BarisNegara({ n, onPilih }: { n: Negara; onPilih: () => void }) {
  return (
    <button type="button" onClick={onPilih} className="group angkat flex min-h-12 w-full items-center gap-3 rounded-kartu border border-garis bg-kertas px-3.5 py-2 text-left">
      <span className="min-w-0 flex-1 font-bold">{n.nama}</span>
      {/* Satu titik untuk tiap pengurus, dengan warna bidangnya. */}
      <span aria-hidden="true" className="flex max-w-28 flex-wrap justify-end gap-1">
        {n.orang.map((o) => (
          <span key={o.orang.id} style={{ background: o.bidang?.warna ?? "var(--sorotan)" }} className="size-2.5 flex-none rounded-full" />
        ))}
      </span>
      <span className="min-w-6 text-right font-extrabold tabular-nums">{n.orang.length}</span>
      <span className="sr-only">pengurus</span>
      <Ikon nama="kanan" ukuran={16} className="flex-none text-samar" />
    </button>
  );
}

const DaftarOrang = ({ orang, onBuka }: { orang: OrangPeta[]; onBuka: (o: OrangPeta) => void }) => (
  <ul className="flex flex-col gap-2">
    {orang.map((o, i) => (
      <m.li key={o.orang.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i, 6) * 0.05 }}>
        <button
          type="button"
          onClick={() => onBuka(o)}
          style={gayaBidang(o.bidang ?? { warna: "var(--utama)" })}
          className="angkat flex w-full items-center gap-3.5 rounded-kartu border border-l-[5px] border-garis border-l-aksen bg-kertas px-3 py-2.5 text-left text-base leading-snug"
        >
          <FotoOrang orang={o.orang} kecil ukuran="size-12" className="bg-aksen-muda text-aksen-tua" />
          <span className="min-w-0 flex-1 break-words">
            <span className="block font-bold">{o.orang.nama}</span>
            <span className="block text-redup">{o.orang.jabatan}</span>
            {o.bidang && <span className="block font-semibold text-aksen-tua">{o.bidang.nama}</span>}
          </span>
          <Ikon nama="kanan" ukuran={16} className="flex-none text-samar" />
        </button>
      </m.li>
    ))}
  </ul>
);
