"use client";

import { useEffect, useState } from "react";
import { cariAsal } from "@/lib/asal";
import { panggil } from "@/lib/jadwal";
import { tulisPelaku } from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import type { Orang, Peran } from "@/lib/tipe";
import { useKirim } from "@/lib/useKerja";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { Lalu, TombolHapus } from "./kerja/Bagian";
import { PilihFoto } from "./PilihFoto";

/** Yang boleh dilakukan orang yang masuk terhadap satu pengurus. */
export type Izin = { oleh: { peran: Peran; asal: string; nama?: string | null } | { peran?: undefined }; diubah: string; hapus: boolean; kembali: boolean };

const JABATAN = ["Kepala Bidang", "Sekretaris Bidang", "Anggota"];

/** Menambah atau mengubah satu pengurus dari halaman Struktur. */
export function FormPengurus({
  sesi,
  bidang,
  lama,
  izin,
  profil,
  onSelesai,
  onTutup,
}: {
  sesi: Sesi;
  /** `slug` bidangnya, atau "direktur". */
  bidang: string;
  lama?: Orang;
  izin?: Izin;
  /** Dibuka dari foto profil di Dashboard. Isinya dipakai kalau orangnya belum ada di Struktur. */
  profil?: { nama: string; jabatan: string };
  onSelesai: (id?: string) => void;
  onTutup: () => void;
}) {
  const [isi, setIsi] = useState({ nama: lama?.nama ?? profil?.nama ?? "", asal_ppi: lama?.asalPPI ?? "", jabatan: lama?.jabatan ?? profil?.jabatan ?? "Anggota", whatsapp: lama?.whatsapp ?? "" });
  // undefined: fotonya tidak diubah.
  const [foto, setFoto] = useState<string | null | undefined>(undefined);
  const [fotoLama, setFotoLama] = useState<string | null>(null);
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const pimpinan = lama?.jabatan === "Direktur" || lama?.jabatan === "Kepala Bidang";
  const teks = (kolom: keyof typeof isi) => ({
    value: isi[kolom],
    onChange: (e: { target: { value: string } }) => setIsi((lalu) => ({ ...lalu, [kolom]: e.target.value })),
    className: ISIAN,
  });

  const id = lama?.data;
  const berfoto = !!lama?.versi;
  useEffect(() => {
    if (!id || !berfoto) return;
    let batal = false;
    panggil<{ foto: string | null }>("foto_publik", { p_id: id }).then((h) => !batal && !h.galat && setFotoLama(h.foto));
    return () => {
      batal = true;
    };
  }, [id, berfoto]);

  async function selesai(janji: Promise<{ id?: string } | null>) {
    const hasil = await janji;
    if (!hasil) return;
    onSelesai(hasil.id);
    onTutup();
  }

  return (
    <Dialog
      atas={bidang === "direktur" ? "Direktur" : cariAsal(bidang).nama}
      judul={profil ? "Foto dan data profil" : lama ? "Ubah data" : "Tambah anggota"}
      gaya={gayaBidang(cariAsal(bidang))}
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          selesai(kirim("simpan_struktur", { p_id: id ?? null, p_isi: { ...isi, bidang, ...(foto !== undefined && { foto }) } }));
        }}
        className="flex flex-col gap-5"
      >
        <PilihFoto isi={foto === undefined ? fotoLama : foto} nama={isi.nama} onPilih={setFoto} onGalat={setGalat} />
        {profil && <p className="-mt-2 text-base text-pretty text-redup">Foto dan data ini juga tampil di halaman Struktur, yang terbuka untuk umum.</p>}
        <Kolom nama="Nama" bantuan={pimpinan && "Kalau orangnya berganti, tulis nama yang baru di sini."}>
          <input required minLength={2} maxLength={80} autoComplete="off" autoCapitalize="words" spellCheck={false} {...teks("nama")} />
        </Kolom>
        <Kolom nama="Asal PPI" bantuan="Misalnya PPI Yaman atau HPMI Yordania.">
          <input required maxLength={80} autoComplete="off" {...teks("asal_ppi")} />
        </Kolom>
        {sesi.peran !== "anggota" && !profil && lama?.jabatan !== "Direktur" && (
          <Kolom nama="Jabatan">
            <select {...teks("jabatan")}>
              {[...new Set([...JABATAN, isi.jabatan])].map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </Kolom>
        )}
        {isi.jabatan === "Kepala Bidang" && (
          <Kolom nama="Nomor WhatsApp" bantuan="Dengan kode negara, misalnya +62. Dipakai tombol Hubungi Kepala Bidang, jadi terlihat oleh umum.">
            <input type="tel" maxLength={20} {...teks("whatsapp")} />
          </Kolom>
        )}
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : "Simpan"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
        {izin?.oleh.peran && (
          <p className="text-base text-redup">
            Terakhir diubah oleh <strong>{tulisPelaku(izin.oleh)}</strong>, <Lalu pada={izin.diubah} />.
          </p>
        )}
        {izin?.kembali && (
          <button type="button" disabled={sibuk} onClick={() => selesai(kirim("kembalikan_struktur", { p_id: id }))} className={`${TOMBOL_BIASA} self-start`}>
            Batalkan ubahan anggota
          </button>
        )}
        {izin?.hapus && !pimpinan && (
          <TombolHapus yakin={yakin} sibuk={sibuk} tanya={`Hapus ${lama?.nama} dari struktur?`} onYakin={setYakin} onHapus={() => selesai(kirim("hapus_anggota", { p_id: id }))} />
        )}
      </form>
    </Dialog>
  );
}
