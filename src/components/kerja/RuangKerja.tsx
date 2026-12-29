"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import type { BarisJadwal } from "@/lib/jadwal";
import { bolehMenu, SEMUA_MENU } from "@/lib/menuKerja";
import type { Proker } from "@/lib/tipe";
import { gayaBidang } from "@/lib/tampilan";
import { useHariIni } from "@/lib/useHariIni";
import { useJadwal } from "@/lib/useJadwal";
import { useKabar } from "@/lib/useKabar";
import { IsiLatar, type Kepala } from "@/lib/useLatar";
import { usePenanda } from "@/lib/usePenanda";
import { useSesi, type Sesi } from "@/lib/useSesi";
import { Ikon } from "../Ikon";
import { PintuPengurus } from "../PintuPengurus";
import { Panggung } from "../Panggung";

const CARA = [
  ["Direktur", "Kode Direktur"],
  ["Badan Pengurus Harian", "Nama dan kode BPH"],
  ["Kepala Bidang", "Bidang dan kode bidang"],
  ["Sekretaris Bidang", "Bidang dan kode bidang, sama dengan Kepala Bidang"],
  ["Anggota Bidang", "Bidang dan nama, tanpa kode"],
  ["Administrator", "Nama dan kode Administrator"],
];

const KEGUNAAN = [
  "Direktur memberi instruksi dan tugas, menyetujui pengajuan, dan memantau ketiga bidang.",
  "Kepala dan Sekretaris Bidang mengatur anggota, tugas, proker, rapat, dan laporan bidangnya.",
  "Anggota melihat tugasnya dan mengirim progres.",
  "Administrator mengurus kode masuk dan sistem.",
  "Semua orang bisa mengatur jadwal di kalender dan membaca pengumuman.",
];

/** Kerangka semua halaman /pengurus: formulir masuk, atau menu dan isi halamannya untuk yang sudah masuk. */
export function RuangKerja({
  namaDirektur,
  kepala,
  proker: berkas,
  jadwal,
  hariIni: dariServer,
  children,
}: {
  namaDirektur: string;
  kepala: Kepala[];
  proker: Proker[];
  jadwal: BarisJadwal[];
  hariIni: string;
  children: ReactNode;
}) {
  const sesi = useSesi();
  const hariIni = useHariIni(dariServer);
  // Diambil lagi setiap ada kabar baru, supaya perubahan orang lain langsung terlihat.
  const { proker, taruh, buang } = useJadwal(berkas, jadwal, useKabar().kabar?.kabar[0]?.id);
  if (!sesi) {
    return (
      <main className="flex flex-col gap-3.5 pb-7 sm:gap-6 sm:pb-10">
        <Panggung judul="Ruang pengurus" ikon="orang">
          Tempat Direktur, BPH, Kepala Bidang, Sekretaris, dan Anggota bekerja bersama.
        </Panggung>
        <Pintu />
      </main>
    );
  }
  const namaku = sesi.peran === "direktur" ? namaDirektur : (sesi.nama ?? (sesi.peran === "kepala" ? kepala.find((k) => k.asal === sesi.asal)?.nama : undefined));
  return (
    <IsiLatar value={{ sesi, namaku, direktur: namaDirektur, kepala, proker, taruhJadwal: taruh, buangJadwal: buang, hariIni }}>
      <main style={gayaBidang({ warna: "var(--utama)" })} className="flex flex-col pb-10">
        <MenuKerja sesi={sesi} />
        <div key={sesi.token} className="flex flex-col gap-6">
          <Suspense>
            <Isi sesi={sesi}>{children}</Isi>
          </Suspense>
        </div>
      </main>
    </IsiLatar>
  );
}

/** Halaman yang tidak untuk jabatannya diganti penjelasan. Datanya sendiri dijaga oleh database. */
function Isi({ sesi, children }: { sesi: Sesi; children: ReactNode }) {
  const alamat = usePathname();
  const menu = SEMUA_MENU.find((m) => m.href === alamat);
  if (!menu || bolehMenu(sesi, menu)) return children;
  return (
    <Panggung judul={menu.nama} ikon={menu.ikon} ringkas>
      Halaman ini tidak tersedia untuk jabatanmu.
    </Panggung>
  );
}

