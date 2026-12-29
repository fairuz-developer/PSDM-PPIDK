"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { cariAsal, tulisPeran } from "@/lib/asal";
import { panggil, tulisGalat, type BarisJadwal, type Galat } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import { tulisAntara } from "@/lib/tanggal";
import type { Peran } from "@/lib/tipe";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";

type Catatan = {
  id: number;
  pada: string;
  peran: Peran;
  asal: string;
  nama: string | null;
  aksi: "tambah" | "ubah" | "hapus" | "kembalikan";
  sebelum: BarisJadwal | null;
  sesudah: BarisJadwal | null;
};

const KERJA = { tambah: "menambah", ubah: "mengubah", hapus: "menghapus", kembalikan: "mengembalikan" };
const SEMULA = 8;

const BAGIAN: [string, (keyof BarisJadwal)[]][] = [
  ["nama", ["nama"]],
  ["asal", ["asal"]],
  ["jenis", ["jenis"]],
  ["tanggal", ["tanggal_mulai", "tanggal_selesai", "pertemuan"]],
  ["jam", ["jam_mulai", "jam_selesai"]],
  ["tempat", ["tempat"]],
  ["keterangan", ["keterangan"]],
];

const tulisTanggal = (b: BarisJadwal) => {
  if (!b.tanggal_mulai || !b.tanggal_selesai) return "tanpa tanggal";
  return `${b.pertemuan ? `${b.pertemuan.length} pertemuan, ` : ""}${tulisAntara(b.tanggal_mulai, b.tanggal_selesai)}`;
};

/** Misalnya "Tanggal: 16 Januari 2027 menjadi 18 Januari 2027. Tempat juga berubah." */
function rincian({ aksi, sebelum, sesudah }: Catatan) {
  if (aksi === "hapus") return sebelum?.tanggal_mulai ? tulisTanggal(sebelum) : "";
  // Proker dari berkas kembali ke isi aslinya, sedangkan jadwal tambahan hilang.
  if (!sesudah) return sebelum?.proker ? "Kembali seperti semula." : "Jadwalnya tidak ada lagi di kalender.";
  if (aksi !== "ubah" || !sebelum || sebelum.dihapus) return sesudah.dihapus ? "" : tulisTanggal(sesudah);
  const berubah = BAGIAN.filter(([, kolom]) => kolom.some((k) => JSON.stringify(sebelum[k]) !== JSON.stringify(sesudah[k]))).map(([nama]) => nama);
  const lain = berubah.filter((b) => b !== "tanggal").join(", ");
  return [
    berubah.includes("tanggal") && `Tanggal: ${tulisTanggal(sebelum)} menjadi ${tulisTanggal(sesudah)}.`,
    lain && `Yang ${berubah.includes("tanggal") ? "juga " : ""}berubah: ${lain}.`,
  ]
    .filter(Boolean)
    .join(" ") || "Tidak ada isian yang berubah.";
}

/** Siapa mengubah apa di kalender, dengan tombol untuk mengembalikannya. */
export function Riwayat({ sesi }: { sesi: Sesi }) {
  const [catatan, setCatatan] = useState<Catatan[] | null>(null);
  const [semua, setSemua] = useState(false);
  const [yakin, setYakin] = useState(0);
  const [sibuk, setSibuk] = useState(false);
  const [kabar, setKabar] = useState("");
  const [galat, setGalat] = useState("");

  function tolak(g: Galat) {
    if (g === "sesi-habis") aturSesi(null);
    else setGalat(tulisGalat(g));
  }
  const ambil = () => panggil<{ riwayat: Catatan[] }>("lihat_riwayat", { p_token: sesi.token });
  const muat = useEffectEvent(ambil);
  const tampilkan = useEffectEvent((hasil: Awaited<ReturnType<typeof ambil>>) => (hasil.galat ? tolak(hasil.galat) : setCatatan(hasil.riwayat)));
  useEffect(() => {
    let batal = false;
    muat().then((hasil) => !batal && tampilkan(hasil));
    return () => {
      batal = true;
    };
  }, [sesi.token]);

  async function kembalikan(c: Catatan) {
    if (sibuk) return;
    setSibuk(true);
    setGalat("");
    const hasil = await panggil("kembalikan", { p_token: sesi.token, p_riwayat: c.id });
    const terbaru = hasil.galat ? null : await ambil();
    setSibuk(false);
    setYakin(0);
    if (hasil.galat) return tolak(hasil.galat);
    if (terbaru && !terbaru.galat) setCatatan(terbaru.riwayat);
    setKabar(`“${(c.sebelum ?? c.sesudah)!.nama}” sudah dikembalikan.`);
  }

  return (
    <section aria-labelledby="riwayat" className="flex min-w-0 flex-[999_1_520px] flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id="riwayat" className="judul text-[clamp(1.625rem,3vw,2.125rem)] leading-tight">
          Perubahan kalender
        </h2>
        <p className="max-w-[60ch] text-pretty">Kalender bisa diubah siapa pun yang masuk. Kalau ada yang keliru, kembalikan dari sini.</p>
      </div>
      <p role="status" className={kabar ? "gerak-[naik] rounded-tombol border border-emas bg-lembut px-4 py-3 font-semibold" : "sr-only"}>
        {kabar}
      </p>
      <PesanGalat>{galat}</PesanGalat>
      {!catatan && !galat && <p className="text-redup">Memuat perubahan</p>}
      {catatan?.length === 0 && <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">Belum ada perubahan di kalender.</p>}
      <ol className="flex flex-col gap-3">
        {catatan?.slice(0, semua ? undefined : SEMULA).map((c) => {
          const jadwal = (c.sesudah ?? c.sebelum)!;
          const teks = rincian(c);
          return (
            <li
              key={c.id}
              style={gayaBidang(cariAsal(jadwal.asal))}
              className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3"
            >
              <div className="min-w-0 flex-[1_1_300px] text-base leading-snug">
                <p className="text-pretty">
                  <strong>{c.nama ?? tulisPeran(c)}</strong> {KERJA[c.aksi]} <strong>{jadwal.nama}</strong>
                </p>
                {teks && <p className="mt-0.5 text-pretty">{teks}</p>}
                <p className="mt-0.5 text-redup">
                  {c.nama && `${tulisPeran(c)}, `}
                  {new Date(c.pada).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              {yakin === c.id ? (
                <span className="flex flex-wrap items-center gap-2.5">
                  <span className="w-full text-base font-semibold">Kembalikan ke sebelum perubahan ini?</span>
                  <button type="button" onClick={() => kembalikan(c)} disabled={sibuk} className={TOMBOL_UTAMA}>
                    {sibuk ? "Mengembalikan" : "Ya, kembalikan"}
                  </button>
                  <button type="button" onClick={() => setYakin(0)} className={TOMBOL_BIASA}>
                    Batal
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Kembalikan ${jadwal.nama} ke sebelum perubahan ini`}
                  onClick={() => {
                    setYakin(c.id);
                    setKabar("");
                    setGalat("");
                  }}
                  className={TOMBOL_BIASA}
                >
                  Kembalikan
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!semua && (catatan?.length ?? 0) > SEMULA && (
        <button type="button" onClick={() => setSemua(true)} className={`${TOMBOL_BIASA} self-start`}>
          Tampilkan {catatan!.length - SEMULA} lagi
        </button>
      )}
    </section>
  );
}
