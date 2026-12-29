"use client";

import { useState } from "react";
import { MODUL } from "@/lib/modul";
import { ISIAN, Kolom, PesanGalat, Pilihan, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { useKiriman } from "./KegiatanUmum";
import { Berhasil, Jebakan } from "./Umum";

const JENIS = Object.entries(MODUL.masukan.isian[0].pilihan!).map(([id, nama]) => ({ id, nama }));

export function FormMasukan() {
  const [jenis, setJenis] = useState("");
  const [isi, setIsi] = useState("");
  const [jebakan, setJebakan] = useState("");
  const { sibuk, galat, terkirim, kirim, ulang } = useKiriman();

  if (terkirim)
    return (
      <Berhasil judul="Masukanmu sudah sampai">
        <p>Karena dikirim tanpa nama, Direktur tidak bisa membalasnya langsung.</p>
        <button
          type="button"
          onClick={() => {
            setIsi("");
            ulang();
          }}
          className={`${TOMBOL_BIASA} mt-4`}
        >
          Kirim yang lain
        </button>
      </Berhasil>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        kirim("kirim_masukan", { p_kategori: jenis, p_isi: isi, p_jebakan: jebakan });
      }}
      className="relative flex flex-col gap-6"
    >
      <Pilihan nama="Jenis masukan" pilihan={JENIS} nilai={jenis} onPilih={setJenis} className="grid-cols-2" />
      <Kolom nama="Isi masukan" bantuan="Jangan tulis nama atau kontakmu kalau ingin tetap tanpa nama.">
        <textarea required minLength={10} maxLength={3000} rows={7} value={isi} onChange={(e) => setIsi(e.target.value)} className={ISIAN} />
      </Kolom>
      <Jebakan nilai={jebakan} onUbah={setJebakan} />
      <PesanGalat>{galat}</PesanGalat>
      <button disabled={sibuk} className={`${TOMBOL_UTAMA} self-start max-sm:w-full`}>
        {sibuk ? "Mengirim" : "Kirim masukan"}
      </button>
    </form>
  );
}
