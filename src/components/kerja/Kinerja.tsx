"use client";

import Link from "next/link";
import { useState } from "react";
import { adalahBidang, semuaAsal } from "@/lib/asal";
import { unduhTabel } from "@/lib/berkas";
import { lihatSemua, namaBidang, warnaBidang } from "@/lib/kerja";
import { MODUL, teks, type Data } from "@/lib/modul";
import { gayaBidang } from "@/lib/tampilan";
import { BULAN, bulanDari, geserBulan, namaBulan } from "@/lib/tanggal";
import { useAmbil } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { TOMBOL_BIASA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Panggung } from "../Panggung";
import { Angka, Bagian, Cari, Kosong, Memuat, Saring, TAUTAN } from "./Bagian";

type Apa = "selesai" | "tepat" | "telat" | "laporan" | "kegiatan" | "peserta" | "kehadiran" | "survei";
/** Yang dihitung database. Kehadiran dan kepuasan dihitung dari dua di antaranya. */
type Hitungan = Exclude<Apa, "kehadiran"> | "hadir" | "penilai";
type Kinerja = {
  bulanan: { bidang: string; bulan: string; apa: Hitungan; n: number }[];
  /** Kendala yang belum selesai di setiap bidang. */
  terbuka: Record<string, number>;
  orang: { id: string; nama: string; bidang: string; jabatan: string; aktif: number; telat: number; selesai: number; rapat: number; hadir: number }[];
};

const UKURAN: Record<Apa, { nama: string; ket: string; puncak?: number; akhiran?: string }> = {
  selesai: { nama: "Tugas selesai", ket: "Tugas yang disetujui selesai pada bulan itu." },
  tepat: { nama: "Tugas selesai tepat waktu", ket: "Selesai sebelum atau pada tenggatnya. Tugas tanpa tenggat dihitung tepat waktu." },
  telat: { nama: "Tugas lewat tenggat", ket: "Tenggatnya jatuh pada bulan itu dan terlewat, termasuk yang akhirnya selesai." },
  laporan: { nama: "Laporan diajukan", ket: "Laporan yang diajukan Kepala atau Sekretaris Bidang pada bulan itu." },
  kegiatan: { nama: "Kegiatan terlaksana", ket: "Kegiatan dan pelatihan yang berstatus selesai, menurut tanggal mulainya." },
  peserta: { nama: "Peserta kegiatan", ket: "Orang yang terdaftar di kegiatan yang sudah selesai." },
  kehadiran: { nama: "Kehadiran peserta", ket: "Bagian peserta yang benar-benar hadir di kegiatan yang sudah selesai.", puncak: 100, akhiran: "%" },
  survei: { nama: "Kepuasan peserta", ket: "Rata-rata nilai survei kegiatan, dari 1 sampai 5.", puncak: 5 },
};
const ringkas = (bulan: string) => BULAN[Number(bulan.slice(5)) - 1].slice(0, 3);

