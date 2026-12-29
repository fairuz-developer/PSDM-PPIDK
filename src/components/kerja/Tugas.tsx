"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import {
  aturTugas,
  cocok,
  lihatSemua,
  namaBidang,
  penerima,
  pengelola,
  pilihan,
  PRIORITAS,
  STATUS_TUGAS,
  tugasku,
  tulisSiapa,
  warnaBidang,
  type CatatanKerja,
  type Prioritas,
  type StatusTugas,
  type Tugas,
} from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { tulisSisa, tulisTanggal } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import { useAmbil, useBuka, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Panggung } from "../Panggung";
import { Bagian, Batang, Cari, Kosong, Label, Memuat, Saring, Teks, TombolHapus } from "./Bagian";
import { Catatan } from "./Catatan";
import { Lampiran } from "./Lampiran";
import { Centang } from "./Pengumuman";

type Orang = { id: string; nama: string; bidang: string; jabatan: string };
type Data = { tugas: Tugas[]; anggota: Orang[] };
type Kelompok = "status" | "bidang" | "penanggung" | "proker" | "prioritas";

const URUTAN: StatusTugas[] = ["menunggu", "revisi", "dikerjakan", "belum", "selesai"];
const KELOMPOK: { id: Kelompok; nama: string }[] = [
  { id: "status", nama: "Status" },
  { id: "bidang", nama: "Bidang" },
  { id: "penanggung", nama: "Penanggung jawab" },
  { id: "proker", nama: "Proker" },
  { id: "prioritas", nama: "Prioritas" },
];

