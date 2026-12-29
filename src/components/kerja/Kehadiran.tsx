"use client";

import dataSitus from "@content/situs.json";
import { useState } from "react";
import { unduhTabel } from "@/lib/berkas";
import { namaBidang, pilihan } from "@/lib/kerja";
import { STATUS_HADIR, type Data, type Hadir, type Sertifikat, type StatusHadir } from "@/lib/modul";
import { unduhSertifikat } from "@/lib/pdf";
import { useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Label, Teks } from "./Bagian";
import type { Orang } from "./FormModul";
import { Centang } from "./Pengumuman";

const JUDUL = "text-[1.1875rem] font-bold";

/** Daftar peserta rapat atau kegiatan, dengan presensi dan nilainya. */
export function Kehadiran({ d, hadir, urus, orang, peserta, onSelesai }: { d: Data; hadir: Hadir[]; urus: boolean; orang: Orang[]; peserta: Data[]; onSelesai: () => void }) {
  const rapat = d.jenis === "rapat";
  const [ubahan, setUbahan] = useState<Record<string, Partial<Hadir>>>({});
  const [tambah, setTambah] = useState(false);
  const [hapus, setHapus] = useState("");
  const { sibuk, galat, kirim } = useKirim();
  const jumlah = (s: StatusHadir) => hadir.filter((h) => h.status === s).length;
  const berubah = Object.keys(ubahan).length;
  const ubah = (id: string, isi: Partial<Hadir>) => setUbahan({ ...ubahan, [id]: { ...ubahan[id], ...isi } });

  async function simpan() {
    // Barisnya dikirim utuh, karena yang tidak dikirim dianggap dikosongkan.
    const isi = hadir.filter((h) => ubahan[h.id]).map(({ id, nama, kontak, asal, status, nilai, catatan }) => ({ id, nama, kontak, asal, status, nilai, catatan, ...ubahan[id] }));
    if (!(await kirim("simpan_hadir", { p_data: d.id, p_isi: isi }))) return;
    setUbahan({});
    onSelesai();
  }

  const unduh = () =>
    unduhTabel(`Peserta ${d.judul}`, [
      ["Nama", "Asal", "Kontak", "Kehadiran", "Nilai", "Catatan"],
      ...hadir.map((h) => [h.nama, h.asal, h.kontak, STATUS_HADIR[h.status], h.nilai, h.catatan]),
    ]);

  return (
    <section aria-label="Peserta" className="flex flex-col gap-3">
      <div>
        <h3 className={JUDUL}>Peserta dan presensi</h3>
        <p className="text-base text-redup">
          {hadir.length
            ? `${hadir.length} orang. ${(Object.keys(STATUS_HADIR) as StatusHadir[])
                .filter(jumlah)
                .map((s) => `${STATUS_HADIR[s]} ${jumlah(s)}`)
                .join(", ")}.`
            : "Belum ada peserta."}
        </p>
      </div>
      <ul className="flex max-h-[460px] flex-col gap-2 overflow-y-auto overscroll-contain empty:hidden">
        {hadir.map((h) => {
          const kini = { ...h, ...ubahan[h.id] };
          const ket = [h.asal, h.kontak, h.mandiri && "mendaftar sendiri"].filter(Boolean).join(", ");
          return (
            <li key={h.id} className="flex flex-wrap items-center gap-2.5 rounded-tombol border border-garis bg-lembut px-3.5 py-2.5 text-base leading-snug">
              <span className="min-w-0 flex-[1_1_180px]">
                <strong className="break-words">{h.nama}</strong>
                {ket && <span className="block break-words text-redup">{ket}</span>}
              </span>
              {urus ? (
                <span className="flex flex-[1_1_260px] flex-wrap items-center gap-2">
                  <select aria-label={`Kehadiran ${h.nama}`} value={kini.status} onChange={(e) => ubah(h.id, { status: e.target.value as StatusHadir })} className={`${ISIAN} min-h-11! flex-[2_1_130px]`}>
                    {pilihan(STATUS_HADIR).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama}
                      </option>
                    ))}
                  </select>
                  {!rapat && (
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="any"
                      inputMode="decimal"
                      placeholder="Nilai"
                      aria-label={`Nilai ${h.nama}, 0 sampai 100`}
                      value={kini.nilai ?? ""}
                      onChange={(e) => ubah(h.id, { nilai: e.target.value === "" ? null : Math.min(100, Math.max(0, Number(e.target.value))) })}
                      className={`${ISIAN} min-h-11! flex-[1_1_80px]`}
                    />
                  )}
                  <button
                    type="button"
                    disabled={sibuk}
                    aria-label={hapus === h.id ? `Ya, hapus ${h.nama}` : `Hapus ${h.nama} dari daftar`}
                    onClick={async () => {
                      if (hapus !== h.id) return setHapus(h.id);
                      if (await kirim("hapus_hadir", { p_id: h.id })) onSelesai();
                    }}
                    className="min-h-11 flex-none px-1.5 font-semibold text-[#8a171b] underline underline-offset-4"
                  >
                    {hapus === h.id ? "Ya, hapus" : "Hapus"}
                  </button>
                  {!rapat && (
                    <input
                      maxLength={500}
                      placeholder="Catatan penilaian"
                      aria-label={`Catatan untuk ${h.nama}`}
                      value={kini.catatan ?? ""}
                      onChange={(e) => ubah(h.id, { catatan: e.target.value })}
                      className={`${ISIAN} min-h-11! basis-full`}
                    />
                  )}
                </span>
              ) : (
                <Label nada={h.status === "alpa" ? "bahaya" : "biasa"}>{STATUS_HADIR[h.status]}</Label>
              )}
            </li>
          );
        })}
      </ul>
      <PesanGalat>{galat}</PesanGalat>
      {urus && (
        <>
          <div className="flex flex-wrap gap-2.5">
            {berubah > 0 && (
              <button type="button" disabled={sibuk} onClick={simpan} className={TOMBOL_UTAMA}>
                {sibuk ? "Menyimpan" : `Simpan presensi ${berubah} orang`}
              </button>
            )}
            {hadir.some((h) => (ubahan[h.id]?.status ?? h.status) === "terdaftar") && (
              <button
                type="button"
                onClick={() => setUbahan({ ...ubahan, ...Object.fromEntries(hadir.filter((h) => (ubahan[h.id]?.status ?? h.status) === "terdaftar").map((h) => [h.id, { ...ubahan[h.id], status: "hadir" as const }])) })}
                className={TOMBOL_BIASA}
              >
                Tandai semua hadir
              </button>
            )}
            <button type="button" aria-expanded={tambah} onClick={() => setTambah(!tambah)} className={TOMBOL_BIASA}>
              Tambah peserta
            </button>
            {hadir.length > 0 && (
              <button type="button" onClick={unduh} className={TOMBOL_BIASA}>
                <Ikon nama="unduh" />
                Unduh tabel
              </button>
            )}
          </div>
          {tambah && (
            <TambahPeserta
              d={d}
              hadir={hadir}
              orang={orang}
              peserta={peserta}
              onSelesai={() => {
                setTambah(false);
                onSelesai();
              }}
            />
          )}
        </>
      )}
    </section>
  );
}

