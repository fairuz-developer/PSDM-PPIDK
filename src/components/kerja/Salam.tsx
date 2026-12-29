"use client";

import { useState } from "react";
import { tulisPeran } from "@/lib/asal";
import { tulisTanggal, ZONA } from "@/lib/tanggal";
import { useLatar } from "@/lib/useLatar";
import { useProfilku } from "@/lib/useProfilku";
import { keluar } from "@/lib/useSesi";
import { useWaktu } from "@/lib/useWaktu";
import { Dialog } from "../Dialog";
import { FormPengurus } from "../FormPengurus";
import { TOMBOL_BIASA } from "../Formulir";
import { FotoData, FotoPublik } from "../FotoData";
import { Ikon } from "../Ikon";
import { Ketikan } from "../Ketikan";
import { Panggung } from "../Panggung";

const UKURAN = "h-[6.75rem] w-[5.625rem] sm:h-[10.5rem] sm:w-[8.75rem]";

/** Sapaan yang mengikuti jam di tempat pembacanya, dengan foto profil dan jam Kairo yang berjalan. */
export function Salam() {
  const { sesi, namaku, hariIni } = useLatar();
  const { orang, jabatan, pilihan, siap, ingat, muat } = useProfilku(sesi);
  const [dibuka, setDibuka] = useState<"pilih" | "isi" | null>(null);
  const sekarang = useWaktu();
  const jam = new Date(sekarang).getHours();
  const waktu = jam >= 4 && jam < 11 ? "pagi" : jam >= 11 && jam < 15 ? "siang" : jam >= 15 && jam < 18 ? "sore" : "malam";
  const nama = orang?.nama ?? namaku;
  const baris = [`Selamat ${waktu},`, ...(nama ? [nama] : [])];
  const peran = `${tulisPeran(sesi)} ${sesi.peran === "bph" ? "" : "PSDM "}PPIDK TIMTENGKA 2026-2027`;

  const bingkai = orang?.versi ? (
    <FotoPublik id={orang.data!} versi={orang.versi} nama={orang.nama} ukuran={UKURAN} className="bg-lembut" />
  ) : (
    <FotoData nama={nama ?? tulisPeran(sesi)} ukuran={UKURAN} className="bg-lembut text-3xl text-utama sm:text-5xl" />
  );

  return (
    <>
      <Panggung
        judul={baris}
        ketik
        ikon={jam >= 5 && jam < 18 ? "matahari" : "bulan"}
        ringkas
        samping={
          jabatan ? (
            <button
              type="button"
              disabled={!siap}
              onClick={() => setDibuka(orang || !pilihan.length ? "isi" : "pilih")}
              aria-label={orang?.versi ? "Ganti foto profil" : "Tambah foto profil"}
              className="gerak-[timbul] relative block rounded-[4px] [--lama:0.5s]"
            >
              {bingkai}
              <span aria-hidden="true" className="absolute inset-x-0.5 bottom-0.5 flex items-center justify-center gap-1 bg-utama/90 sm:gap-1.5 py-1 text-[0.9375rem] leading-tight font-semibold text-kertas sm:py-1.5 sm:text-base">
                <Ikon nama="kamera" ukuran={17} tebal={2} />
                {orang?.versi ? "Ganti" : "Tambah"}
                <span className="max-sm:hidden">foto</span>
              </span>
            </button>
          ) : (
            bingkai
          )
        }
      >
        <p className="text-[1.125rem] leading-snug font-bold text-balance sm:text-[1.375rem]">
          <Ketikan teks={peran} mulai={baris.join("").length} kursor />
        </p>
        <p className="mt-1.5">
          {tulisTanggal(hariIni, true)}, pukul{" "}
          <span className="tabular-nums">{new Date(sekarang).toLocaleTimeString("id-ID", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> di Kairo
        </p>
        <button type="button" onClick={() => keluar(sesi)} className={`${TOMBOL_BIASA} mt-2.5 [--tebal:4px] sm:mt-4 sm:[--tebal:5px]`}>
          Keluar
        </button>
      </Panggung>
      {dibuka === "pilih" && (
        <Dialog atas="Foto profil" judul="Kamu yang mana?" onTutup={() => setDibuka(null)}>
          <p className="text-pretty">Pilih namamu di daftar pengurus. Cukup sekali di browser ini.</p>
          <ul className="flex flex-col gap-2.5">
            {pilihan.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => {
                    ingat(o.id);
                    setDibuka("isi");
                  }}
                  className={`${TOMBOL_BIASA} w-full flex-wrap justify-between! gap-x-4 gap-y-0 py-1.5 text-left [--tebal:3px]`}
                >
                  {o.nama}
                  <span className="font-normal text-redup">{o.asal_ppi}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setDibuka("isi")} className="min-h-11 self-start font-semibold underline underline-offset-4">
            Namaku belum ada
          </button>
        </Dialog>
      )}
      {dibuka === "isi" && jabatan && (
        <FormPengurus
          sesi={sesi}
          bidang={sesi.asal}
          lama={orang}
          profil={{ nama: sesi.nama ?? "", jabatan }}
          onSelesai={(id) => {
            if (id) ingat(id);
            muat();
          }}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
