"use client";

import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import { JENIS_BERKAS, kirimBerkas, tulisUkuran } from "@/lib/berkas";
import { panggil, tulisGalat } from "@/lib/jadwal";
import { warnaBidang } from "@/lib/kerja";
import { MODUL, type Data } from "@/lib/modul";
import { gayaBidang } from "@/lib/tampilan";
import { useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Centang } from "./Pengumuman";

const KATEGORI = MODUL.dokumen.isian.find((i) => i.kolom === "kategori")!.pilihan!;
const TEBAK: [RegExp, string][] = [
  [/proposal/i, "proposal"],
  [/notul/i, "notulensi"],
  [/laporan|lpj/i, "laporan"],
  [/surat.*masuk/i, "masuk"],
  [/surat|undangan/i, "keluar"],
];
const tebakKategori = (nama: string) => TEBAK.find(([pola]) => pola.test(nama))?.[1] ?? "lainnya";
/** "LPJ_Rapat-Perdana.pdf" menjadi "LPJ Rapat Perdana". */
const jadiJudul = (nama: string) => (nama.replace(/\.[^.]+$/, "").replace(/[_\s]+|-+/g, " ").trim() || nama).slice(0, 150).padEnd(3, ".");

type Baris = { berkas: File; judul: string; kategori: string };

/** Menyimpan berkas ke arsip tanpa mengisi formulir: pilih berkasnya, cek judulnya, lalu simpan. */
export function UnggahArsip({ onSelesai, onTutup }: { onSelesai: () => void; onTutup: () => void }) {
  const { sesi, hariIni } = useLatar();
  const direktur = sesi.peran === "direktur";
  const [bidang, setBidang] = useState(direktur ? "" : sesi.asal);
  const [umum, setUmum] = useState(false);
  const [baris, setBaris] = useState<Baris[]>([]);
  const [proses, setProses] = useState("");
  const { galat, setGalat, kirim } = useKirim();

  function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const pilihan = [...(e.target.files ?? [])];
    e.target.value = "";
    setGalat("");
    setBaris((lalu) => [...lalu, ...pilihan.map((berkas) => ({ berkas, judul: jadiJudul(berkas.name), kategori: tebakKategori(berkas.name) }))].slice(0, 20));
  }
  const ubah = (n: number, b: Partial<Baris>) => setBaris((lalu) => lalu.map((x, i) => (i === n ? { ...x, ...b } : x)));

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    if (!baris.length) return setGalat("Pilih berkasnya dulu.");
    for (const [n, b] of baris.entries()) {
      const urutan = baris.length > 1 ? ` ${n + 1} dari ${baris.length}` : "";
      setProses(`Menyimpan berkas${urutan}`);
      const hasil = await kirim<{ data: Data }>("simpan_data", { p_jenis: "dokumen", p_isi: { judul: b.judul, bidang: bidang || null, tanggal: hariIni, umum, isi: { kategori: b.kategori } } });
      const gagal = hasil && (await kirimBerkas(sesi.token, { data: hasil.data.id }, b.berkas, (persen) => setProses(`Mengirim berkas${urutan}, ${persen}%`)).catch(() => "gangguan" as const));
      if (!hasil || gagal) {
        // Judul tanpa berkas tidak ada gunanya, jadi dibuang lagi.
        if (hasil) await panggil("hapus_data", { p_token: sesi.token, p_id: hasil.data.id });
        setProses("");
        setBaris(baris.slice(n));
        if (gagal) setGalat(`${b.berkas.name}: ${tulisGalat(gagal)}`);
        onSelesai();
        return;
      }
    }
    setProses("");
    onSelesai();
    onTutup();
  }

  return (
    <Dialog atas="Arsip dokumen" judul="Unggah berkas" gaya={gayaBidang(warnaBidang(bidang || null))} tutupDiLuar={false} onTutup={onTutup}>
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <label className="relative flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-kartu border-2 border-dashed border-putus bg-lembut px-4 py-5 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-utama hover:border-aksen">
          <input type="file" multiple accept={JENIS_BERKAS} disabled={!!proses} onChange={pilih} className="absolute inset-0 size-full cursor-pointer opacity-0" />
          <Ikon nama="berkas" ukuran={34} tebal={1.6} />
          <span className="text-lg font-bold">{baris.length ? "Tambah berkas" : "Pilih PDF atau berkas lain"}</span>
          <span className="text-[0.9375rem] text-redup">Bisa beberapa sekaligus. PDF, Word, Excel, PowerPoint, atau gambar, paling besar 10 MB.</span>
        </label>
        {baris.length > 0 && (
          <ul className="flex flex-col gap-3">
            {baris.map((b, n) => (
              <li key={n} className="flex flex-col gap-2.5 rounded-kartu border border-garis bg-lembut p-3.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[0.9375rem] text-redup">
                    {b.berkas.name}, {tulisUkuran(b.berkas.size)}
                  </span>
                  <button type="button" aria-label={`Batalkan ${b.berkas.name}`} disabled={!!proses} onClick={() => setBaris((lalu) => lalu.filter((_, i) => i !== n))} className="-my-1.5 -mr-1.5 grid size-11 flex-none place-items-center rounded-tombol hover:bg-garis-muda">
                    <Ikon nama="tutup" ukuran={16} tebal={2.6} />
                  </button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-[1fr_auto]">
                  <input required minLength={3} maxLength={160} aria-label={`Judul ${b.berkas.name}`} value={b.judul} onChange={(e) => ubah(n, { judul: e.target.value })} className={ISIAN} />
                  <select aria-label={`Jenis ${b.berkas.name}`} value={b.kategori} onChange={(e) => ubah(n, { kategori: e.target.value })} className={ISIAN}>
                    {Object.entries(KATEGORI).map(([k, nama]) => (
                      <option key={k} value={k}>
                        {nama}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
        {direktur ? (
          <Kolom nama="Milik">
            <select value={bidang} onChange={(e) => setBidang(e.target.value)} className={ISIAN}>
              <option value="">Seluruh direktorat</option>
              {semuaAsal.filter(adalahBidang).map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nama}
                </option>
              ))}
            </select>
          </Kolom>
        ) : (
          <p className="text-base">
            Disimpan di arsip bidang <strong>{cariAsal(bidang).nama}</strong>.
          </p>
        )}
        <div className="rounded-kartu border border-garis bg-lembut px-4 py-2">
          <Centang nyala={umum} onUbah={setUmum}>
            Anggota boleh melihat
          </Centang>
          <p className="pb-1 text-[0.9375rem] text-redup">Anggota masuk tanpa kode, jadi jangan dicentang untuk surat yang rahasia.</p>
        </div>
        <PesanGalat>{galat}</PesanGalat>
        <p role="status" className="font-semibold empty:hidden">
          {proses}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={!!proses} className={`${TOMBOL_UTAMA} flex-1`}>
            {proses ? "Tunggu sebentar" : "Simpan ke arsip"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}
