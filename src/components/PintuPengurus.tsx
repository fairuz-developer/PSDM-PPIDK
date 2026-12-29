"use client";

import Link from "next/link";
import { useState } from "react";
import { adalahBidang, semuaAsal, semuaPeran } from "@/lib/asal";
import { panggil, tulisGalat } from "@/lib/jadwal";
import type { Peran } from "@/lib/tipe";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { ISIAN, Kolom, KolomKode, PesanGalat, Pilihan, TOMBOL_UTAMA } from "./Formulir";
import { Ikon } from "./Ikon";

const semuaBidang = semuaAsal.filter(adalahBidang).map(({ slug, nama, warna }) => ({ id: slug, nama, warna }));

const BANTUAN: Partial<Record<Peran, string>> = {
  direktur: "Kalau lupa, buat kode baru lewat Supabase. Caranya ada di README.",
  bph: "Kode dari Direktur PSDM.",
  kepala: "Kepala dan Sekretaris Bidang memakai kode yang sama. Kalau lupa, tanya Direktur.",
  admin: "Kode dari Direktur. Administrator mengurus akun dan sistem, bukan tugas bidang.",
  sekretaris: "Sama dengan kode Kepala Bidangmu. Kalau lupa, tanya Direktur.",
};

/** Formulir masuk, dipakai di halaman Pengurus dan di jendela kalender. Isiannya mengikuti peran yang dipilih. */
export function PintuPengurus({ onMasuk }: { onMasuk?: () => void }) {
  const [isi, setIsi] = useState<{ peran: Peran | ""; asal: string; nama: string; kode: string }>({ peran: "", asal: "", nama: "", kode: "" });
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const peran = semuaPeran.find((p) => p.id === isi.peran);

  function ubah(baru: Partial<typeof isi>) {
    setIsi((lalu) => ({ ...lalu, ...baru }));
    setGalat("");
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk || !peran) return;
    setGalat("");
    setSibuk(true);
    const hasil = await panggil<Sesi>("masuk", {
      p_peran: peran.id,
      p_asal: peran.bidang ? isi.asal : null,
      p_nama: peran.isiNama ? isi.nama : null,
      p_kode: peran.kode ? isi.kode : null,
    });
    setSibuk(false);
    if (hasil.galat) return setGalat(tulisGalat(hasil.galat));
    aturSesi(hasil);
    onMasuk?.();
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-6">
      <Pilihan nama="Masuk sebagai" pilihan={semuaPeran} nilai={isi.peran} onPilih={(id) => ubah({ peran: id, kode: "" })} className="grid-cols-2 *:last:odd:col-span-2" />
      {peran && (
        <div key={peran.id} className="gerak-[naik] flex flex-col gap-6 [--lama:0.45s]">
          {peran.bidang && <Pilihan nama="Bidang" pilihan={semuaBidang} nilai={isi.asal} onPilih={(id) => ubah({ asal: id })} />}
          {peran.isiNama && (
            <Kolom nama="Nama" bantuan="Dicatat di setiap perubahan yang kamu buat.">
              <input
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                autoCapitalize="words"
                spellCheck={false}
                value={isi.nama}
                onChange={(e) => ubah({ nama: e.target.value })}
                className={ISIAN}
              />
            </Kolom>
          )}
          {peran.kode && (
            <KolomKode nama={peran.kode} bantuan={BANTUAN[peran.id]} autoComplete="current-password" value={isi.kode} onChange={(e) => ubah({ kode: e.target.value })} />
          )}
        </div>
      )}
      <PesanGalat>{galat}</PesanGalat>
      <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
        {sibuk ? "Memeriksa" : "Masuk"}
      </button>
      <Link href="/panduan" className="flex min-h-11 items-center gap-2 self-start font-semibold underline underline-offset-4">
        <Ikon nama="putar" ukuran={16} />
        Lihat cara masuk
      </Link>
    </form>
  );
}
