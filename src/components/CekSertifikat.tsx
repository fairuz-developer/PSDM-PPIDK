"use client";

import { useState } from "react";
import { cariAsal } from "@/lib/asal";
import { panggil, tulisGalat } from "@/lib/jadwal";
import type { Sertifikat } from "@/lib/modul";
import { tulisAntara, tulisTanggal } from "@/lib/tanggal";
import { ISIAN, Kolom, PesanGalat, TOMBOL_UTAMA } from "./Formulir";
import { Berhasil } from "./Umum";

export function CekSertifikat() {
  const [kode, setKode] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<{ kode: string; s: Omit<Sertifikat, "penerbit"> | null } | null>(null);

  async function cek(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    setSibuk(true);
    const h = await panggil<{ sertifikat: Omit<Sertifikat, "penerbit"> | null }>("cek_sertifikat", { p_kode: kode });
    setSibuk(false);
    setGalat(h.galat ? tulisGalat(h.galat) : "");
    setHasil(h.galat ? null : { kode: kode.trim(), s: h.sertifikat });
  }
  const s = hasil?.s;

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={cek} className="flex flex-col gap-4">
        <Kolom nama="Nomor sertifikat" bantuan="Ada di bagian paling bawah sertifikat, misalnya abcd-efgh-jkmn.">
          <input required minLength={6} maxLength={40} autoCapitalize="none" autoCorrect="off" spellCheck={false} value={kode} onChange={(e) => setKode(e.target.value)} className={`${ISIAN} font-mono`} />
        </Kolom>
        <button disabled={sibuk} className={`${TOMBOL_UTAMA} self-start max-sm:w-full`}>
          {sibuk ? "Memeriksa" : "Periksa"}
        </button>
      </form>
      <PesanGalat>{galat || (hasil && !s ? `Nomor “${hasil.kode}” tidak ditemukan. Periksa lagi hurufnya. Kalau tetap tidak ada, sertifikat itu bukan dari direktorat ini atau sudah dicabut.` : "")}</PesanGalat>
      {s && (
        <Berhasil key={s.kode} judul="Sertifikat ini asli">
          <dl className="grid gap-x-6 gap-y-1.5 text-base sm:grid-cols-[auto_1fr]">
            {[
              ["Nama", s.nama],
              ["Sebagai", s.sebagai],
              ["Kegiatan", s.kegiatan],
              ["Waktu", tulisAntara(s.mulai, s.selesai ?? s.mulai)],
              ["Penyelenggara", s.bidang ? `Bidang ${cariAsal(s.bidang).nama}` : "Direktorat PSDM"],
              ["Diterbitkan", tulisTanggal(s.dibuat.slice(0, 10))],
              ["Nomor", s.kode],
            ].map(([nama, isi]) => (
              <div key={nama} className="contents">
                <dt className="text-redup">{nama}</dt>
                <dd className="font-bold break-words max-sm:mb-1.5">{isi}</dd>
              </div>
            ))}
          </dl>
        </Berhasil>
      )}
    </div>
  );
}
