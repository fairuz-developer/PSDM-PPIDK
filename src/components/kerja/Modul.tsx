"use client";

import dataSitus from "@content/situs.json";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { adalahBidang, semuaAsal, tulisPeran } from "@/lib/asal";
import { unduhTabel } from "@/lib/berkas";
import { cocok, lihatSemua, namaBidang, warnaBidang, type CatatanKerja } from "@/lib/kerja";
import { bolehTulis, daftarBaris, MODUL, STATUS_HADIR, teks, tulisIsian, type Data, type Hadir, type Modul, type NamaModul, type Sertifikat } from "@/lib/modul";
import { unduhDokumen } from "@/lib/pdf";
import { gayaBidang } from "@/lib/tampilan";
import { tulisAntara, tulisJam, tulisSisa, tulisTanggal } from "@/lib/tanggal";
import type { Peran } from "@/lib/tipe";
import { useAmbil, useBuka, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Panggung } from "../Panggung";
import { Bagian, Cari, Kosong, Label, Memuat, Saring, TAUTAN, TautanLuar, Teks, TombolHapus } from "./Bagian";
import { Catatan } from "./Catatan";
import { FormModul, type Orang } from "./FormModul";
import { Kehadiran, SertifikatKegiatan, Survei } from "./Kehadiran";
import { Lampiran } from "./Lampiran";
import { RingkasanUang } from "./Keuangan";
import { MenungguDisetujui } from "./Persetujuan";
import { PutusanRapat } from "./PutusanRapat";
import { Rincian } from "./Tugas";
import { UnggahArsip } from "./UnggahArsip";

type Isi = { data: Data[]; anggota: Orang[] };
export type IsiData = {
  data: Data;
  atur: boolean;
  catatan: CatatanKerja[];
  hadir: Hadir[];
  survei: { nilai: number; pesan: string | null }[];
  sertifikat: Sertifikat[];
  perjalanan: { id: string; judul: string; tanggal: string | null; status: Hadir["status"]; nilai: number | null; catatan: string | null }[];
};

/** Jenis lain yang ikut diambil, untuk saran isian atau hitungan di atas daftar. */
const IKUT: Partial<Record<NamaModul, NamaModul[]>> = { keuangan: ["anggaran"], anggaran: ["keuangan"], peserta: ["tahap"], kegiatan: ["peserta"] };
const SEMULA = 48;

/** Tautan ke halaman umum yang menampilkan isi modul ini. */
const UMUM: Partial<Record<NamaModul, [string, string]>> = {
  kegiatan: ["/kegiatan", "Lihat halaman pendaftaran"],
  peluang: ["/peluang", "Lihat halaman Peluang"],
  masukan: ["/masukan", "Lihat formulir Masukan"],
};

function urutkan(m: Modul, data: Data[], hariIni: string) {
  if (m.urut === "judul") return data.toSorted((a, b) => a.judul.localeCompare(b.judul, "id"));
  if (m.urut === "urutan") return data.toSorted((a, b) => Number(a.isi.urutan ?? 999) - Number(b.isi.urutan ?? 999));
  if (m.urut !== "mendatang") return data;
  // Yang belum lewat lebih dulu, mulai dari yang terdekat. Yang sudah lewat menyusul, mulai dari yang terbaru.
  const depan = (d: Data) => !d.tanggal || (d.selesai ?? d.tanggal) >= hariIni;
  return data.toSorted((a, b) => Number(depan(b)) - Number(depan(a)) || (depan(a) ? (a.tanggal ?? "9999").localeCompare(b.tanggal ?? "9999") : b.tanggal!.localeCompare(a.tanggal!)));
}

