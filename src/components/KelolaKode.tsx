"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { cariAsal, semuaAsal } from "@/lib/asal";
import { panggil, tulisGalat, type Galat } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import { PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";

/** Khusus Direktur: membuat kode untuk setiap bidang dan untuk dirinya sendiri. */
export function KelolaKode({ sesi, onSesiHabis, onTutup }: { sesi: Sesi; onSesiHabis: () => void; onTutup: () => void }) {
  const [punya, setPunya] = useState<Record<string, string> | null>(null);
  const [baru, setBaru] = useState<{ asal: string; kode: string } | null>(null);
  const [yakin, setYakin] = useState("");
  const [tersalin, setTersalin] = useState(false);
  const [galat, setGalat] = useState("");

  function tolak(g: Galat) {
    setGalat(tulisGalat(g));
    if (g === "sesi-habis") onSesiHabis();
  }

  const terima = useEffectEvent((hasil: { galat: Galat } | { galat?: undefined; kode: Record<string, string> | null }) => {
    if (hasil.galat) tolak(hasil.galat);
    else setPunya(hasil.kode ?? {});
  });

  useEffect(() => {
    let batal = false;
    panggil<{ kode: Record<string, string> | null }>("daftar_kode", { p_token: sesi.token }).then((hasil) => {
      if (!batal) terima(hasil);
    });
    return () => {
      batal = true;
    };
  }, [sesi.token]);

  async function buat(asal: string) {
    if (punya?.[asal] && yakin !== asal) return setYakin(asal);
    setYakin("");
    setGalat("");
    const hasil = await panggil<{ kode: string }>("buat_kode", { p_token: sesi.token, p_asal: asal });
    if (hasil.galat) return tolak(hasil.galat);
    setTersalin(false);
    setBaru({ asal, kode: hasil.kode });
    setPunya({ ...punya, [asal]: new Date().toISOString() });
  }

  return (
    <Dialog atas="Khusus Direktur" judul="Kode pengurus" latar="bg-utama" tutupDiLuar={false} onTutup={onTutup}>
      <p className="text-pretty">Setiap bidang memakai kodenya sendiri untuk menambah jadwal. Bagikan kode langsung ke Kepala Bidangnya.</p>
      <PesanGalat>{galat}</PesanGalat>
      {baru && (
        <div role="status" className="flex flex-col gap-3 rounded-kartu border-2 border-emas bg-lembut p-4">
          <p className="font-semibold">Kode baru untuk {cariAsal(baru.asal).nama}</p>
          <p className="font-mono text-[25px] font-bold break-all select-all">{baru.kode}</p>
          <p className="text-base text-redup">Kode ini hanya tampil sekali, jadi salin sekarang.</p>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(baru.kode).then(() => setTersalin(true), () => setTersalin(false))}
            className={`${TOMBOL_UTAMA} self-start`}
          >
            {tersalin ? "Tersalin" : "Salin kode"}
          </button>
        </div>
      )}
      {punya ? (
        <ul className="flex flex-col gap-2.5">
          {semuaAsal.map((a) => (
            <li key={a.slug} style={gayaBidang(a)} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-kartu border border-garis border-l-[5px] border-l-aksen px-4 py-3">
              <span className="min-w-0 flex-[1_1_180px]">
                <span className="block font-bold">{a.nama}</span>
                <span className="block text-base text-redup">
                  {yakin === a.slug
                    ? "Kode lama langsung tidak berlaku."
                    : punya[a.slug]
                      ? `Dibuat ${new Date(punya[a.slug]).toLocaleDateString("id-ID", { dateStyle: "long" })}`
                      : "Belum punya kode"}
                </span>
              </span>
              <button type="button" onClick={() => buat(a.slug)} className={TOMBOL_BIASA}>
                {yakin === a.slug ? "Ya, ganti kode" : punya[a.slug] ? "Ganti kode" : "Buat kode"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        !galat && <p className="text-redup">Memuat daftar kode</p>
      )}
    </Dialog>
  );
}
