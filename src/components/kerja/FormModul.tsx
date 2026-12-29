"use client";

import { useId, useState } from "react";
import { adalahBidang, semuaAsal } from "@/lib/asal";
import { namaBidang, warnaBidang } from "@/lib/kerja";
import { daftarBaris, kolomData, teks, type Data, type Isian, type Modul } from "@/lib/modul";
import { gayaBidang } from "@/lib/tampilan";
import { awalBulan, bulanDari, geserBulan, namaBulan } from "@/lib/tanggal";
import { useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Centang } from "./Pengumuman";

export type Orang = { id: string; nama: string; bidang: string; jabatan: string };
type Baris = Record<string, string>;
type Nilai = string | boolean | string[] | Baris[];

const semuaBidang = semuaAsal.filter(adalahBidang);

function isiAwal(i: Isian, lama: Data | undefined, hariIni: string): Nilai {
  if (i.macam === "terlibat") return lama?.terlibat ?? [];
  if (i.macam === "baris") return daftarBaris(lama?.isi[i.kolom]);
  if (i.macam === "centang") return lama?.isi[i.kolom] === true;
  if (!lama) return i.macam === "bulan" ? awalBulan(bulanDari(hariIni)) : i.awal === "hari-ini" ? hariIni : (i.awal ?? "");
  return teks(kolomData(i.kolom) ? lama[i.kolom as "tanggal"] : lama.isi[i.kolom]);
}

/** Formulir untuk jenis data apa pun. Isiannya mengikuti lib/modul.ts. */
export function FormModul({ m, lama, data, orang, onSelesai, onTutup }: { m: Modul; lama?: Data; data: Data[]; orang: Orang[]; onSelesai: (d: Data) => void; onTutup: () => void }) {
  const { sesi, hariIni } = useLatar();
  const direktur = sesi.peran === "direktur";
  const pilihBidang = direktur && !m.hanya;
  const banyak = !!m.banyakBidang && !lama;
  const [judul, setJudul] = useState(lama?.judul ?? "");
  const [bidang, setBidang] = useState<string>(lama ? (lama.bidang ?? "") : (m.hanya ?? (direktur ? "" : sesi.asal)));
  const [kepada, setKepada] = useState<string[]>([]);
  const [status, setStatus] = useState(lama?.status ?? Object.keys(m.status)[0]);
  const [umum, setUmum] = useState(lama?.umum ?? false);
  const [isi, setIsi] = useState<Record<string, Nilai>>(() => Object.fromEntries(m.isian.map((i) => [i.kolom, isiAwal(i, lama, hariIni)])));
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const bebas = typeof m.judul !== "function";

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (banyak && !kepada.length) return setGalat("Pilih dulu bidang yang dituju.");
    const wajib = m.isian.find((i) => i.macam === "terlibat" && i.wajib && !(isi[i.kolom] as string[]).filter((b) => b !== bidang).length);
    if (wajib) return setGalat("Pilih minimal satu bidang yang ikut.");
    const dalam: Record<string, unknown> = {};
    const luar: Record<string, unknown> = {};
    for (const i of m.isian) {
      const v = isi[i.kolom];
      const rapi = i.macam === "baris" ? (v as Baris[]).filter((b) => Object.values(b).some((x) => x.trim())) : i.macam === "angka" && v !== "" ? Number(v) : v === "" ? null : v;
      (kolomData(i.kolom) ? luar : dalam)[i.kolom] = rapi;
    }
    const orangnya = orang.find((o) => o.id === luar.orang)?.nama ?? lama?.nama_orang ?? "";
    const p_isi = {
      ...luar,
      judul: typeof m.judul === "function" ? m.judul({ isi: dalam, tanggal: (luar.tanggal as string) ?? null }, orangnya) : judul,
      ...(m.statusBebas && { status }),
      umum: m.umum ? umum : false,
      isi: dalam,
    };
    let hasil: { data: Data } | null = null;
    for (const tujuan of banyak ? kepada : [bidang]) {
      hasil = await kirim<{ data: Data }>("simpan_data", { p_jenis: m.id, p_id: lama?.id ?? null, p_isi: { ...p_isi, bidang: tujuan || null } });
      if (!hasil) return;
      // Yang sudah terkirim tidak dikirim dua kali kalau bidang berikutnya gagal.
      if (banyak) setKepada((k) => k.filter((b) => b !== tujuan));
    }
    onSelesai(hasil!.data);
  }

  return (
    <Dialog
      atas={lama ? `Ubah ${m.satu}` : bidang && !pilihBidang ? `Bidang ${namaBidang(bidang)}` : m.nama}
      judul={lama ? lama.judul : m.tombol}
      gaya={gayaBidang(warnaBidang(bidang || null))}
      lebar="max-w-[680px]"
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form onSubmit={simpan} className="flex flex-col gap-5">
        {banyak && (
          <Beberapa nama="Untuk bidang" bidang={semuaBidang.map((b) => b.slug)} nilai={kepada} onUbah={setKepada} />
        )}
        {!banyak && pilihBidang && (
          <Kolom nama="Bidang">
            <select required={!m.tanpaBidang} value={bidang} onChange={(e) => setBidang(e.target.value)} className={ISIAN}>
              <option value="" disabled={!m.tanpaBidang}>
                {m.tanpaBidang ? "Seluruh direktorat" : "Pilih bidang"}
              </option>
              {semuaBidang.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.nama}
                </option>
              ))}
            </select>
          </Kolom>
        )}
        {bebas && (
          <Kolom nama={(m.judul as { nama: string }).nama}>
            <input required minLength={2} maxLength={200} value={judul} onChange={(e) => setJudul(e.target.value)} className={ISIAN} />
          </Kolom>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          {m.isian.map((i) => (
            <div key={i.kolom} className={["paragraf", "baris", "terlibat", "centang", "tautan"].includes(i.macam) || i.bagian ? "flex flex-col gap-5 sm:col-span-2" : "flex flex-col"}>
              {i.bagian && <h3 className="border-t border-garis pt-5 text-[1.1875rem] font-bold">{i.bagian}</h3>}
              <SatuIsian
                i={i}
                nilai={isi[i.kolom]}
                onUbah={(v) => setIsi((lalu) => ({ ...lalu, [i.kolom]: v }))}
                orang={m.id === "regenerasi" && bidang ? orang.filter((o) => o.bidang === bidang) : orang}
                bidang={bidang}
                saran={i.saran && data.filter((d) => d.jenis === i.saran).map((d) => d.judul)}
                namaOrang={lama?.nama_orang ?? undefined}
              />
            </div>
          ))}
        </div>
        {m.statusBebas && (
          <Kolom nama="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={ISIAN}>
              {Object.entries(m.status).map(([id, s]) => (
                <option key={id} value={id}>
                  {s.nama}
                </option>
              ))}
            </select>
          </Kolom>
        )}
        {m.umum && (
          <BesertaBantuan bantuan={m.umum.bantuan}>
            <Centang nyala={umum} onUbah={setUmum}>
              {m.umum.nama}
            </Centang>
          </BesertaBantuan>
        )}
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : lama?.jenis === "pengajuan" ? "Simpan dan ajukan lagi" : lama ? "Simpan perubahan" : m.tombol}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}

