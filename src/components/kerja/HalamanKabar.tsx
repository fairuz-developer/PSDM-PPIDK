"use client";

import { useEffect, useState } from "react";
import type { BarisKabar, Pengumuman } from "@/lib/kerja";
import { MODUL } from "@/lib/modul";
import { tandaiDibaca, useKabar } from "@/lib/useKabar";
import { useLatar } from "@/lib/useLatar";
import { TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Panggung } from "../Panggung";
import { Riwayat } from "../Riwayat";
import { Bagian, Kosong, Memuat, Saring } from "./Bagian";
import { DaftarKabar } from "./DaftarKabar";
import { FormPengumuman, KartuPengumuman } from "./Pengumuman";
import { DaftarPerhatian, susunPerhatian } from "./Perhatian";

const BAGIAN: { id: BarisKabar["bagian"]; nama: string }[] = [
  { id: "tugas", nama: "Tugas" },
  { id: "proker", nama: "Proker" },
  { id: "laporan", nama: "Laporan" },
  { id: "jadwal", nama: "Jadwal kalender" },
  { id: "pengumuman", nama: "Pengumuman" },
  { id: "anggota", nama: "Anggota" },
  ...Object.values(MODUL).map(({ id, nama }) => ({ id, nama })),
];
const SEMULA = 15;

/** Pengingat, pengumuman, dan siapa melakukan apa. */
export function HalamanKabar() {
  const { sesi, proker, hariIni } = useLatar();
  const { kabar, dibaca } = useKabar();
  const [bagian, setBagian] = useState<BarisKabar["bagian"] | "">("");
  const [semua, setSemua] = useState(false);
  const [form, setForm] = useState<{ lama?: Pengumuman } | null>(null);
  // Tanda "baru" tetap terlihat sampai halaman ini ditinggalkan.
  const [sebelumnya, setSebelumnya] = useState("");
  if (dibaca && !sebelumnya) setSebelumnya(dibaca);

  const terbaru = kabar?.kabar[0]?.id;
  useEffect(() => {
    if (terbaru) tandaiDibaca();
  }, [terbaru]);

  const perhatian = kabar ? susunPerhatian(kabar, sesi, proker, hariIni) : [];
  const daftar = kabar?.kabar.filter((k) => !bagian || k.bagian === bagian) ?? [];
  const adaBagian = BAGIAN.filter((b) => kabar?.kabar.some((k) => k.bagian === b.id));

  return (
    <>
      <Panggung judul="Kabar dan pengingat" ikon="lonceng" ringkas>
        Diperbarui sendiri selama halaman ini terbuka.
      </Panggung>
      <Bagian judul="Perlu perhatian" ket="Persetujuan, instruksi, tugas yang tenggatnya tiga hari lagi atau sudah lewat, dan rapat terdekat.">
        {!kabar && <Memuat />}
        {kabar && !perhatian.length && <Kosong>Tidak ada yang mendesak.</Kosong>}
        <DaftarPerhatian butir={perhatian} />
      </Bagian>
      <Bagian
        judul="Pengumuman resmi"
        aksi={
          ["direktur", "kepala", "sekretaris"].includes(sesi.peran) && (
            <button type="button" onClick={() => setForm({})} className={TOMBOL_UTAMA}>
              Tulis pengumuman
            </button>
          )
        }
      >
        {!kabar && <Memuat />}
        {kabar?.pengumuman.length === 0 && <Kosong>Belum ada pengumuman.</Kosong>}
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] gap-3">
          {kabar?.pengumuman.map((p) => (
            <KartuPengumuman key={p.id} p={p} sesi={sesi} onUbah={() => setForm({ lama: p })} />
          ))}
        </ul>
      </Bagian>
      <Bagian
        judul="Catatan aktivitas"
        ket="60 kejadian terakhir yang boleh kamu lihat."
        aksi={
          adaBagian.length > 1 && (
            <div className="flex w-full sm:w-64">
              <Saring nama="Tampilkan" nilai={bagian} semua="Semua" pilihan={adaBagian} onUbah={setBagian} />
            </div>
          )
        }
      >
        {!kabar && <Memuat />}
        {kabar && !daftar.length && <Kosong>Belum ada aktivitas.</Kosong>}
        <DaftarKabar kabar={semua ? daftar : daftar.slice(0, SEMULA)} sesi={sesi} dibaca={sebelumnya} />
        {!semua && daftar.length > SEMULA && (
          <button type="button" onClick={() => setSemua(true)} className={`${TOMBOL_BIASA} self-start`}>
            Tampilkan {daftar.length - SEMULA} lagi
          </button>
        )}
      </Bagian>
      <div className="gerak-[naik] panel p-[clamp(1rem,2.6vw,2.25rem)]">
        <Riwayat sesi={sesi} />
      </div>
      {form && <FormPengumuman sesi={sesi} lama={form.lama} onTutup={() => setForm(null)} />}
    </>
  );
}
