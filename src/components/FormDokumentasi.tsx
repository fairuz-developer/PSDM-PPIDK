"use client";

import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import { kecilkanGambar, type Gambar } from "@/lib/foto";
import { panggil, tulisGalat } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import { useKirim } from "@/lib/useKerja";
import type { Sesi } from "@/lib/useSesi";
import { Dialog } from "./Dialog";
import type { DokumentasiPublik } from "./DokumentasiKegiatan";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { Ikon } from "./Ikon";
import { TombolHapus } from "./kerja/Bagian";

const MAKS = 20;

export function FormDokumentasi({ sesi, lama, hariIni, onSelesai, onTutup }: { sesi: Sesi; lama?: DokumentasiPublik; hariIni: string; onSelesai: () => void; onTutup: () => void }) {
  const direktur = sesi.peran === "direktur";
  const [isi, setIsi] = useState({ judul: lama?.judul ?? "", bidang: lama ? (lama.bidang ?? "") : direktur ? "" : sesi.asal, tanggal: lama?.tanggal ?? hariIni, cerita: lama?.cerita ?? "", tautan: lama?.tautan ?? "" });
  // Kalau kirimannya terputus, yang sudah masuk tidak dikirim dua kali.
  const [id, setId] = useState(lama?.id);
  const [tersimpan, setTersimpan] = useState(lama?.foto ?? []);
  const [baru, setBaru] = useState<Gambar[]>([]);
  const [proses, setProses] = useState("");
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const teks = (kolom: keyof typeof isi) => ({
    value: isi[kolom],
    onChange: (e: { target: { value: string } }) => setIsi((lalu) => ({ ...lalu, [kolom]: e.target.value })),
    className: ISIAN,
  });
  const jumlah = tersimpan.length + baru.length;

  async function pilih(e: React.ChangeEvent<HTMLInputElement>) {
    const pilihan = [...(e.target.files ?? [])];
    e.target.value = "";
    setGalat("");
    const jadi: Gambar[] = [];
    let gagal = 0;
    for (const [n, f] of pilihan.slice(0, MAKS - jumlah).entries()) {
      setProses(`Menyiapkan foto ${n + 1} dari ${pilihan.length}`);
      await kecilkanGambar(f).then(
        (g) => jadi.push(g),
        () => gagal++,
      );
    }
    setProses("");
    setBaru((lalu) => [...lalu, ...jadi]);
    if (gagal) setGalat(`${gagal} foto tidak bisa dibuka. Coba berkas JPG atau PNG.`);
    else if (pilihan.length > MAKS - jumlah) setGalat(`Paling banyak ${MAKS} foto untuk satu kegiatan.`);
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (proses) return;
    if (!jumlah && !isi.tautan.trim()) return setGalat("Pilih fotonya dulu, atau tulis tautan foldernya.");
    const hasil = await kirim<{ id: string }>("simpan_dokumentasi", { p_id: id ?? null, p_isi: { ...isi, bidang: isi.bidang || null } });
    if (!hasil) return;
    setId(hasil.id);
    for (const [n, g] of baru.entries()) {
      setProses(`Mengirim foto ${n + 1} dari ${baru.length}`);
      const kiriman = { p_token: sesi.token, p_dokumentasi: hasil.id, p_isi: g.isi, p_lebar: g.lebar, p_tinggi: g.tinggi };
      let foto = await panggil<{ id: string }>("kirim_foto", kiriman, 60_000);
      // Sinyal yang putus sebentar tidak membatalkan seluruh kiriman.
      if (foto.galat === "koneksi") foto = await panggil<{ id: string }>("kirim_foto", kiriman, 60_000);
      if (foto.galat) {
        setProses("");
        setBaru(baru.slice(n));
        setGalat(`${n} foto sudah terkirim, sisanya belum. ${tulisGalat(foto.galat)}`);
        onSelesai();
        return;
      }
      const { id: idFoto } = foto;
      setTersimpan((lalu) => [...lalu, { id: idFoto, lebar: g.lebar, tinggi: g.tinggi }]);
    }
    setProses("");
    onSelesai();
    onTutup();
  }

  return (
    <Dialog
      atas="Dokumentasi"
      judul={lama ? "Ubah dokumentasi" : "Unggah dokumentasi"}
      gaya={gayaBidang(isi.bidang ? cariAsal(isi.bidang) : { warna: "var(--utama)" })}
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <label className="relative flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-kartu border-2 border-dashed border-putus bg-lembut px-4 py-5 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-utama hover:border-aksen">
            <input type="file" accept="image/*" multiple disabled={!!proses || jumlah >= MAKS} onChange={pilih} className="absolute inset-0 size-full cursor-pointer opacity-0" />
            <Ikon nama="kamera" ukuran={34} tebal={1.6} />
            <span className="text-lg font-bold">{jumlah ? "Tambah foto" : "Pilih foto"}</span>
            <span className="text-[0.9375rem] text-redup">Bisa beberapa sekaligus, paling banyak {MAKS}. Ukurannya dikecilkan sendiri.</span>
          </label>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2.5 empty:hidden">
            {tersimpan.map((f, n) => (
              <Kecil
                key={f.id}
                src={`/dokumentasi/foto/${f.id}`}
                nama={`Hapus foto ${n + 1}`}
                onHapus={async () => {
                  if (!(await kirim("hapus_dokumentasi", { p_id: id, p_foto: f.id }))) return;
                  setTersimpan((lalu) => lalu.filter((x) => x.id !== f.id));
                  onSelesai();
                }}
              />
            ))}
            {baru.map((g, n) => (
              <Kecil key={g.lihat} src={g.lihat} nama={`Batalkan foto baru ${n + 1}`} onHapus={() => setBaru((lalu) => lalu.filter((x) => x !== g))} />
            ))}
          </ul>
        </div>
        <Kolom nama="Nama kegiatan">
          <input required minLength={3} maxLength={160} autoComplete="off" {...teks("judul")} />
        </Kolom>
        {direktur ? (
          <Kolom nama="Dokumentasi dari bidang apa?">
            <select {...teks("bidang")}>
              <option value="">Seluruh direktorat</option>
              {semuaAsal.filter(adalahBidang).map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nama}
                </option>
              ))}
            </select>
          </Kolom>
        ) : (
          <p className="rounded-tombol bg-aksen-muda px-3.5 py-2.5 text-base">
            Dokumentasi dari bidang <strong className="text-aksen-tua">{cariAsal(isi.bidang).nama}</strong>
          </p>
        )}
        <Kolom nama="Tanggal kegiatan">
          <input type="date" required {...teks("tanggal")} />
        </Kolom>
        <Kolom nama="Cerita singkat" bantuan="Boleh dikosongkan.">
          <textarea rows={3} maxLength={4000} {...teks("cerita")} />
        </Kolom>
        <Kolom nama="Tautan video atau folder foto" bantuan="Boleh dikosongkan. Misalnya link Google Drive atau YouTube.">
          <input type="url" maxLength={500} placeholder="https://" {...teks("tautan")} />
        </Kolom>
        <PesanGalat>{galat}</PesanGalat>
        <p role="status" className="font-semibold empty:hidden">
          {proses}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk || !!proses} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk || proses ? "Tunggu sebentar" : lama ? "Simpan" : "Unggah"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
        <p className="text-[0.9375rem] text-redup">Halaman Dokumentasi terbuka untuk umum, jadi pilih foto yang boleh dilihat semua orang.</p>
        {lama && (
          <TombolHapus
            yakin={yakin}
            sibuk={sibuk}
            tanya={`Hapus dokumentasi ${lama.judul} beserta semua fotonya? Ini tidak bisa dikembalikan.`}
            onYakin={setYakin}
            onHapus={async () => {
              if (!(await kirim("hapus_dokumentasi", { p_id: lama.id }))) return;
              onSelesai();
              onTutup();
            }}
          />
        )}
      </form>
    </Dialog>
  );
}

function Kecil({ src, nama, onHapus }: { src: string; nama: string; onHapus: () => void }) {
  return (
    <li className="relative aspect-square overflow-hidden rounded-tombol bg-lembut">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-full object-cover" />
      <button type="button" aria-label={nama} onClick={onHapus} className="absolute top-0 right-0 grid size-11 place-items-center">
        <span className="grid size-7 place-items-center rounded-full bg-utama text-kertas">
          <Ikon nama="tutup" ukuran={14} tebal={3} />
        </span>
      </button>
    </li>
  );
}
