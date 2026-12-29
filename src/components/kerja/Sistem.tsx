"use client";

import { useState } from "react";
import { cariAsal, tulisPeran } from "@/lib/asal";
import { tulisUkuran } from "@/lib/berkas";
import { panggil, tulisGalat } from "@/lib/jadwal";
import { namaBidang, tulisKerja, tulisSiapa, type BarisKabar } from "@/lib/kerja";
import type { Peran } from "@/lib/tipe";
import { useAmbil, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { PesanGalat, TOMBOL_BIASA } from "../Formulir";
import { Panggung } from "../Panggung";
import { Bagian, Batang, Cari, Kosong, Label, Lalu, Memuat } from "./Bagian";

type IsiSistemnya = {
  sesi: { id: string; peran: Peran; asal: string; nama: string | null; dibuat: string; sampai: string; ini: boolean }[];
  kode: { asal: string; diganti: string }[];
  ukuran: { database: number; berkas: number; n_berkas: number };
  jumlah: Record<string, number>;
};
type Aktivitas = Omit<BarisKabar, "id" | "bagian"> & { id: number; bagian: BarisKabar["bagian"] | "akun" };

const MB = 1024 * 1024;
// Batas paket gratis Supabase, dan batas lampiran di supabase/migrations.
const BATAS = { database: 500 * MB, berkas: 200 * MB };
const AKUN: Record<string, string> = { masuk: "masuk ke", kode: "mengganti kode", akhiri: "mengeluarkan" };

export function HalamanSistem() {
  return (
    <>
      <Panggung judul="Sistem" ikon="perisai" ringkas>
        Siapa yang sedang masuk, sisa penyimpanan, dan catatan aktivitas.
      </Panggung>
      <IsiSistem />
    </>
  );
}

export function IsiSistem() {
  const { data, galat, muat } = useAmbil<IsiSistemnya>("lihat_sistem");
  return (
    <>
      <Bagian judul="Penyimpanan">
        {data ? (
          <>
            <ul className="grid gap-3 sm:grid-cols-2">
              <Isi nama="Seluruh database" terpakai={data.ukuran.database} batas={BATAS.database} />
              <Isi nama={`Berkas lampiran, ${data.ukuran.n_berkas} berkas`} terpakai={data.ukuran.berkas} batas={BATAS.berkas} />
            </ul>
            <p className="text-redup">
              Isinya:{" "}
              {Object.entries(data.jumlah)
                .map(([apa, n]) => `${n} ${apa}`)
                .join(", ")}
              .
            </p>
          </>
        ) : (
          <Memuat galat={galat} onCoba={muat} />
        )}
      </Bagian>
      {data && <SedangMasuk sesi={data.sesi} kode={data.kode} onSelesai={muat} />}
      <Log />
    </>
  );
}

function Isi({ nama, terpakai, batas }: { nama: string; terpakai: number; batas: number }) {
  const persen = Math.min(100, Math.round((terpakai / batas) * 100));
  return (
    <li className="flex flex-col gap-2 rounded-kartu border border-garis bg-kertas p-4">
      <span className="font-semibold">{nama}</span>
      <Batang persen={persen} nama={`${nama} terpakai`} />
      <span className={persen >= 80 ? "font-bold text-[#8a171b]" : "text-redup"}>
        {tulisUkuran(terpakai)} dari {tulisUkuran(batas)}
      </span>
    </li>
  );
}

function SedangMasuk({ sesi: daftar, kode, onSelesai }: { sesi: IsiSistemnya["sesi"]; kode: IsiSistemnya["kode"]; onSelesai: () => void }) {
  const { sesi } = useLatar();
  const [yakin, setYakin] = useState("");
  const { sibuk, galat, kirim } = useKirim();
  return (
    <Bagian judul="Yang sedang masuk" ket={`${daftar.length} perangkat. Masuknya berlaku 30 hari, kecuali kodenya diganti atau dikeluarkan dari sini.`}>
      <PesanGalat>{galat}</PesanGalat>
      <ul className="grid max-h-[520px] grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-2.5 overflow-y-auto overscroll-contain">
        {daftar.map((s) => (
          <li key={s.id} className="flex items-center gap-3 rounded-tombol border border-garis bg-kertas py-2 pl-4 text-base leading-snug">
            <span className="min-w-0 flex-1">
              <strong className="block break-words">{tulisSiapa(s)}</strong>
              <span className="block text-redup">
                {s.nama && `${tulisPeran(s)}, `}masuk <Lalu pada={s.dibuat} />
              </span>
            </span>
            {s.ini ? (
              <span className="flex-none pr-4">
                <Label>Kamu</Label>
              </span>
            ) : (
              (s.peran !== "direktur" || sesi.peran === "direktur") && (
                <button
                  type="button"
                  disabled={sibuk}
                  aria-label={yakin === s.id ? `Ya, keluarkan ${tulisSiapa(s)}` : `Keluarkan ${tulisSiapa(s)}`}
                  onClick={async () => {
                    if (yakin !== s.id) return setYakin(s.id);
                    if (await kirim("akhiri_sesi", { p_id: s.id })) onSelesai();
                  }}
                  className="min-h-11 flex-none px-4 font-semibold text-[#8a171b] underline underline-offset-4"
                >
                  {yakin === s.id ? "Ya, keluarkan" : "Keluarkan"}
                </button>
              )
            )}
          </li>
        ))}
      </ul>
      <p className="text-redup">
        {kode.map((k, i) => (
          <span key={k.asal}>
            {i > 0 && " "}Kode {cariAsal(k.asal).nama} diganti <Lalu pada={k.diganti} />.
          </span>
        ))}
      </p>
    </Bagian>
  );
}

const tulisAktivitas = (a: Aktivitas) => (a.bagian === "akun" ? (AKUN[a.aksi] ?? a.aksi) : tulisKerja({ bagian: a.bagian, aksi: a.aksi }));
const tulisJudul = (a: Aktivitas) => (a.bagian === "akun" && a.judul ? (a.aksi === "kode" ? cariAsal(a.judul).nama : namaAkun(a.judul)) : a.judul);
/** Akun tanpa nama dicatat dengan nama pendek bidangnya. */
const namaAkun = (judul: string) => (/^[a-z-]+$/.test(judul) ? cariAsal(judul).nama : judul);

function Log() {
  const { sesi } = useLatar();
  const { data, galat, muat } = useAmbil<{ aktivitas: Aktivitas[] }>("log_aktivitas");
  const [lama, setLama] = useState<Aktivitas[]>([]);
  const [habis, setHabis] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState("");
  const [cari, setCari] = useState("");
  const semua = [...(data?.aktivitas ?? []), ...lama];
  const tampil = semua.filter((a) => `${tulisSiapa(a)} ${tulisPeran(a)} ${tulisAktivitas(a)} ${tulisJudul(a) ?? ""}`.toLowerCase().includes(cari.trim().toLowerCase()));

  async function lagi() {
    setSibuk(true);
    const hasil = await panggil<{ aktivitas: Aktivitas[] }>("log_aktivitas", { p_token: sesi.token, p_sebelum: semua.at(-1)!.id });
    setSibuk(false);
    if (hasil.galat) return setGagal(tulisGalat(hasil.galat));
    setGagal("");
    setLama([...lama, ...hasil.aktivitas]);
    setHabis(hasil.aktivitas.length < 100);
  }

  return (
    <Bagian judul="Catatan aktivitas" ket="Siapa mengubah apa, siapa yang masuk, dan kode yang diganti. Disimpan setahun.">
      {!data && <Memuat galat={galat} onCoba={muat} />}
      {data && (
        <div className="flex">
          <Cari nama="Cari nama atau kegiatan" nilai={cari} onUbah={setCari} />
        </div>
      )}
      {data && !tampil.length && <Kosong>{semua.length ? "Tidak ada yang cocok." : "Belum ada aktivitas."}</Kosong>}
      <ol className="flex flex-col empty:hidden">
        {tampil.map((a) => (
          <li key={a.id} className="border-t border-garis-muda py-2.5 text-base leading-snug first:border-0">
            <span className="block break-words">
              <strong>{tulisSiapa(a)}</strong> {tulisAktivitas(a)} {a.judul && <strong>{tulisJudul(a)}</strong>}
            </span>
            <span className="block text-redup">
              {[a.nama && tulisPeran(a), a.bidang && a.bidang !== a.asal && namaBidang(a.bidang)].filter(Boolean).map((x) => `${x}, `)}
              <Lalu pada={a.pada} />
            </span>
          </li>
        ))}
      </ol>
      <PesanGalat>{gagal}</PesanGalat>
      {data && !habis && data.aktivitas.length >= 100 && (
        <button type="button" disabled={sibuk} onClick={lagi} className={`${TOMBOL_BIASA} self-start`}>
          {sibuk ? "Memuat" : "Muat yang lebih lama"}
        </button>
      )}
    </Bagian>
  );
}