/** Satu halaman untuk satu jenis data: daftar, pencarian, saringan, formulir, dan detailnya. */
export function HalamanModul({ id: jenis }: { id: NamaModul }) {
  const m = MODUL[jenis];
  const { sesi, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<Isi>("daftar_data", { p_jenis: [m.id, ...(IKUT[m.id] ?? [])] });
  const { id, buka, tutup } = useBuka();
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const awal = useSearchParams().get("status");
  const [status, setStatus] = useState(awal && awal in m.status ? awal : "");
  const [saring, setSaring] = useState("");
  const [banyak, setBanyak] = useState(SEMULA);
  const [form, setForm] = useState<{ lama?: Data } | null>(null);
  const [unggah, setUnggah] = useState(false);

  const kolomSaring = m.isian.find((i) => i.kolom === m.saringKolom);
  const semua = data?.data.filter((d) => d.jenis === m.id) ?? [];
  const tampil = urutkan(
    m,
    semua.filter(
      (d) =>
        (!bidang || (bidang === "pusat" ? !d.bidang : d.bidang === bidang)) &&
        (!status || d.status === status) &&
        (!saring || d.isi[m.saringKolom!] === saring) &&
        cocok(cari, d.judul, d.nama_orang, d.nomor ? `nomor ${d.nomor}` : "", ...m.isian.filter((i) => i.macam !== "baris").map((i) => tulisIsian(i, d))),
    ),
    hariIni,
  );
  const potong = tampil.slice(0, banyak);
  const kelompok = m.kelompok
    ? Object.entries(Object.groupBy(potong, (d) => (m.kelompok!.kolom === "bidang" ? namaBidang(d.bidang) : teks(d.isi[m.kelompok!.kolom]) || `Tanpa ${m.kelompok!.nama}`)))
    : [["", potong] as const];

  function unduh() {
    const kolom = m.isian.filter((i) => !["paragraf", "baris", "centang", "terlibat"].includes(i.macam));
    unduhTabel(m.nama, [
      ["Judul", "Bidang", "Status", ...kolom.map((i) => i.nama)],
      ...tampil.map((d) => [d.judul, namaBidang(d.bidang), m.status[d.status]?.nama, ...kolom.map((i) => (i.kolom === "jumlah" ? d.jumlah : tulisIsian(i, d)))]),
    ]);
  }

  return (
    <>
      <Panggung judul={m.nama} ikon={m.ikon} ringkas>
        {m.pengantar(sesi)}
      </Panggung>
      {m.id === "pengajuan" && sesi.peran !== "bph" && <MenungguDisetujui pengajuan={semua} />}
      {(m.id === "keuangan" || m.id === "anggaran") && data && <RingkasanUang data={data.data} />}
      <Bagian
        judul={m.id === "pengajuan" ? "Proposal dan program kerja" : `Daftar ${m.satu}`}
        ket={data && `${tampil.length} dari ${semua.length} ${m.satu}`}
        aksi={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 empty:hidden">
            {UMUM[m.id] && (
              <Link href={UMUM[m.id]![0]} className={TAUTAN}>
                {UMUM[m.id]![1]}
              </Link>
            )}
            {bolehTulis(sesi, m) && (
              <button type="button" onClick={() => setForm({})} className={m.id === "dokumen" ? TAUTAN : TOMBOL_UTAMA}>
                {m.tombol}
              </button>
            )}
            {bolehTulis(sesi, m) && m.id === "dokumen" && (
              <button type="button" onClick={() => setUnggah(true)} className={TOMBOL_UTAMA}>
                <Ikon nama="unggah" />
                Unggah berkas
              </button>
            )}
          </div>
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama={`Cari ${m.satu}`} nilai={cari} onUbah={setCari} />
          {lihatSemua(sesi) && !m.hanya && m.id !== "masukan" && (
            <Saring
              nama="Bidang"
              nilai={bidang}
              semua="Semua"
              pilihan={[...(m.tanpaBidang ? [{ id: "pusat", nama: "Seluruh direktorat" }] : []), ...semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))]}
              onUbah={setBidang}
            />
          )}
          {Object.keys(m.status).length > 1 && <Saring nama="Status" nilai={status} semua="Semua status" pilihan={Object.entries(m.status).map(([s, x]) => ({ id: s, nama: x.nama }))} onUbah={setStatus} />}
          {kolomSaring && <Saring nama={kolomSaring.nama} nilai={saring} semua="Semua" pilihan={Object.entries(kolomSaring.pilihan!).map(([k, nama]) => ({ id: k, nama }))} onUbah={setSaring} />}
        </div>
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !tampil.length && <Kosong>{semua.length ? `Tidak ada ${m.satu} yang cocok dengan saringan ini.` : `Belum ada ${m.satu}.`}</Kosong>}
        {kelompok.map(([nama, isi]) => (
          <section key={nama} aria-label={nama || undefined} className="flex flex-col gap-3 empty:hidden">
            {nama && (
              <h3 className="flex items-center gap-2.5 text-lg font-bold break-words">
                {nama}
                <Label>{isi!.length}</Label>
              </h3>
            )}
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-3 empty:hidden">
              {isi!.map((d) => (
                <KartuData key={d.id} m={m} d={d} hariIni={hariIni} onBuka={() => buka(d.id)} />
              ))}
            </ul>
          </section>
        ))}
        <div className="flex flex-wrap gap-2.5 empty:hidden">
          {tampil.length > banyak && (
            <button type="button" onClick={() => setBanyak(banyak + SEMULA)} className={TOMBOL_BIASA}>
              Tampilkan {Math.min(SEMULA, tampil.length - banyak)} lagi
            </button>
          )}
          {tampil.length > 0 && sesi.peran !== "anggota" && (
            <button type="button" onClick={unduh} className={TOMBOL_BIASA}>
              <Ikon nama="unduh" />
              Unduh tabel
            </button>
          )}
        </div>
      </Bagian>
      {unggah && <UnggahArsip onSelesai={muat} onTutup={() => setUnggah(false)} />}
      {id && !form && <DetailData key={id} m={m} id={id} orang={data?.anggota ?? []} peserta={data?.data.filter((d) => d.jenis === "peserta") ?? []} onUbah={(lama) => setForm({ lama })} onSelesai={muat} onTutup={tutup} />}
      {form && (
        <FormModul
          m={m}
          lama={form.lama}
          data={data?.data ?? []}
          orang={data?.anggota ?? []}
          onSelesai={(d) => {
            muat();
            setForm(null);
            if (d.id !== id) buka(d.id);
          }}
          onTutup={() => setForm(null)}
        />
      )}
    </>
  );
}