export function HalamanTugas() {
  const { sesi, proker, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<Data>("daftar_tugas");
  const { id, buka, tutup } = useBuka();
  const awal = useSearchParams().get("status") as StatusTugas | null;
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [status, setStatus] = useState<StatusTugas | "" | "aktif">(awal && awal in STATUS_TUGAS ? awal : "aktif");
  const [prioritas, setPrioritas] = useState<Prioritas | "">("");
  const [kelompok, setKelompok] = useState<Kelompok>("status");
  const [punyaku, setPunyaku] = useState(false);
  const [form, setForm] = useState<{ lama?: Tugas; induk?: Tugas } | null>(null);

  const adaPunyaku = sesi.peran === "anggota" || sesi.peran === "kepala" || sesi.peran === "sekretaris";
  const namaProker = (p: string | null) => (p ? (proker.find((x) => x.id === p)?.nama ?? null) : null);
  const tampil =
    data?.tugas.filter(
      (t) =>
        (!bidang || t.bidang === bidang) &&
        (!status || (status === "aktif" ? t.status !== "selesai" : t.status === status)) &&
        (!prioritas || t.prioritas === prioritas) &&
        (!punyaku || tugasku(sesi, t)) &&
        cocok(cari, t.judul, t.deskripsi, t.penanggung, namaProker(t.proker)),
    ) ?? [];

  const kunci: Record<Kelompok, (t: Tugas) => string> = {
    status: (t) => STATUS_TUGAS[t.status],
    bidang: (t) => namaBidang(t.bidang),
    penanggung: penerima,
    proker: (t) => namaProker(t.proker) ?? "Tanpa proker",
    prioritas: (t) => PRIORITAS[t.prioritas],
  };
  const urutan: Partial<Record<Kelompok, string[]>> = { status: URUTAN.map((s) => STATUS_TUGAS[s]), prioritas: Object.values(PRIORITAS) };
  const kelompokan = Object.entries(Object.groupBy(tampil, kunci[kelompok])).toSorted(([a], [b]) => {
    const u = urutan[kelompok];
    return u ? u.indexOf(a) - u.indexOf(b) : a.localeCompare(b, "id");
  });

  return (
    <>
      <Panggung judul="Tugas" ikon="tugas" ringkas>
        {sesi.peran === "anggota"
          ? "Buka tugasmu untuk menulis progres, menambah lampiran, dan meminta persetujuan."
          : "Direktur memberi tugas ke Kepala Bidang, lalu Kepala Bidang membaginya ke anggota."}
      </Panggung>
      <Bagian
        judul="Daftar tugas"
        ket={data && `${tampil.length} dari ${data.tugas.length} tugas`}
        aksi={
          (sesi.peran === "direktur" || pengelola(sesi, sesi.asal)) && (
            <button type="button" onClick={() => setForm({})} className={TOMBOL_UTAMA}>
              Beri tugas
            </button>
          )
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama="Cari tugas" nilai={cari} onUbah={setCari} />
          {lihatSemua(sesi) && <Saring nama="Bidang" nilai={bidang} semua="Semua bidang" pilihan={semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          <Saring nama="Status" nilai={status} semua="Semua status" pilihan={[{ id: "aktif" as const, nama: "Belum selesai" }, ...pilihan(STATUS_TUGAS)]} onUbah={setStatus} />
          <Saring nama="Prioritas" nilai={prioritas} semua="Semua prioritas" pilihan={pilihan(PRIORITAS)} onUbah={setPrioritas} />
          <Saring nama="Kelompokkan menurut" nilai={kelompok} pilihan={KELOMPOK} onUbah={(k) => k && setKelompok(k)} />
        </div>
        {adaPunyaku && (
          <Centang nyala={punyaku} onUbah={setPunyaku}>
            {sesi.peran === "anggota" ? `Hanya tugas untuk ${sesi.nama}` : "Hanya tugas dari Direktur untuk Kepala Bidang"}
          </Centang>
        )}
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !tampil.length && <Kosong>{data.tugas.length ? "Tidak ada tugas yang cocok dengan saringan ini." : "Belum ada tugas."}</Kosong>}
        {kelompokan.map(([nama, isi]) => (
          <section key={nama} aria-label={nama} className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2.5 text-lg font-bold">
              {nama}
              <Label>{isi!.length}</Label>
            </h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(330px,100%),1fr))] gap-3">
              {isi!.map((t) => (
                <KartuTugas key={t.id} t={t} hariIni={hariIni} proker={proker} onBuka={() => buka(t.id)} />
              ))}
            </ul>
          </section>
        ))}
      </Bagian>
      {id && !form && (
        <DetailTugas
          key={id}
          id={id}
          anak={data?.tugas.filter((t) => t.induk === id) ?? []}
          induk={(i) => data?.tugas.find((t) => t.id === i)}
          onBuka={buka}
          onUbah={(lama) => setForm({ lama })}
          onBagi={(induk) => setForm({ induk })}
          onTutup={tutup}
        />
      )}
      {form && <FormTugas {...form} data={data ?? { tugas: [], anggota: [] }} onSelesai={muat} onTutup={() => setForm(null)} />}
    </>
  );
}

const telat = (t: Tugas, hariIni: string) => !!t.tenggat && t.tenggat < hariIni && t.status !== "selesai";

function LabelTugas({ status }: { status: StatusTugas }) {
  return <Label nada={status === "menunggu" ? "kuat" : status === "revisi" ? "bahaya" : status === "selesai" ? "tenang" : "biasa"}>{STATUS_TUGAS[status]}</Label>;
}

