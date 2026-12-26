"use client";

import { useState } from "react";
import { adalahDirektur, semuaAsal, semuaJabatan } from "@/lib/asal";
import { panggil, tulisGalat } from "@/lib/jadwal";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { ISIAN, Kolom, KolomKode, PesanGalat, TOMBOL_UTAMA } from "./Formulir";

/** Formulir masuk dan daftar, dipakai di halaman Pengurus dan di jendela kalender. */
export function PintuPengurus({ daftar = false, onMasuk }: { daftar?: boolean; onMasuk?: () => void }) {
  const [baru, setBaru] = useState(daftar);
  const [isi, setIsi] = useState({ asal: "", nama: "", jabatan: "", kodeBidang: "", kode: "" });
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const direktur = adalahDirektur({ slug: isi.asal });
  const kolom = (nama: keyof typeof isi) => ({
    value: isi[nama],
    onChange: (e: { target: { value: string } }) => setIsi({ ...isi, [nama]: e.target.value }),
  });

  function pilih(jadiBaru: boolean) {
    setBaru(jadiBaru);
    setIsi({ ...isi, asal: jadiBaru && direktur ? "" : isi.asal, kode: "" });
    setGalat("");
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    setGalat("");
    setSibuk(true);
    const akun = { p_asal: isi.asal, p_nama: isi.nama, p_kode: isi.kode };
    const hasil = await (baru
      ? panggil<Sesi>("daftar", { ...akun, p_jabatan: isi.jabatan, p_kode_bidang: isi.kodeBidang })
      : direktur
        ? panggil<Sesi>("masuk", { p_asal: isi.asal, p_kode: isi.kode })
        : panggil<Sesi>("masuk_pengurus", akun));
    setSibuk(false);
    if (hasil.galat) return setGalat(tulisGalat(hasil.galat));
    aturSesi(hasil);
    onMasuk?.();
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-5">
      <div role="group" aria-label="Punya akun" className="grid grid-cols-2 rounded-tombol bg-lembut p-1">
        {[false, true].map((b) => (
          <button
            key={String(b)}
            type="button"
            aria-pressed={baru === b}
            onClick={() => pilih(b)}
            className={`min-h-11 rounded-tombol px-2 text-base font-semibold ${baru === b ? "bg-kertas" : "hover:bg-kertas/50"}`}
          >
            {b ? "Daftar baru" : "Sudah terdaftar"}
          </button>
        ))}
      </div>
      <div key={String(baru)} className="gerak-[naik] flex flex-col gap-5 [--lama:0.5s]">
        <Kolom nama={baru ? "Bidang" : "Masuk sebagai"}>
          <select required {...kolom("asal")} className={ISIAN}>
            <option value="" disabled>
              Pilih dulu
            </option>
            {semuaAsal
              .filter((a) => !baru || !adalahDirektur(a))
              .map((a) => (
                <option key={a.slug} value={a.slug}>
                  {baru || adalahDirektur(a) ? a.nama : `Bidang ${a.nama}`}
                </option>
              ))}
          </select>
        </Kolom>
        {baru && (
          <Kolom nama="Jabatan">
            <select required {...kolom("jabatan")} className={ISIAN}>
              <option value="" disabled>
                Pilih dulu
              </option>
              {semuaJabatan.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Kolom>
        )}
        {!direktur && (
          <Kolom nama="Nama" bantuan={baru ? "Dipakai setiap kali masuk. Hanya Direktur yang bisa melihat daftarnya." : "Tulis persis seperti saat mendaftar."}>
            <input required minLength={3} maxLength={80} autoComplete="username" autoCapitalize="words" spellCheck={false} {...kolom("nama")} className={ISIAN} />
          </Kolom>
        )}
        {baru && (
          <KolomKode
            nama="Kode bidang"
            bantuan="Kode dari Direktur, sebagai tanda bahwa kamu pengurus bidang ini."
            autoComplete="off"
            {...kolom("kodeBidang")}
          />
        )}
        {baru ? (
          <KolomKode
            nama="Buat kode pribadi"
            bantuan="Minimal 8 karakter dengan huruf dan angka, tanpa namamu. Kode ini yang kamu pakai untuk masuk dan menambah jadwal."
            autoComplete="new-password"
            minLength={8}
            {...kolom("kode")}
          />
        ) : (
          <KolomKode
            nama={direktur ? "Kode Direktur" : "Kode pribadi"}
            bantuan={direktur ? "Kalau lupa, buat kode baru lewat Supabase. Caranya ada di README." : "Kalau lupa, minta Direktur menggantinya."}
            autoComplete="current-password"
            {...kolom("kode")}
          />
        )}
      </div>
      <PesanGalat>{galat}</PesanGalat>
      <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
        {sibuk ? "Memeriksa" : baru ? "Daftar dan masuk" : "Masuk"}
      </button>
    </form>
  );
}
