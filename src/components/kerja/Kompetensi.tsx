"use client";

import Link from "next/link";
import { useState } from "react";
import { adalahBidang, semuaAsal } from "@/lib/asal";
import { unduhTabel } from "@/lib/berkas";
import { namaBidang, warnaBidang } from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { useAmbil } from "@/lib/useKerja";
import { TOMBOL_BIASA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Panggung } from "../Panggung";
import { Bagian, Cari, Kosong, Memuat, Saring } from "./Bagian";

type Orang = { id: string; nama: string; bidang: string; asal_ppi: string | null; studi: string | null; keahlian: string[] | null; sertifikasi: string[]; prestasi: { tanggal: string | null; isi: string }[] };

/** Siapa bisa apa: keahlian dari database anggota, sertifikasi, dan catatan prestasinya. */
export function HalamanKompetensi() {
  const { data, galat, muat } = useAmbil<{ anggota: Orang[] }>("kompetensi");
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [keahlian, setKeahlian] = useState("");
  const semua = data?.anggota ?? [];
  const hitung = new Map<string, { nama: string; n: number }>();
  for (const k of semua.flatMap((o) => o.keahlian ?? [])) {
    const kunci = k.toLowerCase();
    hitung.set(kunci, { nama: hitung.get(kunci)?.nama ?? k, n: (hitung.get(kunci)?.n ?? 0) + 1 });
  }
  const teratas = [...hitung].toSorted((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], "id")).slice(0, 16);
  const adaBidang = semuaAsal.filter((b) => adalahBidang(b) && semua.some((o) => o.bidang === b.slug));
  const kata = cari.trim().toLowerCase();
  const tampil = semua.filter(
    (o) =>
      (!bidang || o.bidang === bidang) &&
      (!keahlian || o.keahlian?.some((k) => k.toLowerCase() === keahlian)) &&
      [o.nama, o.asal_ppi, o.studi, ...(o.keahlian ?? []), ...o.sertifikasi, ...o.prestasi.map((p) => p.isi)].join(" ").toLowerCase().includes(kata),
  );

  return (
    <>
      <Panggung judul="Kompetensi anggota" ikon="toga" ringkas>
        Cari siapa yang punya keahlian tertentu. Keahlian dan prestasinya diisi di halaman Anggota.
      </Panggung>
      <Bagian judul="Keahlian terbanyak" ket="Pilih satu untuk melihat siapa saja yang memilikinya.">
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !teratas.length && (
          <Kosong>
            Belum ada keahlian yang dicatat. Isi dulu di halaman{" "}
            <Link href="/pengurus/anggota" className="font-semibold underline underline-offset-4">
              Anggota
            </Link>
            .
          </Kosong>
        )}
        <ul className="flex flex-wrap gap-2.5 empty:hidden">
          {teratas.map(([kunci, { nama, n }]) => (
            <li key={kunci}>
              <button
                type="button"
                aria-pressed={keahlian === kunci}
                onClick={() => setKeahlian(keahlian === kunci ? "" : kunci)}
                className={`flex min-h-11 items-center gap-2 rounded-tombol border px-3.5 text-base font-semibold ${keahlian === kunci ? "border-utama bg-utama text-kertas" : "border-putus bg-kertas hover:bg-lembut"}`}
              >
                {nama}
                <span className={keahlian === kunci ? "" : "text-redup"}>{n}</span>
              </button>
            </li>
          ))}
        </ul>
      </Bagian>
      {semua.length > 0 && (
        <Bagian judul="Daftar kompetensi" ket={`${tampil.length} dari ${semua.length} anggota aktif`}>
          <div className="flex flex-wrap items-end gap-3">
            <Cari nama="Cari nama, keahlian, atau prestasi" nilai={cari} onUbah={setCari} />
            {adaBidang.length > 1 && <Saring nama="Bidang" nilai={bidang} semua="Semua" pilihan={adaBidang.map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          </div>
          {!tampil.length && <Kosong>Tidak ada yang cocok.</Kosong>}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3 empty:hidden">
            {tampil.map((o) => (
              <li key={o.id} style={gayaBidang(warnaBidang(o.bidang))} className="flex flex-col gap-2.5 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas p-4 text-base leading-snug">
                <Link href={`/pengurus/anggota?buka=${o.id}`} className="min-h-11 text-lg font-bold break-words underline-offset-4 hover:underline">
                  {o.nama}
                  <span className="block text-base font-normal text-redup">{[namaBidang(o.bidang), o.asal_ppi, o.studi].filter(Boolean).join(", ")}</span>
                </Link>
                {!!o.keahlian?.length && (
                  <ul aria-label="Keahlian" className="flex flex-wrap gap-1.5">
                    {o.keahlian.map((k) => (
                      <li key={k} className="rounded-tombol bg-aksen-muda px-2.5 py-1 text-[0.9375rem] font-semibold break-words text-aksen-tua">
                        {k}
                      </li>
                    ))}
                  </ul>
                )}
                {o.sertifikasi.length > 0 && (
                  <p className="break-words">
                    <strong>Sertifikasi:</strong> {o.sertifikasi.join(", ")}
                  </p>
                )}
                {o.prestasi.length > 0 && (
                  <p className="break-words">
                    <strong>Prestasi:</strong> {o.prestasi.map((p) => p.isi).join(", ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {tampil.length > 0 && (
            <button
              type="button"
              onClick={() =>
                unduhTabel("Kompetensi anggota", [
                  ["Nama", "Bidang", "Asal PPI", "Studi", "Keahlian", "Sertifikasi", "Prestasi"],
                  ...tampil.map((o) => [o.nama, namaBidang(o.bidang), o.asal_ppi, o.studi, o.keahlian?.join("; "), o.sertifikasi.join("; "), o.prestasi.map((p) => p.isi).join("; ")]),
                ])
              }
              className={`${TOMBOL_BIASA} self-start`}
            >
              <Ikon nama="unduh" />
              Unduh tabel
            </button>
          )}
        </Bagian>
      )}
    </>
  );
}