const LabelData = ({ m, status }: { m: Modul; status: string }) => <Label nada={m.status[status]?.nada}>{m.status[status]?.nama ?? status}</Label>;

/** Waktu di kartu. Kalau hanya ada tanggal selesai, itu tenggat, jadi sisanya ikut ditulis. */
function waktu(m: Modul, d: Data, hariIni: string): { tulisan: string; telat?: boolean } {
  if (m.isian.some((i) => i.macam === "bulan")) return { tulisan: "" };
  const tenggat = !m.isian.some((i) => i.kolom === "tanggal") && m.isian.find((i) => i.kolom === "selesai");
  if (tenggat) {
    if (!d.selesai) return { tulisan: "" };
    const jalan = !["selesai", "tutup"].includes(d.status);
    return { tulisan: `${tenggat.nama} ${tulisTanggal(d.selesai)}${jalan ? `, ${tulisSisa(d.selesai, hariIni).toLowerCase()}` : ""}`, telat: jalan && d.selesai < hariIni };
  }
  if (!d.tanggal) return { tulisan: d.selesai ? `Sampai ${tulisTanggal(d.selesai)}` : "" };
  const jam = teks(d.isi.jam) && `, ${tulisJam([teks(d.isi.jam), teks(d.isi.jam_selesai)].filter(Boolean).join("-"))}`;
  return { tulisan: `${d.selesai && d.selesai !== d.tanggal ? tulisAntara(d.tanggal, d.selesai) : tulisTanggal(d.tanggal)}${jam}` };
}

