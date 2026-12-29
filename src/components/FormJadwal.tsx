"use client";

import { useState } from "react";
import { semuaAsal, semuaJenis, tulisPeran } from "@/lib/asal";
import { panggil, tulisGalat, type BarisJadwal } from "@/lib/jadwal";
import { tambahHari, tulisJamKairo } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { JamSetempat } from "./JamSetempat";

const AWAL = "2026-01-01";
const AKHIR = "2099-12-31";
const TAUTAN = "min-h-11 self-start text-left text-base font-semibold underline underline-offset-4 hover:decoration-2";

/** Formulir untuk menambah jadwal, atau mengubahnya kalau `lama` diisi. Semua yang masuk boleh memilih asal mana pun. */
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
  const [jamMulai, jamSelesai] = lama?.jam?.split("-") ?? [];
  const [isi, setIsi] = useState({
    nama: lama?.nama ?? "",
    // Administrator tidak punya asal di kalender, jadi memilih sendiri.
    asal: lama?.bidang.slug ?? semuaAsal.find((a) => a.slug === sesi?.asal)?.slug ?? "",
    jenis: lama?.jenis?.id ?? "",
    tanggal_mulai: lama?.tanggalMulai ?? tanggal,
    tanggal_selesai: lama?.tanggalSelesai ?? tanggal,
    jam_mulai: jamMulai ?? "",
    jam_selesai: jamSelesai ?? "",
    tempat: lama?.tempat ?? "",
    keterangan: lama?.deskripsi ?? "",
  });
  // Kosong kalau acaranya sekali atau berhari-hari berturut-turut.
  const [pertemuan, setPertemuan] = useState<string[] | null>(lama?.sesi?.map((s) => s.tanggal) ?? null);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const kolom = (nama: keyof typeof isi) => ({
    value: isi[nama],
    onChange: (e: { target: { value: string } }) => setIsi({ ...isi, [nama]: e.target.value }),
    className: ISIAN,
  });
  const tanggalPertama = pertemuan ? pertemuan.filter(Boolean).toSorted()[0] : isi.tanggal_mulai;
  const jam = isi.jam_mulai && [isi.jam_mulai, isi.jam_selesai].filter(Boolean).join("-");

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    if (isi.jam_mulai && isi.jam_mulai === isi.jam_selesai) return setGalat("Jam mulai dan jam selesai tidak boleh sama.");
    if (pertemuan && new Set(pertemuan).size < pertemuan.length) return setGalat("Ada dua pertemuan di tanggal yang sama.");
    setGalat("");
    setSibuk(true);
    const hasil = await panggil<{ jadwal: BarisJadwal }>("simpan_jadwal", {
      p_token: sesi?.token ?? "",
      ...(lama && (lama.dariForm ? { p_id: lama.id } : { p_proker: lama.id })),
      p_isi: { ...isi, pertemuan, jam_mulai: isi.jam_mulai || null, jam_selesai: (isi.jam_mulai && isi.jam_selesai) || null },
    });
    setSibuk(false);
    if (!hasil.galat) return onTersimpan(hasil.jadwal);
    setGalat(tulisGalat(hasil.galat));
    if (hasil.galat === "sesi-habis") onSesiHabis();
  }

  return (
    <Dialog
      atas={sesi ? [sesi.nama, tulisPeran(sesi)].filter(Boolean).join(", ") : "Kalender bersama"}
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
              {semuaAsal.map((a) => (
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
        </div>
        {pertemuan ? (
          <Pertemuan tanggal={pertemuan} onUbah={setPertemuan} onSatukan={() => setPertemuan(null)} />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="grid gap-5 sm:grid-cols-2">
              <Kolom nama="Tanggal mulai">
                <input
                  type="date"
                  required
                  min={AWAL}
                  max={AKHIR}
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
            </div>
            <button type="button" onClick={() => setPertemuan([isi.tanggal_mulai, isi.tanggal_selesai === isi.tanggal_mulai ? "" : isi.tanggal_selesai])} className={TAUTAN}>
              Acaranya beberapa pertemuan terpisah
            </button>
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Jam mulai, waktu Kairo">
            <input type="time" required={!!isi.jam_selesai} {...kolom("jam_mulai")} />
          </Kolom>
          <Kolom nama="Jam selesai, waktu Kairo">
            <input type="time" {...kolom("jam_selesai")} />
          </Kolom>
        </div>
        <div className="-mt-2 text-base text-redup">
          {jam && tanggalPertama ? (
            <>
              {tulisJamKairo(jam, tanggalPertama)}
              <JamSetempat jam={jam} tanggal={tanggalPertama} className="font-semibold text-tinta" />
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

function Pertemuan({ tanggal, onUbah, onSatukan }: { tanggal: string[]; onUbah: (baru: string[]) => void; onSatukan: () => void }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-1.5 font-semibold">Tanggal pertemuan</legend>
      {tanggal.map((t, i) => (
        <div key={i} className="flex items-center gap-2.5">
          <input
            type="date"
            required
            min={AWAL}
            max={AKHIR}
            aria-label={`Pertemuan ${i + 1}`}
            value={t}
            onChange={(e) => onUbah(tanggal.with(i, e.target.value))}
            className={ISIAN}
          />
          {tanggal.length > 2 && (
            <button type="button" aria-label={`Hapus pertemuan ${i + 1}`} onClick={() => onUbah(tanggal.toSpliced(i, 1))} className={TOMBOL_BIASA}>
              Hapus
            </button>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {tanggal.length < 40 && (
          <button type="button" onClick={() => onUbah([...tanggal, ""])} className={TOMBOL_BIASA}>
            Tambah pertemuan
          </button>
        )}
        <button type="button" onClick={onSatukan} className={TAUTAN}>
          Pakai tanggal mulai dan selesai saja
        </button>
      </div>
    </fieldset>
  );
}
