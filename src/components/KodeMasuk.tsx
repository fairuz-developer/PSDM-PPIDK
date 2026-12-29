"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { cariAsal, semuaAsal } from "@/lib/asal";
import { panggil, tulisGalat, type Galat } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import type { Kepala } from "@/lib/useLatar";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { pesanWa } from "@/lib/whatsapp";
import { ISIAN, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA, TombolSalin } from "./Formulir";
import { TautanWa } from "./TombolWa";

/** Untuk Direktur dan Administrator: melihat, mengirim, dan mengganti kode masuk. */
export function KodeMasuk({ sesi, kepala }: { sesi: Sesi; kepala: Kepala[] }) {
  const [kode, setKode] = useState<Record<string, string> | null>(null);
  const [galat, setGalat] = useState("");
  // Kode Direktur dan Administrator hanya diatur Direktur.
  const daftar = sesi.peran === "direktur" ? [...semuaAsal.map((a) => a.slug), "admin"] : semuaAsal.map((a) => a.slug).filter((a) => a !== "direktur");

  const gagalMemuat = useEffectEvent((g: Galat) => (g === "sesi-habis" ? aturSesi(null) : setGalat(tulisGalat(g))));
  useEffect(() => {
    let batal = false;
    panggil<{ kode: Record<string, string> }>("lihat_kode", { p_token: sesi.token }).then((hasil) => {
      if (batal) return;
      if (hasil.galat) gagalMemuat(hasil.galat);
      else setKode(hasil.kode);
    });
    return () => {
      batal = true;
    };
  }, [sesi.token]);

  /** Hasilnya pesan galat, atau kosong kalau berhasil. */
  async function ganti(asal: string, baru: string) {
    const hasil = await panggil("atur_kode", { p_token: sesi.token, p_asal: asal, p_kode: baru });
    if (!hasil.galat) {
      if (asal !== "direktur") setKode({ ...kode, [asal]: baru.trim() });
      return "";
    }
    if (hasil.galat === "sesi-habis") aturSesi(null);
    return tulisGalat(hasil.galat);
  }

  return (
    <section aria-labelledby="kode-masuk" className="gerak-[naik] panel flex flex-col gap-6 p-[clamp(1.125rem,3vw,2.75rem)] [--tunda:120ms]">
      <div className="flex flex-col gap-2">
        <h2 id="kode-masuk" className="judul text-[clamp(1.625rem,3vw,2.125rem)] leading-tight">
          Kode setiap jabatan
        </h2>
        <p className="max-w-[60ch] text-pretty">Kirim kodenya hanya ke yang bersangkutan. Anggota Bidang tidak ada di daftar karena masuk tanpa kode.</p>
      </div>
      <PesanGalat>{galat}</PesanGalat>
      {kode ? (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(330px,100%),1fr))] gap-5">
          {daftar.map((slug) => (
            <KartuKode key={slug} asal={slug} kode={kode[slug]} kepala={kepala.find((k) => k.asal === slug)} onGanti={(baru) => ganti(slug, baru)} />
          ))}
        </ul>
      ) : (
        !galat && <p className="text-redup">Memuat kode</p>
      )}
    </section>
  );
}