export function KartuData({ m, d, hariIni, onBuka }: { m: Modul; d: Data; hariIni: string; onBuka: () => void }) {
  const { tulisan, telat } = waktu(m, d, hariIni);
  const hitungan = [
    d.hadir && d.jenis === "peserta" && d.hadir.semua > 0 && `Hadir ${d.hadir.hadir} dari ${d.hadir.semua} kegiatan`,
    d.hadir?.nilai != null && `nilai rata-rata ${d.hadir.nilai.toLocaleString("id-ID")}`,
    d.hadir && d.jenis !== "peserta" && d.hadir.semua > 0 && (d.hadir.hadir ? `${d.hadir.hadir} dari ${d.hadir.semua} orang hadir` : `${d.hadir.semua} peserta`),
    d.survei?.rata != null && `kepuasan ${d.survei.rata.toLocaleString("id-ID")} dari 5`,
    d.berkas > 0 && `${d.berkas} berkas`,
    d.komentar > 0 && `${d.komentar} komentar`,
  ].filter(Boolean);
  return (
    <li style={gayaBidang(warnaBidang(d.bidang))} className="flex">
      <button type="button" onClick={onBuka} className="pejal-garis flex w-full min-w-0 flex-col items-start gap-2 rounded-kartu border-l-[6px] border-l-aksen bg-kertas p-4 text-left text-base leading-snug">
        <span className="flex flex-wrap items-center gap-2">
          <LabelData m={m} status={d.status} />
          {d.nomor && <Label>Nomor {d.nomor}</Label>}
          {d.isi.prioritas === "tinggi" && d.status !== "selesai" && <Label nada="bahaya">Prioritas tinggi</Label>}
        </span>
        <span className="max-w-full text-lg font-bold break-words">{d.judul}</span>
        {d.jumlah !== null && <strong className="text-xl break-words">{tulisIsian(m.isian.find((i) => i.kolom === "jumlah")!, d)}</strong>}
        <span className="flex max-w-full flex-col">
          {d.nama_orang && d.nama_orang !== d.judul && <span className="break-words">{d.nama_orang}</span>}
          {m.isian
            .filter((i) => i.kartu && tulisIsian(i, d))
            .map((i) => (
              <span key={i.kolom} className="line-clamp-2 break-words">
                {tulisIsian(i, d)}
              </span>
            ))}
          {!m.hanya && m.id !== "masukan" && <span className="text-aksen-tua">{[d.bidang, ...d.terlibat].map(namaBidang).join(", ")}</span>}
        </span>
        <span className="mt-auto flex max-w-full flex-col">
          {tulisan && <span className={telat ? "font-bold text-[#8a171b]" : "text-redup"}>{tulisan}</span>}
          {hitungan.length > 0 && <span className="text-redup">{hitungan.join(", ").replace(/^./, (h) => h.toUpperCase())}</span>}
        </span>
      </button>
    </li>
  );
}