function TambahPeserta({ d, hadir, orang, peserta, onSelesai }: { d: Data; hadir: Hadir[]; orang: Orang[]; peserta: Data[]; onSelesai: () => void }) {
  const [pilih, setPilih] = useState<string[]>([]);
  const [nama, setNama] = useState("");
  const { sibuk, galat, kirim } = useKirim();
  const ikut = [d.bidang, ...d.terlibat];
  // Rapat mengundang pengurus. Kegiatan kaderisasi juga bisa diisi peserta kaderisasi, supaya perkembangannya tercatat.
  const kelompok = [
    ...(d.bidang === "kaderisasi" ? [{ judul: "Peserta kaderisasi", apa: "peserta" as const, isi: peserta.filter((p) => p.status === "aktif").map((p) => ({ id: p.id, nama: p.judul })) }] : []),
    { judul: "Anggota direktorat", apa: "anggota" as const, isi: orang.filter((o) => !d.bidang || ikut.includes(o.bidang)).map((o) => ({ id: o.id, nama: o.nama })) },
  ]
    .map((k) => ({ ...k, isi: k.isi.filter((o) => !hadir.some((h) => h[k.apa] === o.id)) }))
    .filter((k) => k.isi.length);
  const tulis = nama
    .split("\n")
    .map((n) => n.split(",").map((x) => x.trim()))
    .filter(([n]) => n?.length >= 2);

  async function simpan() {
    const isi = [
      ...kelompok.flatMap((k) => k.isi.filter((o) => pilih.includes(o.id)).map((o) => ({ [k.apa]: o.id, nama: o.nama }))),
      ...tulis.map(([n, asal]) => ({ nama: n.slice(0, 80), asal: asal?.slice(0, 80) || null })),
    ];
    if (await kirim("simpan_hadir", { p_data: d.id, p_isi: isi })) onSelesai();
  }

  return (
    <div className="gerak-[naik] flex flex-col gap-4 rounded-kartu border border-garis bg-lembut p-4 [--lama:0.35s]">
      {kelompok.map((k) => {
        const semua = k.isi.every((o) => pilih.includes(o.id));
        const lain = pilih.filter((p) => !k.isi.some((o) => o.id === p));
        return (
          <fieldset key={k.apa} className="min-w-0">
            <legend className="font-semibold">{k.judul}</legend>
            {k.isi.length > 1 && (
              <Centang nyala={semua} onUbah={() => setPilih(semua ? lain : [...lain, ...k.isi.map((o) => o.id)])}>
                Semua, {k.isi.length} orang
              </Centang>
            )}
            <div className="grid max-h-60 gap-x-4 overflow-y-auto sm:grid-cols-2">
              {k.isi.map((o) => (
                <Centang key={o.id} nyala={pilih.includes(o.id)} onUbah={(ya) => setPilih(ya ? [...pilih, o.id] : pilih.filter((p) => p !== o.id))}>
                  <span className="font-normal break-words">{o.nama}</span>
                </Centang>
              ))}
            </div>
          </fieldset>
        );
      })}
      <Kolom nama="Tulis nama lain" bantuan="Satu orang per baris. Asalnya boleh ditulis setelah koma, misalnya: Nama Lengkap, PPMI Mesir">
        <textarea rows={3} maxLength={12000} value={nama} onChange={(e) => setNama(e.target.value)} className={ISIAN} />
      </Kolom>
      <PesanGalat>{galat}</PesanGalat>
      <button type="button" disabled={sibuk || pilih.length + tulis.length === 0} onClick={simpan} className={`${TOMBOL_UTAMA} self-start`}>
        {sibuk ? "Menyimpan" : `Tambahkan ${pilih.length + tulis.length || ""} orang`.replace("  ", " ")}
      </button>
    </div>
  );
}

