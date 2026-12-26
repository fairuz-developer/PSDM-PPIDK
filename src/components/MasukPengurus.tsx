"use client";

import { useState } from "react";
import { adalahDirektur, semuaAsal } from "@/lib/asal";
import { panggil, tulisGalat } from "@/lib/jadwal";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_UTAMA } from "./Formulir";

export function MasukPengurus({ onMasuk, onTutup }: { onMasuk: () => void; onTutup: () => void }) {
  const [asal, setAsal] = useState("");
  const [kode, setKode] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    setSibuk(true);
    const hasil = await panggil<Sesi>("masuk", { p_asal: asal, p_kode: kode });
    setSibuk(false);
    if (hasil.galat) return setGalat(tulisGalat(hasil.galat));
    aturSesi({ token: hasil.token, asal: hasil.asal });
    onMasuk();
  }

  return (
    <Dialog atas="Khusus pengurus" judul="Masuk dulu" latar="bg-utama" lebar="max-w-[460px]" tutupDiLuar={false} onTutup={onTutup}>
      <form onSubmit={masuk} className="flex flex-col gap-5">
        <Kolom nama="Masuk sebagai">
          <select required value={asal} onChange={(e) => setAsal(e.target.value)} className={ISIAN}>
            <option value="" disabled>
              Pilih dulu
            </option>
            {semuaAsal.map((a) => (
              <option key={a.slug} value={a.slug}>
                {adalahDirektur(a) ? a.nama : `Bidang ${a.nama}`}
              </option>
            ))}
          </select>
        </Kolom>
        <Kolom nama="Kode" bantuan="Belum punya kode, atau lupa? Minta kode baru ke Direktur.">
          <input
            required
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            maxLength={40}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={ISIAN}
          />
        </Kolom>
        <PesanGalat>{galat}</PesanGalat>
        <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
          {sibuk ? "Memeriksa kode" : "Masuk"}
        </button>
      </form>
    </Dialog>
  );
}