function KartuKode({ asal, kode, kepala, onGanti }: { asal: string; kode?: string; kepala?: Kepala; onGanti: (baru: string) => Promise<string> }) {
  const [baru, setBaru] = useState<string | null>(null);
  const [kabar, setKabar] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const tempat = cariAsal(asal);
  const direktur = asal === "direktur";

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk || baru === null) return;
    setSibuk(true);
    const pesan = await onGanti(baru);
    setSibuk(false);
    setGalat(pesan);
    if (pesan) return;
    setBaru(null);
    setKabar("Kode baru tersimpan. Kode lama sudah tidak berlaku.");
  }

  const pesan = kode && pesanKode(asal, kode, kepala);
  const tombolGanti = (
    <button
      type="button"
      onClick={() => {
        setBaru("");
        setKabar("");
      }}
      className={TOMBOL_BIASA}
    >
      {kode || direktur ? "Ganti" : "Buat kode"}
    </button>
  );
  let isi: ReactNode;
  if (baru !== null) {
    isi = (
      <form onSubmit={simpan} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">Kode baru</span>
          <input
            required
            autoFocus
            maxLength={60}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={baru}
            onChange={(e) => setBaru(e.target.value)}
            className={ISIAN}
          />
          <span className="text-[0.9375rem] leading-snug text-redup">
            {direktur ? "Minimal 8 karakter dengan huruf dan angka." : asal === "admin" ? "Minimal 8 karakter dan ada hurufnya." : "Minimal 3 karakter dan ada hurufnya."} Yang masuk dengan kode lama langsung keluar.
          </span>
        </label>
        <span className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
            {sibuk ? "Menyimpan" : "Simpan kode"}
          </button>
          <button
            type="button"
            onClick={() => {
              setBaru(null);
              setGalat("");
            }}
            className={TOMBOL_BIASA}
          >
            Batal
          </button>
        </span>
      </form>
    );
  } else {
    isi = (
      <span className="flex flex-wrap gap-2.5">
        {pesan && kepala?.whatsapp && (
          <TautanWa tujuan={pesanWa(kepala.whatsapp, pesan)} label={`Kirim kode ke ${kepala.nama}, lewat WhatsApp`}>
            Kirim
          </TautanWa>
        )}
        {pesan && <TombolSalin teks={pesan}>Salin pesan</TombolSalin>}
        {!kode && tombolGanti}
      </span>
    );
  }

  return (
    <li style={gayaBidang(tempat)} className="flex flex-col gap-3.5 rounded-kartu border border-garis border-t-[6px] border-t-aksen bg-kertas p-[clamp(1rem,2vw,1.375rem)]">
      <div>
        <h3 className="text-lg leading-snug font-bold text-aksen-tua">{tempat.nama}</h3>
        <p className="text-base text-redup">{direktur ? "Hanya untukmu" : asal === "bph" ? "Masuk dengan nama dan kode" : asal === "admin" ? "Mengurus akun, kode bidang, dan sistem" : "Untuk Kepala dan Sekretaris Bidang"}</p>
      </div>
      {kode ? (
        <div className="flex items-center gap-2.5">
          <p className="min-w-0 flex-1 rounded-tombol bg-aksen-muda px-4 py-2.5 font-mono text-[clamp(1.125rem,5vw,1.375rem)] leading-snug font-bold break-all text-aksen-tua select-all">{kode}</p>
          {baru === null && tombolGanti}
        </div>
      ) : (
        <p className="rounded-tombol border border-dashed border-putus px-4 py-2.5 text-base text-redup">
          {direktur ? "Disimpan teracak, jadi tidak bisa ditampilkan. Kalau ragu, ganti saja." : "Belum ada kode, jadi belum ada yang bisa masuk."}
        </p>
      )}
      <p role="status" className={kabar ? "text-base font-semibold" : "sr-only"}>
        {kabar}
      </p>
      <PesanGalat>{galat}</PesanGalat>
      <div className="mt-auto">{isi}</div>
    </li>
  );
}

function pesanKode(asal: string, kode: string, kepala?: Kepala) {
  const bidang = kepala && kepala.asal === asal;
  return [
    `Halo Kak${bidang ? ` ${kepala.nama}` : ""}, ini cara masuk ke website Direktorat PSDM:`,
    `1. Buka ${location.origin}/pengurus`,
    asal === "bph" || asal === "admin" ? `2. Pilih “${cariAsal(asal).nama}”, lalu tulis nama Kakak` : `2. Pilih “Kepala Bidang”, lalu “${cariAsal(asal).nama}”`,
    `3. Tulis kode: ${kode}`,
    "",
    asal === "admin" ? "Di sana Kakak bisa mengurus kode masuk, melihat siapa yang sedang masuk, dan membaca catatan aktivitas." : asal === "bph" ? "Di sana Kakak bisa memantau tugas, proker, dan laporan ketiga bidang, dan mengubah kalender PSDM." : "Sekretaris Bidang memakai kode yang sama dan memilih “Sekretaris Bidang”. Anggota masuk tanpa kode.",
  ].join("\n");
}