export function Survei({ d, isi }: { d: Data; isi: { nilai: number; pesan: string | null }[] }) {
  if (!isi.length && !d.isi.survei) return null;
  const pesan = isi.filter((s) => s.pesan);
  const rata = isi.reduce((n, s) => n + s.nilai, 0) / (isi.length || 1);
  return (
    <section className="flex flex-col gap-2.5">
      <h3 className={JUDUL}>Survei kepuasan</h3>
      {!isi.length && <p className="text-redup">{d.umum ? "Belum ada yang mengisi. Bagikan halaman Kegiatan ke peserta." : "Centang “Tampilkan di halaman Kegiatan” supaya surveinya bisa dibuka peserta."}</p>}
      {isi.length > 0 && (
        <>
          <p>
            <strong className="text-2xl">{rata.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</strong> dari 5, menurut {isi.length} orang
          </p>
          <dl className="flex flex-col gap-1.5 text-base">
            {[5, 4, 3, 2, 1].map((n) => {
              const banyak = isi.filter((s) => s.nilai === n).length;
              return (
                <div key={n} className="flex items-center gap-3">
                  <dt className="w-5 flex-none font-semibold">{n}</dt>
                  <dd className="flex flex-1 items-center gap-2.5">
                    <span aria-hidden="true" style={{ width: `${(banyak / isi.length) * 80}%` }} className="block h-3 rounded-r-[4px] bg-aksen" />
                    {banyak} orang
                  </dd>
                </div>
              );
            })}
          </dl>
          {pesan.length > 0 && (
            <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto overscroll-contain">
              {pesan.map((s, n) => (
                <li key={n} className="rounded-tombol bg-lembut px-3.5 py-2.5 text-base">
                  <Teks>{s.pesan!}</Teks>
                  <span className="text-redup">Nilai {s.nilai}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/** Menerbitkan sertifikat bernomor untuk yang hadir, lalu mengunduhnya sebagai PDF. */
export function SertifikatKegiatan({ d, isi, hadir, onSelesai }: { d: Data; isi: Sertifikat[]; hadir: Hadir[]; onSelesai: () => void }) {
  const { kepala, direktur } = useLatar();
  const [sebagai, setSebagai] = useState("Peserta");
  const [unduh, setUnduh] = useState("");
  const [cabut, setCabut] = useState("");
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const jumlahHadir = hadir.filter((h) => h.status === "hadir").length;

  async function pdf(daftar: Sertifikat[], kunci: string) {
    setUnduh(kunci);
    try {
      await unduhSertifikat(
        daftar,
        { ...dataSitus, warna: dataSitus.warnaUtama, sorotan: dataSitus.warnaSorotan, latar: dataSitus.warnaLatar },
        (s) => (s.penerbit === "kepala" && s.bidang ? [kepala.find((k) => k.asal === s.bidang)?.nama ?? "", `Kepala Bidang ${namaBidang(s.bidang)}`] : [direktur, `Direktur ${dataSitus.nama.replace(/^Direktorat /, "")}`]),
        location.host,
      );
      setGalat("");
    } catch {
      setGalat("PDF-nya gagal dibuat. Coba lagi.");
    }
    setUnduh("");
  }

  return (
    <section className="flex flex-col gap-3">
      <div>
        <h3 className={JUDUL}>Sertifikat</h3>
        <p className="text-base text-redup">
          {isi.length ? `${isi.length} sertifikat sudah terbit. ` : ""}
          Diterbitkan untuk peserta yang ditandai hadir, sekali per orang. Siapa pun bisa memeriksa nomornya di halaman Sertifikat.
        </p>
      </div>
      <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto overscroll-contain empty:hidden">
        {isi.map((s) => (
          <li key={s.kode} className="flex flex-wrap items-center gap-x-3 rounded-tombol border border-garis bg-lembut pl-3.5 text-base">
            <span className="min-w-0 flex-[1_1_180px] py-2 leading-snug">
              <strong className="break-words">{s.nama}</strong>
              <span className="block text-redup">
                {s.sebagai}, nomor <span className="font-mono">{s.kode}</span>
              </span>
            </span>
            <span className="flex">
              <button type="button" disabled={!!unduh} aria-label={`Unduh sertifikat ${s.nama}`} onClick={() => pdf([s], s.kode)} className="min-h-11 px-3 font-semibold underline underline-offset-4">
                {unduh === s.kode ? "Membuat" : "Unduh"}
              </button>
              <button
                type="button"
                disabled={sibuk}
                aria-label={cabut === s.kode ? `Ya, cabut sertifikat ${s.nama}` : `Cabut sertifikat ${s.nama}`}
                onClick={async () => {
                  if (cabut !== s.kode) return setCabut(s.kode);
                  if (await kirim("cabut_sertifikat", { p_kode: s.kode })) onSelesai();
                }}
                className="min-h-11 px-3 font-semibold text-[#8a171b] underline underline-offset-4"
              >
                {cabut === s.kode ? "Ya, cabut" : "Cabut"}
              </button>
            </span>
          </li>
        ))}
      </ul>
      <PesanGalat>{galat}</PesanGalat>
      <div className="flex flex-wrap items-end gap-2.5">
        {jumlahHadir > isi.length && (
          <>
            <div className="min-w-0 flex-[1_1_180px] sm:max-w-60">
              <Kolom nama="Tertulis sebagai">
                <input minLength={2} maxLength={60} value={sebagai} onChange={(e) => setSebagai(e.target.value)} className={ISIAN} />
              </Kolom>
            </div>
            <button
              type="button"
              disabled={sibuk || sebagai.trim().length < 2}
              onClick={async () => {
                if (await kirim("terbitkan_sertifikat", { p_data: d.id, p_sebagai: sebagai })) onSelesai();
              }}
              className={TOMBOL_UTAMA}
            >
              {sibuk ? "Menerbitkan" : `Terbitkan ${jumlahHadir - isi.length} sertifikat`}
            </button>
          </>
        )}
        {isi.length > 0 && (
          <button type="button" disabled={!!unduh} onClick={() => pdf(isi, "semua")} className={TOMBOL_BIASA}>
            <Ikon nama="unduh" />
            {unduh === "semua" ? "Membuat PDF" : "Unduh semua"}
          </button>
        )}
      </div>
    </section>
  );
}