const BesertaBantuan = ({ bantuan, children }: { bantuan?: string; children: React.ReactNode }) => (
  <div className="flex flex-col">
    {children}
    {bantuan && <span className="pl-9 text-[0.9375rem] leading-snug text-redup">{bantuan}</span>}
  </div>
);

function Beberapa({ nama, bidang, nilai, onUbah, bantuan }: { nama: string; bidang: string[]; nilai: string[]; onUbah: (b: string[]) => void; bantuan?: string }) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="font-semibold">{nama}</legend>
      {bidang.map((b) => (
        <Centang key={b} nyala={nilai.includes(b)} onUbah={(ya) => onUbah(ya ? [...nilai, b] : nilai.filter((x) => x !== b))}>
          {namaBidang(b)}
        </Centang>
      ))}
      {bantuan && <span className="text-[0.9375rem] leading-snug text-redup">{bantuan}</span>}
    </fieldset>
  );
}

function SatuIsian({
  i,
  nilai,
  onUbah,
  orang = [],
  bidang = "",
  saran,
  namaOrang,
}: {
  i: Isian;
  nilai: Nilai;
  onUbah: (v: Nilai) => void;
  orang?: Orang[];
  bidang?: string;
  saran?: string[];
  namaOrang?: string;
}) {
  const { hariIni } = useLatar();
  const id = useId();
  if (i.macam === "centang") {
    return (
      <BesertaBantuan bantuan={i.bantuan}>
        <Centang nyala={nilai === true} onUbah={onUbah}>
          {i.nama}
        </Centang>
      </BesertaBantuan>
    );
  }
  if (i.macam === "terlibat") return <Beberapa nama={i.nama} bantuan={i.bantuan} bidang={semuaBidang.map((b) => b.slug).filter((b) => b !== bidang)} nilai={nilai as string[]} onUbah={onUbah} />;
  if (i.macam === "baris") return <IsianBaris i={i} nilai={nilai as Baris[]} onUbah={onUbah} />;

  const v = nilai as string;
  const umum = { required: i.wajib, value: v, className: ISIAN, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => onUbah(e.target.value) };
  let kolom;
  if (i.macam === "paragraf") kolom = <textarea rows={4} maxLength={8000} {...umum} />;
  else if (i.macam === "pilihan" || i.macam === "bulan") {
    const bulan = bulanDari(hariIni);
    const pilihan =
      i.macam === "pilihan"
        ? Object.entries(i.pilihan!)
        : [...new Set([v, ...Array.from({ length: 12 }, (_, n) => awalBulan(geserBulan(bulan, -n)))])].filter(Boolean).map((b) => [b, namaBulan(bulanDari(b))]);
    kolom = (
      <select {...umum}>
        {!i.awal && i.macam === "pilihan" && (
          <option value="" disabled={i.wajib}>
            {i.wajib ? "Pilih" : "Tidak diisi"}
          </option>
        )}
        {pilihan.map(([k, nama]) => (
          <option key={k} value={k}>
            {nama}
          </option>
        ))}
      </select>
    );
  } else if (i.macam === "orang") {
    kolom = (
      <select {...umum}>
        <option value="" disabled>
          Pilih anggota
        </option>
        {v && namaOrang && !orang.some((o) => o.id === v) && <option value={v}>{namaOrang}</option>}
        {semuaBidang
          .filter((b) => orang.some((o) => o.bidang === b.slug))
          .map((b) => (
            <optgroup key={b.slug} label={b.nama}>
              {orang
                .filter((o) => o.bidang === b.slug)
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nama}
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
    );
  } else {
    const jenis = { teks: "text", tanggal: "date", jam: "time", angka: "number", tautan: "url" }[i.macam];
    kolom = (
      <>
        <input
          {...umum}
          type={jenis}
          maxLength={i.macam === "tautan" ? 500 : 200}
          list={saran?.length ? id : undefined}
          {...(i.macam === "tautan" && { placeholder: "https://" })}
          {...(i.macam === "angka" && { min: 0, max: i.kolom === "jumlah" ? 99_999_999_999 : 99_999, step: i.kolom === "jumlah" ? "any" : 1, inputMode: "decimal" as const })}
        />
        {!!saran?.length && (
          <datalist id={id}>
            {[...new Set(saran)].map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
      </>
    );
  }
  return (
    <Kolom nama={i.nama} bantuan={i.macam === "orang" && !orang.length ? "Belum ada anggota. Daftarkan dulu di halaman Anggota." : i.bantuan}>
      {kolom}
    </Kolom>
  );
}

/** Beberapa baris dengan isian yang sama, misalnya daftar keputusan rapat. */
function IsianBaris({ i, nilai, onUbah }: { i: Isian; nilai: Baris[]; onUbah: (v: Baris[]) => void }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-2 font-semibold">{i.nama}</legend>
      {nilai.map((b, n) => (
        <div key={n} className="grid gap-3 rounded-kartu border border-garis bg-lembut p-3.5 sm:grid-cols-2">
          {i.baris!.map((k, urut) => (
            <div key={k.kolom} className={urut === 0 && i.baris!.length % 2 ? "sm:col-span-2" : ""}>
              <SatuIsian i={k} nilai={b[k.kolom] ?? ""} onUbah={(v) => onUbah(nilai.map((x, y) => (y === n ? { ...x, [k.kolom]: v as string } : x)))} />
            </div>
          ))}
          <button type="button" aria-label={`Hapus baris ${n + 1}`} onClick={() => onUbah(nilai.filter((_, y) => y !== n))} className="min-h-11 justify-self-start font-semibold text-[#8a171b] underline underline-offset-4 sm:col-span-2">
            Hapus baris ini
          </button>
        </div>
      ))}
      {nilai.length < 40 && (
        <button type="button" onClick={() => onUbah([...nilai, {}])} className={`${TOMBOL_BIASA} self-start`}>
          {i.tambah}
        </button>
      )}
    </fieldset>
  );
}
