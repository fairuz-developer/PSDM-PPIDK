"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { cariAsal, tulisJabatan } from "@/lib/asal";
import { gayaBidang } from "@/lib/tampilan";
import { keluar, useSesi, type Sesi } from "@/lib/useSesi";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { Ikon } from "./Ikon";
import { KelolaPengurus, type Kepala } from "./KelolaPengurus";
import { PintuPengurus } from "./PintuPengurus";

const LANGKAH = [
  "Minta kode bidang ke Direktur.",
  "Pilih “Daftar baru”, lalu isi bidang, jabatan, dan namamu.",
  "Buat kode pribadimu sendiri dan ingat baik-baik.",
  "Setelah itu, masuk cukup dengan nama dan kode pribadi. Browser ini mengingatmu selama 30 hari.",
];

const HAK = [
  ["Anggota", "menambah jadwal bidangnya, serta mengubah dan menghapus jadwal buatannya sendiri."],
  ["Kepala dan Sekretaris Bidang", "menambah, mengubah, dan menghapus semua jadwal di bidangnya."],
  ["Direktur", "mengelola semua jadwal, kode bidang, dan akun pengurus."],
];

function pantauTanda(berubah: () => void) {
  addEventListener("hashchange", berubah);
  return () => removeEventListener("hashchange", berubah);
}

/** Halaman Pengurus: formulir masuk dan daftar, atau akun yang sedang masuk. */
export function RuangPengurus({ namaDirektur, kepala }: { namaDirektur: string; kepala: Kepala[] }) {
  const sesi = useSesi();
  // Tautan undangan memakai /pengurus#daftar.
  const daftar = useSyncExternalStore(pantauTanda, () => location.hash === "#daftar", () => false);

  if (sesi) {
    return (
      <>
        <Akun sesi={sesi} nama={sesi.nama ?? namaDirektur} />
        {!sesi.nama && <KelolaPengurus sesi={sesi} kepala={kepala} />}
      </>
    );
  }
  return (
    <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-14 [--tunda:260ms] gap-y-10 p-[clamp(18px,3vw,44px)]">
      <section aria-label="Masuk atau daftar" className="min-w-0 flex-[1_1_360px] rounded-kartu border border-garis bg-kertas p-[clamp(16px,2vw,28px)]">
        <PintuPengurus key={String(daftar)} daftar={daftar} />
      </section>
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-9">
        <section aria-labelledby="cara-daftar" className="flex flex-col gap-3">
          <h2 id="cara-daftar" className="judul text-[27px] leading-tight">
            Cara mendaftar
          </h2>
          <ol className="flex flex-col gap-3">
            {LANGKAH.map((l, i) => (
              <li key={l} className="flex gap-3.5">
                <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-tombol bg-utama font-bold text-kertas">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-pretty">{l}</span>
              </li>
            ))}
          </ol>
          <p className="text-pretty">
            <strong>Kepala Bidang</strong> tidak perlu mendaftar. Pilih bidangmu di “Masuk sebagai”, lalu tulis kode dari Direktur.
          </p>
        </section>
        <section aria-labelledby="hak" className="flex flex-col gap-3">
          <h2 id="hak" className="judul text-[27px] leading-tight">
            Yang bisa dilakukan
          </h2>
          <ul className="flex flex-col gap-2.5">
            {HAK.map(([siapa, apa]) => (
              <li key={siapa} className="border-l-4 border-emas pl-4 text-pretty">
                <strong>{siapa}</strong> bisa {apa}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Akun({ sesi, nama }: { sesi: Sesi; nama: string }) {
  const hak = sesi.jabatan === "anggota" ? HAK[0] : sesi.jabatan ? HAK[1] : HAK[2];
  return (
    <section
      aria-labelledby="akun"
      style={gayaBidang(cariAsal(sesi.asal))}
      className="gerak-[naik] panel flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-l-[6px] border-l-aksen p-[clamp(18px,3vw,44px)]"
    >
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2">
        <p className="font-semibold text-redup">Kamu masuk sebagai</p>
        <h2 id="akun" className="judul text-[clamp(26px,3.2vw,36px)] leading-tight break-words">
          {nama}
        </h2>
        <p className="text-lg font-semibold text-aksen-tua">{tulisJabatan(sesi)}</p>
        <p className="max-w-[36em] text-pretty">Kamu bisa {hak[1]}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Link href="/kalender" className={TOMBOL_UTAMA}>
          <Ikon nama="simpan" />
          Tambah jadwal di kalender
        </Link>
        <button type="button" onClick={() => keluar(sesi)} className={TOMBOL_BIASA}>
          Keluar
        </button>
      </div>
    </section>
  );
}
