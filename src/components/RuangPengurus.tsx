"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cariAsal, tulisPeran } from "@/lib/asal";
import { gayaBidang } from "@/lib/tampilan";
import { keluar, useSesi, type Sesi } from "@/lib/useSesi";
import { pesanWa } from "@/lib/whatsapp";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { Ikon } from "./Ikon";
import { KodeMasuk, type Kepala } from "./KodeMasuk";
import { PintuPengurus } from "./PintuPengurus";
import { Riwayat } from "./Riwayat";
import { TautanWa } from "./TombolWa";

const CARA = [
  ["Direktur", "Kode Direktur"],
  ["Badan Pengurus Harian", "Nama dan kode BPH"],
  ["Kepala Bidang", "Bidang dan kode bidang"],
  ["Sekretaris Bidang", "Bidang dan kode bidang, sama dengan Kepala Bidang"],
  ["Anggota Bidang", "Bidang dan nama, tanpa kode"],
];

const KEGUNAAN = [
  "Menambah, mengubah, dan menghapus jadwal di kalender, untuk bidang mana pun.",
  "Melihat siapa mengubah apa, dan mengembalikannya kalau keliru.",
  "Menghubungi Kepala Bidang lewat WhatsApp.",
];

/** Halaman Pengurus: formulir masuk, atau ruang koordinasi untuk yang sudah masuk. */
export function RuangPengurus({ namaDirektur, kepala, terdekat }: { namaDirektur: string; kepala: Kepala[]; terdekat: ReactNode }) {
  const sesi = useSesi();

  if (sesi) {
    const kepalaSaya = sesi.peran === "kepala" ? kepala.find((k) => k.asal === sesi.asal) : undefined;
    return (
      <>
        <Akun sesi={sesi} nama={sesi.peran === "direktur" ? namaDirektur : (sesi.nama ?? kepalaSaya?.nama)} />
        {sesi.peran === "direktur" && <KodeMasuk sesi={sesi} kepala={kepala} />}
        {terdekat}
        <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-12 gap-y-10 p-[clamp(18px,3vw,44px)] [--tunda:180ms]">
          <Riwayat sesi={sesi} />
          <Kontak kepala={kepala.filter((k) => k !== kepalaSaya)} />
        </div>
      </>
    );
  }
  return (
    <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-14 gap-y-10 p-[clamp(18px,3vw,44px)] [--tunda:260ms]">
      <section aria-label="Masuk" className="min-w-0 flex-[1_1_360px] rounded-kartu border border-garis bg-kertas p-[clamp(16px,2vw,28px)]">
        <PintuPengurus />
      </section>
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-9">
        <section aria-labelledby="cara-masuk" className="flex flex-col gap-3">
          <h2 id="cara-masuk" className="judul text-[27px] leading-tight">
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
          <h2 id="kegunaan" className="judul text-[27px] leading-tight">
            Yang bisa dilakukan semua orang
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

function Akun({ sesi, nama }: { sesi: Sesi; nama?: string }) {
  return (
    <section
      aria-labelledby="akun"
      style={gayaBidang(cariAsal(sesi.asal))}
      className="gerak-[naik] panel flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-l-[6px] border-l-aksen p-[clamp(18px,3vw,44px)]"
    >
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2">
        <p className="font-semibold text-redup">Kamu masuk sebagai</p>
        <h2 id="akun" className="judul text-[clamp(26px,3.2vw,36px)] leading-tight break-words">
          {nama ?? tulisPeran(sesi)}
        </h2>
        {nama && <p className="text-lg font-semibold text-aksen-tua">{tulisPeran(sesi)}</p>}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/kalender" className={TOMBOL_UTAMA}>
          <Ikon nama="kalender" />
          Buka kalender
        </Link>
        <button type="button" onClick={() => keluar(sesi)} className={TOMBOL_BIASA}>
          Keluar
        </button>
      </div>
    </section>
  );
}

function Kontak({ kepala }: { kepala: Kepala[] }) {
  return (
    <section aria-labelledby="kontak-kepala" className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
      <h2 id="kontak-kepala" className="judul text-[27px] leading-tight">
        Hubungi Kepala Bidang
      </h2>
      <ul className="flex flex-col gap-3">
        {kepala.map((k) => (
          <li
            key={k.asal}
            style={gayaBidang(cariAsal(k.asal))}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3"
          >
            <span className="min-w-0 flex-[1_1_170px] text-base leading-snug">
              <span className="block font-bold">{k.nama}</span>
              <span className="block text-redup">{k.bidang}</span>
            </span>
            {k.whatsapp && (
              <TautanWa tujuan={pesanWa(k.whatsapp, `Halo Kak ${k.nama}, `)} label={`Kirim pesan ke ${k.nama}, lewat WhatsApp`}>
                Kirim pesan
              </TautanWa>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