/** Satu tugas di dalam daftar. Isinya tautan atau tombol, tergantung tempatnya dipakai. */
export function KartuTugas({ t, hariIni, proker, href, onBuka }: { t: Tugas; hariIni: string; proker: Proker[]; href?: string; onBuka?: () => void }) {
  const namaProker = proker.find((p) => p.id === t.proker)?.nama;
  const isi: ReactNode = (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <LabelTugas status={t.status} />
        {t.prioritas === "tinggi" && t.status !== "selesai" && <Label nada="bahaya">Prioritas tinggi</Label>}
      </span>
      <span className="text-lg leading-snug font-bold break-words">{t.judul}</span>
      <span className="leading-snug">
        <span className="block break-words">{penerima(t)}</span>
        {t.untuk === "anggota" && <span className="block text-aksen-tua">{cariAsal(t.bidang).nama}</span>}
        {namaProker && <span className="block break-words text-redup">Proker {namaProker}</span>}
      </span>
      <span className="mt-auto flex w-full flex-col gap-1.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className={telat(t, hariIni) ? "font-bold text-[#8a171b]" : "text-redup"}>
            {t.tenggat ? (t.status === "selesai" ? tulisTanggal(t.tenggat) : `${tulisSisa(t.tenggat, hariIni)}, ${tulisTanggal(t.tenggat)}`) : "Tanpa tenggat"}
          </span>
          <strong>{t.progres}%</strong>
        </span>
        <Batang persen={t.progres} nama={`Progres ${t.judul}`} />
      </span>
    </>
  );
  const kelas = "pejal-garis flex w-full flex-col items-start gap-2.5 rounded-kartu border-l-[6px] border-l-aksen bg-kertas p-4 text-left text-base";
  return (
    <li style={gayaBidang(warnaBidang(t.bidang))} className="flex">
      {href ? (
        <Link href={href} className={kelas}>
          {isi}
        </Link>
      ) : (
        <button type="button" onClick={onBuka} className={kelas}>
          {isi}
        </button>
      )}
    </li>
  );
}

function DetailTugas({
  id,
  anak,
  induk: cariInduk,
  onBuka,
  onUbah,
  onBagi,
  onTutup,
}: {
  id: string;
  anak: Tugas[];
  induk: (id: string) => Tugas | undefined;
  onBuka: (id: string) => void;
  onUbah: (t: Tugas) => void;
  onBagi: (t: Tugas) => void;
  onTutup: () => void;
}) {
  const { sesi, proker, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<{ tugas: Tugas; catatan: CatatanKerja[] }>("buka_tugas", { p_id: id });
  const { sibuk, galat: galatKirim, kirim } = useKirim();
  const [teks, setTeks] = useState("");
  const [tautan, setTautan] = useState("");
  const [geser, setGeser] = useState<number | null>(null);
  const [yakin, setYakin] = useState(false);

  const t = data?.tugas;
  if (!t) {
    return (
      <Dialog atas="Tugas" judul={galat ? "Tidak bisa dibuka" : "Memuat"} latar="bg-utama" onTutup={onTutup}>
        <Memuat galat={galat} onCoba={muat} />
      </Dialog>
    );
  }

  const atur = aturTugas(sesi, t);
  const ikut = sesi.peran !== "bph" && sesi.peran !== "admin";
  const kerjakan = ikut && (atur || t.status !== "selesai");
  const progres = geser ?? t.progres;
  const induk = t.induk ? cariInduk(t.induk) : undefined;

  async function jalankan(isi: object) {
    const hasil = await kirim("jalankan_tugas", { p_id: id, p_isi: teks || null, p_tautan: tautan || null, ...isi });
    if (!hasil) return;
    setTeks("");
    setTautan("");
    setGeser(null);
    muat();
  }

  return (
    <Dialog
      atas={`${t.untuk === "kepala" ? "Tugas dari Direktur" : "Tugas anggota"}, ${cariAsal(t.bidang).nama}`}
      judul={t.judul}
      gaya={gayaBidang(warnaBidang(t.bidang))}
      lebar="max-w-[640px]"
      onTutup={onTutup}
    >
      <div className="flex flex-wrap items-center gap-2">
        <LabelTugas status={t.status} />
        <Label nada={t.prioritas === "tinggi" ? "bahaya" : "biasa"}>Prioritas {PRIORITAS[t.prioritas].toLowerCase()}</Label>
        {telat(t, hariIni) && <Label nada="bahaya">{tulisSisa(t.tenggat!, hariIni)}</Label>}
      </div>
      {t.deskripsi && <Teks>{t.deskripsi}</Teks>}
      <Rincian
        baris={[
          ["Penanggung jawab", penerima(t)],
          ["Diberikan oleh", t.pemberi],
          ["Tenggat", t.tenggat ? tulisTanggal(t.tenggat, true) : "Tidak ada"],
          ["Proker", proker.find((p) => p.id === t.proker)?.nama],
          [
            "Bagian dari",
            induk && (
              <button type="button" onClick={() => onBuka(induk.id)} className="min-h-11 text-left font-semibold underline underline-offset-4">
                {induk.judul}
              </button>
            ),
          ],
        ]}
      />
      <div className="flex flex-col gap-1.5">
        <p className="flex items-baseline justify-between">
          <span className="font-semibold">Progres</span>
          <strong className="text-xl">{progres}%</strong>
        </p>
        <Batang persen={progres} nama="Progres tugas ini" />
      </div>

      {anak.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-[1.1875rem] font-bold">
            Dibagi menjadi {anak.length} tugas, {anak.filter((a) => a.status === "selesai").length} selesai
          </h3>
          <ul className="flex flex-col gap-2">
            {anak.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => onBuka(a.id)} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-tombol border border-garis bg-lembut px-3.5 py-2 text-left text-base hover:bg-garis-muda">
                  <span className="min-w-0 flex-[1_1_220px] break-words">
                    <strong>{a.judul}</strong>, {penerima(a)}
                  </span>
                  <LabelTugas status={a.status} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ikut && (
        <section aria-label="Kirim perkembangan" className="flex flex-col gap-4 rounded-kartu border border-garis bg-lembut p-4">
          {kerjakan && t.status !== "selesai" && (
            <label className="flex flex-col gap-1">
              <span className="font-semibold">Geser untuk mengubah progres: {progres}%</span>
              <input type="range" min={0} max={100} step={5} value={progres} onChange={(e) => setGeser(Number(e.target.value))} className="h-11 w-full accent-aksen" />
            </label>
          )}
          <Kolom nama="Komentar">
            <textarea rows={2} maxLength={2000} value={teks} onChange={(e) => setTeks(e.target.value)} className={ISIAN} />
          </Kolom>
          <Kolom nama="Tautan lampiran" bantuan="Misalnya berkas di Google Drive. Pastikan yang perlu membukanya sudah diberi izin.">
            <input type="url" maxLength={500} placeholder="https://" value={tautan} onChange={(e) => setTautan(e.target.value)} className={ISIAN} />
          </Kolom>
          <PesanGalat>{galatKirim}</PesanGalat>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={sibuk || (!teks.trim() && !tautan.trim() && (geser === null || geser === t.progres))}
              // Menggeser progres tugas yang belum dimulai berarti tugasnya sudah dikerjakan.
              onClick={() => jalankan({ p_progres: geser, p_status: geser && t.status === "belum" ? "dikerjakan" : null })}
              className={TOMBOL_UTAMA}
            >
              {sibuk ? "Mengirim" : "Kirim"}
            </button>
            {kerjakan && (t.status === "belum" || t.status === "revisi") && (
              <button type="button" disabled={sibuk} onClick={() => jalankan({ p_status: "dikerjakan" })} className={TOMBOL_BIASA}>
                Mulai kerjakan
              </button>
            )}
            {kerjakan && !atur && t.status !== "menunggu" && (
              <button type="button" disabled={sibuk} onClick={() => jalankan({ p_status: "menunggu", p_progres: geser })} className={TOMBOL_BIASA}>
                Minta persetujuan
              </button>
            )}
            {atur && t.status !== "selesai" && (
              <>
                <button type="button" disabled={sibuk} onClick={() => jalankan({ p_status: "selesai" })} className={TOMBOL_BIASA}>
                  {t.status === "menunggu" ? "Setujui" : "Tandai selesai"}
                </button>
                {t.status !== "belum" && (
                  <button type="button" disabled={sibuk} onClick={() => jalankan({ p_status: "revisi" })} className={TOMBOL_BIASA}>
                    Minta revisi
                  </button>
                )}
              </>
            )}
            {atur && t.status === "selesai" && (
              <button type="button" disabled={sibuk} onClick={() => jalankan({ p_status: "dikerjakan" })} className={TOMBOL_BIASA}>
                Buka lagi
              </button>
            )}
          </div>
          {atur && t.status !== "belum" && t.status !== "selesai" && <p className="text-base text-redup">Untuk minta revisi, tulis dulu di komentar apa yang perlu diperbaiki.</p>}
        </section>
      )}

      <Lampiran ke={{ tugas: id }} />
      <Catatan judul="Komentar dan riwayat" catatan={data.catatan} />

      <div className="flex flex-wrap items-center gap-2.5 border-t border-garis pt-5 empty:hidden">
        {t.untuk === "kepala" && pengelola(sesi, t.bidang) && (
          <button type="button" onClick={() => onBagi(t)} className={TOMBOL_UTAMA}>
            Bagikan ke anggota
          </button>
        )}
        {atur && (
          <>
            <button type="button" onClick={() => onUbah(t)} className={TOMBOL_BIASA}>
              Ubah tugas
            </button>
            <TombolHapus
              yakin={yakin}
              sibuk={sibuk}
              tanya="Hapus tugas ini beserta komentar dan riwayatnya?"
              onYakin={setYakin}
              onHapus={async () => {
                if (await kirim("hapus_tugas", { p_id: id })) onTutup();
              }}
            />
          </>
        )}
      </div>
    </Dialog>
  );
}

/** Pasangan nama dan isi. Yang kosong tidak ditampilkan. */
export function Rincian({ baris }: { baris: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col">
      {baris.map(
        ([nama, isi]) =>
          isi && (
            <div key={nama} className="flex flex-wrap gap-x-5 border-t border-garis-muda py-2 last:border-b">
              <dt className="flex-[1_1_150px] text-redup">{nama}</dt>
              <dd className="min-w-0 flex-[2_1_220px] font-semibold break-words">{isi}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

function FormTugas({ lama, induk, data, onSelesai, onTutup }: { lama?: Tugas; induk?: Tugas; data: Data; onSelesai: () => void; onTutup: () => void }) {
  const { sesi, namaku, proker } = useLatar();
  const direktur = sesi.peran === "direktur";
  const bidangSaya = semuaAsal.filter((b) => adalahBidang(b) && pengelola(sesi, b.slug));
  const awal = lama ?? induk;
  const [isi, setIsi] = useState({
    judul: lama?.judul ?? "",
    deskripsi: lama?.deskripsi ?? "",
    bidang: awal?.bidang ?? (direktur ? "" : sesi.asal),
    untuk: lama?.untuk ?? (direktur && !induk ? "kepala" : "anggota"),
    // Id anggota, "lain" untuk nama yang ditulis sendiri, atau kosong untuk siapa saja.
    orang: lama?.anggota ?? (lama?.penanggung ? "lain" : ""),
    penanggung: lama?.penanggung ?? "",
    prioritas: awal?.prioritas ?? "sedang",
    tenggat: awal?.tenggat ?? "",
    proker: awal?.proker ?? "",
    induk: lama?.induk ?? induk?.id ?? "",
  });
  const { sibuk, galat, kirim } = useKirim();
  const orang = data.anggota.filter((o) => o.bidang === isi.bidang);
  const tugasDirektur = data.tugas.filter((t) => t.untuk === "kepala" && t.bidang === isi.bidang && (t.status !== "selesai" || t.id === isi.induk));
  const anggota = isi.untuk === "anggota";
  const ubah = (baru: Partial<typeof isi>) => setIsi({ ...isi, ...baru });

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    const { orang: pilih, ...sisa } = isi;
    const hasil = await kirim("simpan_tugas", {
      p_id: lama?.id ?? null,
      p_isi: {
        ...sisa,
        anggota: anggota && pilih && pilih !== "lain" ? pilih : null,
        penanggung: anggota && pilih === "lain" ? isi.penanggung : null,
        tenggat: isi.tenggat || null,
        induk: (anggota && isi.induk) || null,
        pemberi: namaku ?? tulisSiapa(sesi),
      },
    });
    if (!hasil) return;
    onSelesai();
    onTutup();
  }

  return (
    <Dialog
      atas={induk ? `Bagian dari ${induk.judul}` : lama ? "Tugas" : "Tugas baru"}
      judul={lama ? "Ubah tugas" : induk ? "Bagikan ke anggota" : "Beri tugas"}
      gaya={gayaBidang(warnaBidang(isi.bidang || null))}
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <Kolom nama="Judul tugas">
          <input required minLength={3} maxLength={160} value={isi.judul} onChange={(e) => ubah({ judul: e.target.value })} className={ISIAN} />
        </Kolom>
        <Kolom nama="Deskripsi" bantuan="Apa yang harus dihasilkan dan seperti apa hasil yang diharapkan.">
          <textarea rows={4} maxLength={4000} value={isi.deskripsi} onChange={(e) => ubah({ deskripsi: e.target.value })} className={ISIAN} />
        </Kolom>
        {direktur && !induk && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Kolom nama="Bidang">
              <select required value={isi.bidang} onChange={(e) => ubah({ bidang: e.target.value, orang: "", proker: "", induk: "" })} className={ISIAN}>
                <option value="" disabled>
                  Pilih bidang
                </option>
                {bidangSaya.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.nama}
                  </option>
                ))}
              </select>
            </Kolom>
            <Kolom nama="Untuk">
              <select value={isi.untuk} onChange={(e) => ubah({ untuk: e.target.value as Tugas["untuk"] })} className={ISIAN}>
                <option value="kepala">Kepala Bidang</option>
                <option value="anggota">Anggota bidang</option>
              </select>
            </Kolom>
          </div>
        )}
        {anggota && (
          <Kolom
            nama="Penanggung jawab"
            bantuan={orang.length ? "Namanya terlihat oleh semua yang masuk sebagai anggota bidang ini." : "Daftarkan anggota di halaman Anggota supaya namanya muncul di sini."}
          >
            <select value={isi.orang} onChange={(e) => ubah({ orang: e.target.value })} className={ISIAN}>
              <option value="">Siapa saja di bidang ini</option>
              {orang.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nama}, {o.jabatan}
                </option>
              ))}
              <option value="lain">Tulis namanya sendiri</option>
            </select>
          </Kolom>
        )}
        {anggota && isi.orang === "lain" && (
          <Kolom nama="Nama penanggung jawab">
            <input required minLength={2} maxLength={80} value={isi.penanggung} onChange={(e) => ubah({ penanggung: e.target.value })} className={ISIAN} />
          </Kolom>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Prioritas">
            <select value={isi.prioritas} onChange={(e) => ubah({ prioritas: e.target.value as Prioritas })} className={ISIAN}>
              {pilihan(PRIORITAS).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom nama="Tenggat">
            <input type="date" value={isi.tenggat} onChange={(e) => ubah({ tenggat: e.target.value })} className={ISIAN} />
          </Kolom>
        </div>
        <Kolom nama="Untuk proker" bantuan="Boleh dikosongkan.">
          <select value={isi.proker} onChange={(e) => ubah({ proker: e.target.value })} className={ISIAN}>
            <option value="">Bukan bagian dari proker</option>
            {proker
              .filter((p) => !p.dariForm && p.bidang.slug === isi.bidang)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama}
                </option>
              ))}
          </select>
        </Kolom>
        {anggota && !induk && tugasDirektur.length > 0 && (
          <Kolom nama="Bagian dari tugas Direktur" bantuan="Boleh dikosongkan.">
            <select value={isi.induk} onChange={(e) => ubah({ induk: e.target.value })} className={ISIAN}>
              <option value="">Tugas tersendiri</option>
              {tugasDirektur.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.judul}
                </option>
              ))}
            </select>
          </Kolom>
        )}
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : lama ? "Simpan perubahan" : "Beri tugas"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}
