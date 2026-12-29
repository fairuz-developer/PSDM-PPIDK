"use client";

import { useState } from "react";
import { adalahBidang, semuaAsal } from "@/lib/asal";
import { pengelola, tulisSiapa, type CatatanKerja } from "@/lib/kerja";
import { daftarBaris, type Data } from "@/lib/modul";
import { tulisTanggal } from "@/lib/tanggal";
import { useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { PesanGalat, TOMBOL_BIASA } from "../Formulir";
import { Label, Saring } from "./Bagian";
import type { Orang } from "./FormModul";

const tanda = (putusan: string) => `Dijadikan tugas: ${putusan}`;

/** Keputusan rapat dan penanggung jawabnya. Tindak lanjutnya bisa langsung dijadikan tugas. */
export function PutusanRapat({ d, orang, catatan, urus, onSelesai }: { d: Data; orang: Orang[]; catatan: CatatanKerja[]; urus: boolean; onSelesai: () => void }) {
  const { sesi, namaku } = useLatar();
  const bidangku = semuaAsal.filter((b) => adalahBidang(b) && pengelola(sesi, b.slug));
  const [bidang, setBidang] = useState(d.bidang ?? (bidangku.length === 1 ? bidangku[0].slug : ""));
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const putusan = daftarBaris(d.isi.putusan);
  if (!putusan.length) return null;

  async function jadikan(p: Record<string, string>) {
    if (!bidang) return setGalat("Pilih dulu bidang yang mengerjakan.");
    const judul = p.lanjut || p.putusan;
    const anggota = orang.find((o) => o.bidang === bidang && o.nama.trim().toLowerCase() === p.pj?.trim().toLowerCase());
    const hasil = await kirim("simpan_tugas", {
      p_id: null,
      p_isi: {
        judul: judul.slice(0, 160),
        deskripsi: `Dari ${d.judul}${d.tanggal ? `, ${tulisTanggal(d.tanggal)}` : ""}.\nKeputusan: ${p.putusan}`,
        bidang,
        untuk: "anggota",
        anggota: anggota?.id ?? null,
        penanggung: anggota ? null : p.pj?.slice(0, 80) || null,
        prioritas: "sedang",
        tenggat: p.tenggat || null,
        pemberi: namaku ?? tulisSiapa(sesi),
      },
    });
    if (!hasil) return;
    await kirim("jalankan_data", { p_id: d.id, p_isi: tanda(p.putusan).slice(0, 2000) });
    onSelesai();
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="text-[1.1875rem] font-bold">Keputusan dan tindak lanjut</h3>
      <ol className="flex flex-col gap-2">
        {putusan.map((p, n) => (
          <li key={n} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-tombol border border-garis bg-lembut px-3.5 py-2.5 text-base leading-snug">
            <span className="min-w-0 flex-[1_1_280px] break-words">
              <strong className="block">{p.putusan}</strong>
              {p.lanjut && <span className="block">{p.lanjut}</span>}
              {(p.pj || p.tenggat) && <span className="block text-redup">{[p.pj, p.tenggat && `tenggat ${tulisTanggal(p.tenggat)}`].filter(Boolean).join(", ")}</span>}
            </span>
            {catatan.some((c) => c.isi === tanda(p.putusan).slice(0, 2000)) ? (
              <Label nada="tenang">Sudah jadi tugas</Label>
            ) : (
              urus && (
                <button type="button" disabled={sibuk} onClick={() => jadikan(p)} aria-label={`Jadikan tugas: ${p.putusan}`} className={TOMBOL_BIASA}>
                  Jadikan tugas
                </button>
              )
            )}
          </li>
        ))}
      </ol>
      {urus && !d.bidang && bidangku.length > 1 && (
        <div className="flex sm:max-w-[320px]">
          <Saring nama="Bidang yang mengerjakan" nilai={bidang} semua="Pilih bidang" pilihan={bidangku.map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />
        </div>
      )}
      <PesanGalat>{galat}</PesanGalat>
    </section>
  );
}
