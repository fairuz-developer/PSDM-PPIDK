"use client";

import { useState } from "react";
import { adalahDirektur, cariAsal, semuaAsal, semuaJenis, tulisJabatan } from "@/lib/asal";
import { panggil, tulisGalat, type BarisJadwal } from "@/lib/jadwal";
import { tambahHari, tulisJamKairo } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { JamSetempat } from "./JamSetempat";

/** Formulir untuk menambah jadwal, atau mengubahnya kalau `lama` diisi. */
export function FormJadwal({
  sesi,
  lama,
  tanggal,
  onTersimpan,
  onSesiHabis,
  onTutup,
}: {
  sesi: Sesi | null;
  lama?: Proker;
  /** Tanggal yang sudah terisi di jadwal baru. */
  tanggal: string;
  onTersimpan: (baris: BarisJadwal) => void;
  onSesiHabis: () => void;
  onTutup: () => void;
}) {
  const saya = sesi && cariAsal(sesi.asal);
  const [jamMulai, jamSelesai] = lama?.jam?.split("-") ?? [];
  const [isi, setIsi] = useState({
    nama: lama?.nama ?? "",
    asal: lama?.bidang.slug ?? sesi?.asal ?? "",
    jenis: lama?.jenis?.id ?? "",
    tanggal_mulai: lama?.tanggalMulai ?? tanggal,
    tanggal_selesai: lama?.tanggalSelesai ?? tanggal,
    jam_mulai: jamMulai ?? "",
    jam_selesai: jamSelesai ?? "",
    tempat: lama?.tempat ?? "",
    keterangan: lama?.deskripsi ?? "",
  });
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const kolom = (nama: keyof typeof isi) => ({
    value: isi[nama],
    onChange: (e: { target: { value: string } }) => setIsi({ ...isi, [nama]: e.target.value }),
    className: ISIAN,
  });
  const jam = isi.jam_mulai && [isi.jam_mulai, isi.jam_selesai].filter(Boolean).join("-");

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    if (isi.jam_mulai && isi.jam_mulai === isi.jam_selesai) return setGalat("Jam mulai dan jam selesai tidak boleh sama.");
    setGalat("");
    setSibuk(true);
    const hasil = await panggil<{ jadwal: BarisJadwal }>("simpan_jadwal", {
      p_token: sesi?.token ?? "",
      p_id: lama?.id ?? null,
      p_isi: { ...isi, jam_mulai: isi.jam_mulai || null, jam_selesai: (isi.jam_mulai && isi.jam_selesai) || null },
    });
    setSibuk(false);
    if (!hasil.galat) return onTersimpan(hasil.jadwal);
    setGalat(tulisGalat(hasil.galat));
    if (hasil.galat === "sesi-habis") onSesiHabis();
  }

  return (
    <Dialog
      atas={sesi ? [sesi.nama, tulisJabatan(sesi)].filter(Boolean).join(", ") : "Khusus pengurus"}
      judul={lama ? "Ubah jadwal" : "Tambah jadwal"}
      latar="bg-utama"
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <Kolom nama="Nama acara">
          <input required minLength={3} maxLength={120} autoComplete="off" {...kolom("nama")} />
        </Kolom>
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Dari">
            <select required {...kolom("asal")}>
              {semuaAsal
                .filter((a) => !saya || adalahDirektur(saya) || a.slug === saya.slug || a.slug === isi.asal)
                .map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.nama}
                  </option>
                ))}
            </select>
          </Kolom>
          <Kolom nama="Jenis acara">
            <select required {...kolom("jenis")}>
              <option value="" disabled>
                Pilih jenis
              </option>
              {semuaJenis.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom nama="Tanggal mulai">
            <input
              type="date"
              required
              min="2026-01-01"
              max="2099-12-31"
              {...kolom("tanggal_mulai")}
              onChange={({ target: { value: mulai } }) =>
                // Tanggal selesai ikut bergeser selama acaranya sehari.
                setIsi({ ...isi, tanggal_mulai: mulai, tanggal_selesai: isi.tanggal_selesai > mulai && isi.tanggal_selesai !== isi.tanggal_mulai ? isi.tanggal_selesai : mulai })
              }
            />
          </Kolom>
          <Kolom nama="Tanggal selesai">
            <input
              type="date"
              required
              min={isi.tanggal_mulai || undefined}
              max={isi.tanggal_mulai ? tambahHari(isi.tanggal_mulai, 366) : undefined}
              {...kolom("tanggal_selesai")}
            />
          </Kolom>
          <Kolom nama="Jam mulai, waktu Kairo">
            <input type="time" required={!!isi.jam_selesai} {...kolom("jam_mulai")} />
          </Kolom>
          <Kolom nama="Jam selesai, waktu Kairo">
            <input type="time" {...kolom("jam_selesai")} />
          </Kolom>
        </div>
        <div className="-mt-2 text-base text-redup">
          {jam && isi.tanggal_mulai ? (
            <>
              {tulisJamKairo(jam, isi.tanggal_mulai)}
              <JamSetempat jam={jam} tanggal={isi.tanggal_mulai} className="font-semibold text-tinta" />
            </>
          ) : (
            "Jam boleh dikosongkan kalau acaranya seharian atau belum pasti."
          )}
        </div>
        <Kolom nama="Tempat" bantuan="Boleh dikosongkan. Website ini terbuka untuk umum, jadi jangan menulis link Zoom acara internal.">
          <input maxLength={200} autoComplete="off" {...kolom("tempat")} />
        </Kolom>
        <Kolom nama="Keterangan" bantuan="Boleh dikosongkan.">
          <textarea rows={3} maxLength={1000} {...kolom("keterangan")} />
        </Kolom>
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : "Simpan jadwal"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}