function MenuKerja({ sesi }: { sesi: Sesi }) {
  const alamat = usePathname();
  const { baru } = useKabar();
  const aktif = useRef<HTMLAnchorElement>(null);
  const penanda = usePenanda(alamat);
  // Halaman Administrator sedikit, jadi semuanya langsung ada di baris menu.
  const boleh = SEMUA_MENU.filter((m) => bolehMenu(sesi, m));
  const tampil = boleh.filter((m) => m.utama || sesi.peran === "admin");
  // Halaman lain yang sedang dibuka ditaruh di depan, supaya selalu terlihat.
  const ini = boleh.find((m) => m.href === alamat);
  if (ini && !tampil.includes(ini)) tampil.splice(2, 0, ini);

  // Di HP menunya digeser ke samping, jadi halaman yang sedang dibuka dibawa ke tengah.
  useEffect(() => {
    const tautan = aktif.current;
    const wadah = tautan?.closest("ul");
    if (tautan && wadah) wadah.scrollLeft = tautan.offsetLeft - (wadah.clientWidth - tautan.offsetWidth) / 2;
  }, [alamat]);

  return (
    <nav aria-label="Ruang Pengurus" className="sticky top-0 z-[5] border-b border-garis bg-lembut shadow-[0_4px_14px_rgb(56_38_14/0.1)] md:pl-[calc(var(--spacing-pinggir)+6.75rem)]">
      <ul className="relative flex gap-1.5 overflow-x-auto px-3 py-2 [scrollbar-width:none] md:px-0">
        {tampil.map((m) => {
          const ini = alamat === m.href;
          return (
            <li key={m.href} className="flex-none">
              <Link
                ref={ini ? aktif : undefined}
                href={m.href}
                aria-current={ini ? "page" : undefined}
                className={`relative isolate flex min-h-11 items-center gap-2 rounded-tombol px-3.5 text-base font-semibold -outline-offset-2 ${ini ? "text-kertas focus-visible:outline-emas!" : "hover:bg-garis-muda"}`}
              >
                {ini && <span ref={penanda} aria-hidden="true" className="absolute inset-0 -z-1 origin-left rounded-[inherit] bg-utama" />}
                <Ikon nama={m.ikon} />
                {m.pendek ?? m.nama}
                {m.ikon === "lonceng" && baru > 0 && (
                  <span className="gerak-[timbul] min-w-6 rounded-full bg-[#A81E22] px-1.5 text-center text-sm leading-6 font-bold text-kertas [--lama:0.4s]">
                    {baru > 50 ? "50+" : baru}
                    <span className="sr-only"> kabar baru</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Pintu() {
  return (
    <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-14 gap-y-10 p-[clamp(1.125rem,3vw,2.75rem)] [--tunda:260ms]">
      <section aria-label="Masuk" className="min-w-0 flex-[1_1_360px] rounded-kartu border border-garis bg-kertas p-[clamp(1rem,2vw,1.75rem)]">
        <PintuPengurus />
      </section>
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-9">
        <section aria-labelledby="cara-masuk" className="flex flex-col gap-3">
          <h2 id="cara-masuk" className="judul text-[1.6875rem] leading-tight">
            Yang perlu diisi
          </h2>
          <dl className="flex flex-col">
            {CARA.map(([siapa, isi]) => (
              <div key={siapa} className="flex flex-wrap gap-x-5 border-t border-garis py-2.5 last:border-b">
                <dt className="flex-[1_1_190px] font-bold">{siapa}</dt>
                <dd className="flex-[2_1_220px] text-pretty">{isi}</dd>
              </div>
            ))}
          </dl>
          <p className="text-pretty">Kodenya dari Direktur. Setelah masuk, browser ini mengingatmu selama 30 hari.</p>
        </section>
        <section aria-labelledby="kegunaan" className="flex flex-col gap-3">
          <h2 id="kegunaan" className="judul text-[1.6875rem] leading-tight">
            Yang bisa dilakukan di dalam
          </h2>
          <ul className="flex flex-col gap-2.5">
            {KEGUNAAN.map((k) => (
              <li key={k} className="border-l-4 border-emas pl-4 text-pretty">
                {k}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