/** Kinerja setiap bidang, beban kerja, dan kehadiran rapat anggotanya. */
export function HalamanKinerja() {
  const { sesi, hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<Kinerja>("kinerja");
  const boleh = MODUL.evaluasi.boleh(sesi);
  const evaluasi = useAmbil<{ data: Data[] }>("daftar_data", { p_jenis: boleh ? ["evaluasi"] : [] });
  const [apa, setApa] = useState<Apa>("selesai");
  const bulan = Array.from({ length: 6 }, (_, i) => geserBulan(bulanDari(hariIni), i - 5));
  const bidang = semuaAsal.filter((b) => adalahBidang(b) && (lihatSemua(sesi) || b.slug === sesi.asal));
  const hitung = (b: string, a: Hitungan, bl?: string) => data?.bulanan.filter((x) => x.bidang === b && x.apa === a && (!bl || x.bulan === bl)).reduce((n, x) => n + x.n, 0) ?? 0;
  // Kosong berarti belum ada yang bisa dihitung, bukan nol.
  const bagi = (atas: number, bawah: number) => (bawah ? atas / bawah : null);
  const nilai = (b: string, a: Apa, bl?: string) =>
    a === "kehadiran" ? bagi(hitung(b, "hadir", bl) * 100, hitung(b, "peserta", bl)) : a === "survei" ? bagi(hitung(b, "survei", bl), hitung(b, "penilai", bl)) : hitung(b, a, bl);
  const tulis = (n: number | null, a: Apa) => (n === null ? "–" : `${n.toLocaleString("id-ID", { maximumFractionDigits: a === "survei" ? 1 : 0 })}${UKURAN[a].akhiran ?? ""}`);
  const puncak = UKURAN[apa].puncak ?? Math.max(1, ...bidang.flatMap((b) => bulan.map((x) => nilai(b.slug, apa, x) ?? 0)));

  return (
    <>
      <Panggung judul="Kinerja dan analitik" ikon="bintang" ringkas>
        Dihitung otomatis dari tugas, laporan, kegiatan, survei, dan presensi, {namaBulan(bulan[0])} sampai {namaBulan(bulan[5])}.
      </Panggung>
      <Bagian
        judul="Ringkasan enam bulan"
        aksi={
          boleh && (
            <Link href="/pengurus/evaluasi" className={TAUTAN}>
              Evaluasi bulanan
            </Link>
          )
        }
      >
        {!data && <Memuat galat={galat} onCoba={muat} />}
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-3 empty:hidden">
          {data &&
            bidang.map((b) => {
              const selesai = hitung(b.slug, "selesai");
              const penilaian = evaluasi.data?.data.find((d) => d.bidang === b.slug);
              const baris: [string, string | number][] = [
                ["Tepat waktu", selesai ? `${Math.round((hitung(b.slug, "tepat") / selesai) * 100)}%` : "Belum ada"],
                ["Lewat tenggat", hitung(b.slug, "telat")],
                ["Laporan diajukan", hitung(b.slug, "laporan")],
                ["Kendala belum selesai", data.terbuka[b.slug] ?? 0],
                ["Kegiatan terlaksana", hitung(b.slug, "kegiatan")],
                ...(hitung(b.slug, "peserta") ? ([["Kehadiran peserta", tulis(nilai(b.slug, "kehadiran"), "kehadiran")]] as [string, string][]) : []),
                ...(hitung(b.slug, "penilai") ? ([["Kepuasan peserta", `${tulis(nilai(b.slug, "survei"), "survei")} dari 5`]] as [string, string][]) : []),
                ...(penilaian ? ([[penilaian.judul, `${teks(penilaian.isi.nilai)} dari 5`]] as [string, string][]) : []),
              ];
              return (
                <li key={b.slug} style={gayaBidang(b)} className="flex flex-col gap-3 rounded-kartu border border-garis border-t-[6px] border-t-aksen bg-kertas p-4">
                  <h3 className="text-lg leading-snug font-bold text-aksen-tua">{b.nama}</h3>
                  <p className="flex items-baseline gap-2.5">
                    <strong className="judul text-[2.5rem] leading-none">
                      <Angka nilai={selesai} />
                    </strong>
                    tugas selesai
                  </p>
                  <dl className="flex flex-col text-base">
                    {baris.map(([nama, isi]) => (
                      <div key={nama} className="flex justify-between gap-4 border-t border-garis-muda py-1.5">
                        <dt>{nama}</dt>
                        <dd className="text-right font-bold">{isi}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              );
            })}
        </ul>
      </Bagian>
      {data && (
        <Bagian
          judul={`${UKURAN[apa].nama} per bulan`}
          ket={`${UKURAN[apa].ket}${bidang.length > 1 ? " Skala ketiga grafik sama, jadi bisa dibandingkan." : ""}`}
          aksi={
            <div className="flex w-full sm:w-72">
              <Saring nama="Tampilkan" nilai={apa} pilihan={(Object.keys(UKURAN) as Apa[]).map((a) => ({ id: a, nama: UKURAN[a].nama }))} onUbah={(a) => a && setApa(a)} />
            </div>
          }
        >
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-3">
            {bidang.map((b) => (
              <li key={b.slug} style={gayaBidang(b)} className="flex flex-col gap-4 rounded-kartu border border-garis bg-kertas p-4">
                <h3 className="leading-snug font-bold">{b.nama}</h3>
                <ol className="mt-auto grid grid-cols-6 gap-1.5">
                  {bulan.map((x) => {
                    const n = nilai(b.slug, apa, x);
                    return (
                      <li key={x} title={`${namaBulan(x)}: ${n === null ? "belum ada data" : tulis(n, apa)}`} className="group flex flex-col items-center text-[0.9375rem] leading-tight">
                        <span className="flex h-36 w-full flex-col items-center justify-end border-b border-putus">
                          <strong aria-hidden="true" className={n ? "" : "text-redup"}>
                            {tulis(n, apa)}
                          </strong>
                          <span aria-hidden="true" style={{ height: `${((n ?? 0) / puncak) * 82}%` }} className="block w-full max-w-6 rounded-t-[4px] bg-aksen transition-[height] duration-500 group-hover:bg-aksen-tua" />
                        </span>
                        <span className="pt-1.5">
                          <span className="sr-only">
                            {namaBulan(x)}: {n === null ? "belum ada data" : tulis(n, apa)}
                          </span>
                          <span aria-hidden="true">{ringkas(x)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ul>
          <details className="group/tabel">
            <summary className={`${TAUTAN} w-fit cursor-pointer`}>Lihat sebagai tabel</summary>
            <div className="mt-3 overflow-x-auto rounded-kartu border border-garis bg-kertas">
              <table className="w-full min-w-[560px] text-left text-base">
                <thead>
                  <tr className="border-b border-garis">
                    <th className="p-3">Bidang</th>
                    {bulan.map((x) => (
                      <th key={x} className="p-3 text-right">
                        {ringkas(x)} {x.slice(0, 4)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bidang.map((b) => (
                    <tr key={b.slug} className="border-b border-garis-muda last:border-0">
                      <th className="p-3 font-semibold">{b.nama}</th>
                      {bulan.map((x) => (
                        <td key={x} className="p-3 text-right tabular-nums">
                          {tulis(nilai(b.slug, apa, x), apa)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Bagian>
      )}
      {data && sesi.peran !== "bph" && <BebanKerja orang={data.orang} />}
    </>
  );
}

function BebanKerja({ orang }: { orang: Kinerja["orang"] }) {
  const { sesi } = useLatar();
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [urut, setUrut] = useState<"aktif" | "telat" | "hadir" | "nama">("aktif");
  const persen = (o: Kinerja["orang"][number]) => (o.rapat ? Math.round((o.hadir / o.rapat) * 100) : null);
  const tampil = orang
    .filter((o) => (!bidang || o.bidang === bidang) && o.nama.toLowerCase().includes(cari.trim().toLowerCase()))
    .toSorted((a, b) => (urut === "nama" ? 0 : urut === "hadir" ? (persen(a) ?? 101) - (persen(b) ?? 101) : b[urut] - a[urut]) || a.nama.localeCompare(b.nama, "id"));
  const puncak = Math.max(1, ...orang.map((o) => o.aktif));

  return (
    <Bagian judul="Beban kerja dan kehadiran rapat" ket="Tugas yang sedang dipegang setiap anggota, supaya pembagiannya rata. Yang dihitung hanya tugas yang penanggung jawabnya dipilih dari daftar anggota.">
      {!orang.length && (
        <Kosong>
          Belum ada anggota aktif. Daftarkan dulu di halaman{" "}
          <Link href="/pengurus/anggota" className="font-semibold underline underline-offset-4">
            Anggota
          </Link>
          .
        </Kosong>
      )}
      {orang.length > 0 && (
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama="Cari anggota" nilai={cari} onUbah={setCari} />
          {lihatSemua(sesi) && <Saring nama="Bidang" nilai={bidang} semua="Semua" pilihan={semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          <Saring
            nama="Urutkan"
            nilai={urut}
            pilihan={[
              { id: "aktif", nama: "Tugas terbanyak" },
              { id: "telat", nama: "Paling banyak telat" },
              { id: "hadir", nama: "Kehadiran terendah" },
              { id: "nama", nama: "Nama" },
            ]}
            onUbah={(u) => u && setUrut(u)}
          />
        </div>
      )}
      {orang.length > 0 && !tampil.length && <Kosong>Tidak ada anggota yang cocok.</Kosong>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3 empty:hidden">
        {tampil.map((o) => (
          <li key={o.id} style={gayaBidang(warnaBidang(o.bidang))} className="flex flex-col gap-2 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3 text-base leading-snug">
            <span>
              <strong className="block break-words">{o.nama}</strong>
              <span className="block text-redup">
                {o.jabatan}, {namaBidang(o.bidang)}
              </span>
            </span>
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true" style={{ width: `${(o.aktif / puncak) * 45}%` }} className="block h-3.5 min-w-0.5 rounded-r-[4px] bg-aksen" />
              <span>
                <strong>{o.aktif}</strong> tugas aktif
              </span>
            </span>
            <span>
              {o.telat > 0 && <strong className="text-[#8a171b]">{o.telat} lewat tenggat. </strong>}
              {o.selesai} selesai. {o.rapat ? `Hadir di ${o.hadir} dari ${o.rapat} rapat (${persen(o)}%).` : "Belum ada presensi rapat."}
            </span>
          </li>
        ))}
      </ul>
      {tampil.length > 0 && (
        <button
          type="button"
          onClick={() =>
            unduhTabel("Beban kerja dan kehadiran", [["Nama", "Bidang", "Jabatan", "Tugas aktif", "Lewat tenggat", "Selesai", "Rapat tercatat", "Hadir"], ...tampil.map((o) => [o.nama, namaBidang(o.bidang), o.jabatan, o.aktif, o.telat, o.selesai, o.rapat, o.hadir])])
          }
          className={`${TOMBOL_BIASA} self-start`}
        >
          <Ikon nama="unduh" />
          Unduh tabel
        </button>
      )}
    </Bagian>
  );
}
