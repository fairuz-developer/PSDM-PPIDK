"use client";

import { useState } from "react";
import { adalahBidang, semuaAsal } from "@/lib/asal";
import { namaBidang, pengelola, tulisSiapa, warnaBidang, type Pengumuman } from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { useKirim } from "@/lib/useKerja";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Label, Lalu, Teks, TombolHapus } from "./Bagian";

export function KartuPengumuman({ p, sesi, onUbah }: { p: Pengumuman; sesi: Sesi; onUbah?: () => void }) {
  return (
    <li
      style={gayaBidang(warnaBidang(p.bidang))}
      className={`flex flex-col gap-2 rounded-kartu border bg-kertas p-4 ${p.penting ? "border-2 border-emas" : "border-garis"} border-l-[6px]! border-l-aksen!`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="min-w-0 flex-[1_1_200px] text-lg leading-snug font-bold break-words">{p.judul}</h3>
        {p.penting && <Label nada="kuat">Penting</Label>}
      </div>
      <Teks>{p.isi}</Teks>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-base text-redup">
        <span>
          {[p.penulis, p.bidang ? `untuk Bidang ${namaBidang(p.bidang)}` : "untuk seluruh direktorat"].filter(Boolean).join(", ").replace(/^u/, "U")}, <Lalu pada={p.dibuat} />
        </span>
        {onUbah && pengelola(sesi, p.bidang) && (
          <button type="button" onClick={onUbah} aria-label={`Ubah pengumuman ${p.judul}`} className="min-h-11 font-semibold text-tinta underline underline-offset-4">
            Ubah
          </button>
        )}
      </div>
    </li>
  );
}

export function FormPengumuman({ sesi, lama, onTutup }: { sesi: Sesi; lama?: Pengumuman; onTutup: () => void }) {
  const direktur = sesi.peran === "direktur";
  const [isi, setIsi] = useState({
    judul: lama?.judul ?? "",
    isi: lama?.isi ?? "",
    bidang: lama ? (lama.bidang ?? "") : direktur ? "" : sesi.asal,
    penting: lama?.penting ?? false,
    sampai: lama?.sampai ?? "",
  });
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, kirim } = useKirim();

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (await kirim("simpan_pengumuman", { p_id: lama?.id ?? null, p_isi: { ...isi, sampai: isi.sampai || null, penulis: tulisSiapa(sesi) } })) onTutup();
  }

  return (
    <Dialog atas="Pengumuman resmi" judul={lama ? "Ubah pengumuman" : "Tulis pengumuman"} latar="bg-utama" tutupDiLuar={false} onTutup={onTutup}>
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <Kolom nama="Judul">
          <input required minLength={3} maxLength={160} value={isi.judul} onChange={(e) => setIsi({ ...isi, judul: e.target.value })} className={ISIAN} />
        </Kolom>
        <Kolom nama="Isi" bantuan="Terlihat oleh semua anggota yang masuk, dan anggota masuk tanpa kode. Jangan menulis kata sandi atau link Zoom internal.">
          <textarea required rows={5} minLength={3} maxLength={4000} value={isi.isi} onChange={(e) => setIsi({ ...isi, isi: e.target.value })} className={ISIAN} />
        </Kolom>
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Untuk">
            <select value={isi.bidang} onChange={(e) => setIsi({ ...isi, bidang: e.target.value })} className={ISIAN}>
              {direktur && <option value="">Seluruh direktorat</option>}
              {semuaAsal.filter((a) => adalahBidang(a) && pengelola(sesi, a.slug)).map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.nama}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom nama="Tampil sampai" bantuan="Kosongkan kalau tidak ada batasnya.">
            <input type="date" value={isi.sampai} onChange={(e) => setIsi({ ...isi, sampai: e.target.value })} className={ISIAN} />
          </Kolom>
        </div>
        <Centang nyala={isi.penting} onUbah={(penting) => setIsi({ ...isi, penting })}>
          Tandai penting, supaya selalu di urutan teratas
        </Centang>
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : lama ? "Simpan perubahan" : "Umumkan"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
        {lama && (
          <TombolHapus
            yakin={yakin}
            sibuk={sibuk}
            tanya="Hapus pengumuman ini untuk semua orang?"
            onYakin={setYakin}
            onHapus={async () => {
              if (await kirim("hapus_pengumuman", { p_id: lama.id })) onTutup();
            }}
          />
        )}
      </form>
    </Dialog>
  );
}

export function Centang({ nyala, onUbah, children }: { nyala: boolean; onUbah: (nyala: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={nyala} onChange={(e) => onUbah(e.target.checked)} className="size-6 flex-none accent-utama" />
      <span className="font-semibold text-pretty">{children}</span>
    </label>
  );
}