function DetailData({ m, id, orang, peserta, onUbah, onSelesai, onTutup }: { m: Modul; id: string; orang: Orang[]; peserta: Data[]; onUbah: (d: Data) => void; onSelesai: () => void; onTutup: () => void }) {
  const { sesi, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<IsiData>("buka_data", { p_id: id });
  const { sibuk, galat: galatKirim, setGalat, kirim } = useKirim();
  const [tulisan, setTulisan] = useState("");
  const [tautan, setTautan] = useState("");
  const [yakin, setYakin] = useState(false);

  const d = data?.data;
  if (!d || d.jenis !== m.id) {
    return (
      <Dialog atas={m.nama} judul={galat || d ? "Tidak bisa dibuka" : "Memuat"} latar="bg-utama" onTutup={onTutup}>
        <Memuat galat={d ? "Isinya tidak ada di halaman ini." : galat} onCoba={muat} />
      </Dialog>
    );
  }
  const direktur = sesi.peran === "direktur";
  const urus = direktur || ((sesi.peran === "kepala" || sesi.peran === "sekretaris") && sesi.asal === d.bidang);
  const langkah = (m.langkah ?? []).filter((l) => l.dari!.includes(d.status) && (l.siapa === "direktur" ? direktur : l.siapa === "bidang" ? urus && !direktur : urus));
  const ikut = sesi.peran !== "anggota" && sesi.peran !== "bph" && m.id !== "masukan";
  const pembuat = d.pembuat.peran && [d.pembuat.nama, tulisPeran(d.pembuat as { peran: Peran; asal: string })].filter(Boolean).join(", ");
  const { tulisan: saat } = waktu(m, d, hariIni);

  async function jalankan(status: string | null) {
    if (!(await kirim("jalankan_data", { p_id: id, p_status: status, p_isi: tulisan || null, p_tautan: tautan || null }))) return;
    setTulisan("");
    setTautan("");
    muat();
    onSelesai();
  }

  return (
    <Dialog
      atas={[m.satu.replace(/^./, (h) => h.toUpperCase()), d.nomor && `nomor ${d.nomor}`].filter(Boolean).join(" ")}
      judul={d.judul}
      bawah={saat || undefined}
      gaya={gayaBidang(warnaBidang(d.bidang))}
      lebar="max-w-[760px]"
      onTutup={onTutup}
    >
      <div className="flex flex-wrap items-center gap-2">
        <LabelData m={m} status={d.status} />
        {m.umum && <Label>{d.umum ? (m.id === "kegiatan" || m.id === "peluang" ? "Tampil untuk umum" : "Terlihat anggota") : "Hanya pengurus"}</Label>}
      </div>
      <Rincian
        baris={[
          ...m.isian
            .filter((i) => !["paragraf", "baris", "tautan", "centang", "terlibat"].includes(i.macam))
            .map((i): [string, ReactNode] => [i.nama, i.macam === "jam" ? tulisJam(tulisIsian(i, d)) : tulisIsian(i, d)]),
          ["Bidang", m.id !== "masukan" && namaBidang(d.bidang)],
          ["Bidang lain yang ikut", d.terlibat.map(namaBidang).join(", ")],
          ["Dibuat oleh", pembuat],
        ]}
      />
      {m.isian.map((i) => (
        <IsiPanjang key={i.kolom} i={i} d={d} lewati={i.kolom === "putusan"} />
      ))}
      {m.isian
        .filter((i) => i.macam === "tautan" && teks(d.isi[i.kolom]))
        .map((i) => (
          <section key={i.kolom}>
            <h3 className="text-[1.1875rem] font-bold">{i.nama}</h3>
            <TautanLuar alamat={teks(d.isi[i.kolom])} />
          </section>
        ))}
      {m.id === "rapat" && <PutusanRapat d={d} orang={orang} catatan={data.catatan} urus={urus} onSelesai={muat} />}
      {m.id === "peserta" && <Perjalanan isi={data.perjalanan} />}
      {(m.id === "rapat" || m.id === "kegiatan") && (urus || data.hadir.length > 0) && <Kehadiran d={d} hadir={data.hadir} urus={urus} orang={orang} peserta={peserta} onSelesai={muat} />}
      {m.id === "kegiatan" && urus && (
        <>
          <Survei d={d} isi={data.survei} />
          <SertifikatKegiatan d={d} isi={data.sertifikat} hadir={data.hadir} onSelesai={muat} />
        </>
      )}
      {m.id !== "masukan" && <Lampiran ke={{ data: id }} />}

      {(ikut || langkah.length > 0) && (
        <section aria-label="Tindak lanjut" className="flex flex-col gap-4 rounded-kartu border border-garis bg-lembut p-4">
          {ikut && (
            <>
              <Kolom nama="Komentar" bantuan={langkah.some((l) => l.catatan) ? "Wajib diisi kalau meminta revisi atau menolak." : undefined}>
                <textarea rows={2} maxLength={2000} value={tulisan} onChange={(e) => setTulisan(e.target.value)} className={ISIAN} />
              </Kolom>
              <Kolom nama="Tautan lampiran">
                <input type="url" maxLength={500} placeholder="https://" value={tautan} onChange={(e) => setTautan(e.target.value)} className={ISIAN} />
              </Kolom>
            </>
          )}
          <PesanGalat>{galatKirim}</PesanGalat>
          <div className="flex flex-wrap gap-2.5">
            {langkah.map((l, n) => (
              <button key={l.ke} type="button" disabled={sibuk} onClick={() => jalankan(l.ke)} className={n ? TOMBOL_BIASA : TOMBOL_UTAMA}>
                {l.tombol}
              </button>
            ))}
            {ikut && (
              <button type="button" disabled={sibuk || (!tulisan.trim() && !tautan.trim())} onClick={() => jalankan(null)} className={`${TOMBOL_BIASA} disabled:opacity-70`}>
                Kirim komentar
              </button>
            )}
          </div>
          {m.statusBebas && data.atur && (
            <div className="flex sm:max-w-[260px]">
              <Saring nama="Ubah status" nilai={d.status} pilihan={Object.entries(m.status).map(([s, x]) => ({ id: s, nama: x.nama }))} onUbah={(s) => s && !sibuk && jalankan(s)} />
            </div>
          )}
        </section>
      )}
      {!ikut && <PesanGalat>{galatKirim}</PesanGalat>}

      {sesi.peran !== "anggota" && <Catatan judul="Komentar dan riwayat" catatan={data.catatan} modul={m} />}

      <div className="flex flex-wrap items-center gap-2.5 border-t border-garis pt-5 empty:hidden">
        {data.atur && m.tulis !== "tidak" && (
          <button type="button" onClick={() => onUbah(d)} className={TOMBOL_UTAMA}>
            {m.id === "rapat" && !d.isi.notulensi ? "Tulis notulensi atau ubah" : d.status === "revisi" ? "Perbaiki" : "Ubah"}
          </button>
        )}
        {m.id === "rapat" && <UnduhNotulensi d={d} hadir={data.hadir} onGagal={() => setGalat("PDF-nya gagal dibuat. Coba lagi.")} />}
        {(data.atur || direktur) && (
          <TombolHapus
            yakin={yakin}
            sibuk={sibuk}
            tanya={`Hapus ${m.satu} ini beserta komentar, berkas, dan riwayatnya?${data.sertifikat.length ? " Sertifikat yang sudah terbit juga ikut hilang." : ""}`}
            onYakin={setYakin}
            onHapus={async () => {
              if (!(await kirim("hapus_data", { p_id: id }))) return;
              onSelesai();
              onTutup();
            }}
          />
        )}
      </div>
    </Dialog>
  );
}

/** Paragraf dan baris berulang. Langkah pedoman diberi nomor. */
function IsiPanjang({ i, d, lewati }: { i: Modul["isian"][number]; d: Data; lewati?: boolean }) {
  if (lewati || (i.macam !== "paragraf" && i.macam !== "baris")) return null;
  const isi = teks(d.isi[i.kolom]);
  const baris = i.macam === "baris" ? daftarBaris(d.isi[i.kolom]) : [];
  if (!isi && !baris.length) return null;
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-[1.1875rem] font-bold">{i.nama}</h3>
      {i.kolom === "langkah" ? (
        <ol className="flex list-decimal flex-col gap-2 pl-6 marker:font-bold marker:text-aksen-tua">
          {isi
            .split("\n")
            .map((l) => l.replace(/^\s*(\d+[.)]|[-•])\s*/, "").trim())
            .filter(Boolean)
            .map((l, n) => (
              <li key={n} className="pl-1 break-words">
                {l}
              </li>
            ))}
        </ol>
      ) : (
        isi && <Teks>{isi}</Teks>
      )}
      {baris.length > 0 && (
        <ul className="flex flex-col gap-2">
          {baris.map((b, n) => (
            <li key={n} className="rounded-tombol border border-garis bg-lembut px-3.5 py-2.5 text-base leading-snug">
              {i.baris!.map((k) => {
                const nilai = k.macam === "tanggal" && b[k.kolom] ? tulisTanggal(b[k.kolom]) : b[k.kolom];
                return (
                  nilai && (
                    <span key={k.kolom} className={`block break-words ${k.wajib ? "font-semibold" : "text-redup"}`}>
                      {k.wajib ? nilai : `${k.nama}: ${nilai}`}
                    </span>
                  )
                );
              })}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Kegiatan yang pernah diikuti seorang peserta kaderisasi. */
function Perjalanan({ isi }: { isi: IsiData["perjalanan"] }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[1.1875rem] font-bold">Kegiatan yang diikuti</h3>
      {!isi.length && <p className="text-redup">Belum ada. Tambahkan namanya di daftar peserta sebuah kegiatan.</p>}
      <ul className="flex flex-col gap-2">
        {isi.map((k) => (
          <li key={k.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-tombol border border-garis bg-lembut px-3.5 py-2.5 text-base leading-snug">
            <span className="min-w-0 flex-[1_1_220px]">
              <strong className="break-words">{k.judul}</strong>
              <span className="block text-redup">{[k.tanggal && tulisTanggal(k.tanggal), k.nilai !== null && `nilai ${k.nilai.toLocaleString("id-ID")}`].filter(Boolean).join(", ")}</span>
              {k.catatan && <span className="block break-words">{k.catatan}</span>}
            </span>
            <Label nada={k.status === "alpa" ? "bahaya" : "biasa"}>{STATUS_HADIR[k.status]}</Label>
          </li>
        ))}
      </ul>
    </section>
  );
}

function UnduhNotulensi({ d, hadir, onGagal }: { d: Data; hadir: Hadir[]; onGagal: () => void }) {
  const [sibuk, setSibuk] = useState(false);
  async function unduh() {
    setSibuk(true);
    const nama = (s: Hadir["status"]) => hadir.filter((h) => h.status === s).map((h) => h.nama);
    try {
      await unduhDokumen(
        {
          judul: `Notulensi ${d.judul}`,
          jenis: "Notulensi rapat",
          bidang: d.bidang ? `Bidang ${namaBidang(d.bidang)}` : "Seluruh direktorat",
          rincian: [
            ["Tanggal", d.tanggal && tulisTanggal(d.tanggal, true)],
            ["Waktu", teks(d.isi.jam) && `${tulisJam([teks(d.isi.jam), teks(d.isi.jam_selesai)].filter(Boolean).join("-")).replace("–", " sampai ")} waktu Kairo`],
            ["Tempat", teks(d.isi.tempat)],
            ["Bidang", [d.bidang, ...d.terlibat].map(namaBidang).join(", ")],
          ],
          bagian: [
            ["Peserta yang hadir", nama("hadir").join("\n")],
            ["Tidak hadir", [...nama("izin").map((n) => `${n} (izin)`), ...nama("sakit").map((n) => `${n} (sakit)`), ...nama("alpa")].join("\n")],
            ["Agenda", teks(d.isi.agenda)],
            ["Notulensi", teks(d.isi.notulensi)],
            [
              "Keputusan dan tindak lanjut",
              daftarBaris(d.isi.putusan)
                .map((p, n) => [`${n + 1}. ${p.putusan ?? ""}`, p.lanjut && `Tindak lanjut: ${p.lanjut}`, p.pj && `Penanggung jawab: ${p.pj}`, p.tenggat && `Tenggat: ${tulisTanggal(p.tenggat)}`].filter(Boolean).join("\n"))
                .join("\n"),
            ],
          ],
        },
        { ...dataSitus, warna: dataSitus.warnaUtama },
      );
    } catch {
      onGagal();
    }
    setSibuk(false);
  }
  return (
    <button type="button" onClick={unduh} disabled={sibuk} className={TOMBOL_BIASA}>
      <Ikon nama="unduh" />
      {sibuk ? "Membuat PDF" : "Unduh PDF"}
    </button>
  );
}
