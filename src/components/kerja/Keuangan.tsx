"use client";

import Link from "next/link";
import { lihatSemua, namaBidang, warnaBidang } from "@/lib/kerja";
import { teks, tulisUang, type Data } from "@/lib/modul";
import { gayaBidang } from "@/lib/tampilan";
import { tulisAntara } from "@/lib/tanggal";
import { useLatar } from "@/lib/useLatar";
import { Bagian, Batang, Kosong, TAUTAN } from "./Bagian";

/** Uang masuk, keluar, dan saldo setiap mata uang, lalu pemakaian anggarannya. Mata uang tidak pernah dijumlahkan satu sama lain. */
export function RingkasanUang({ data }: { data: Data[] }) {
  const { sesi } = useLatar();
  const catatan = data.filter((d) => d.jenis === "keuangan");
  const jumlahkan = (daftar: Data[], arah: string) => daftar.filter((d) => d.isi.arah === arah).reduce((n, d) => n + (d.jumlah ?? 0), 0);
  const perUang = Object.entries(Object.groupBy(catatan, (d) => teks(d.isi.mata_uang) || "IDR"));
  const anggaran = data.filter((d) => d.jenis === "anggaran" && d.status === "berlaku" && (d.bidang || lihatSemua(sesi)));

  return (
    <Bagian
      judul="Ringkasan uang"
      ket={lihatSemua(sesi) ? "Seluruh direktorat." : `Bidang ${namaBidang(sesi.asal)} dan catatan direktorat.`}
      aksi={
        <span className="flex gap-5">
          <Link href="/pengurus/keuangan" className={TAUTAN}>
            Transaksi
          </Link>
          <Link href="/pengurus/anggaran" className={TAUTAN}>
            Anggaran
          </Link>
        </span>
      }
    >
      {!perUang.length && !anggaran.length && <Kosong>Belum ada transaksi dan anggaran.</Kosong>}
      {perUang.map(([uang, isi]) => {
        const [masuk, keluar] = [jumlahkan(isi!, "masuk"), jumlahkan(isi!, "keluar")];
        return (
          <dl key={uang} className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ["Uang masuk", masuk],
                ["Uang keluar", keluar],
                ["Saldo", masuk - keluar],
              ] as const
            ).map(([nama, n]) => (
              <div key={nama} className="flex flex-col gap-1 rounded-kartu border border-garis bg-kertas p-4">
                <dt className="font-semibold">
                  {nama} <span className="text-redup">{uang}</span>
                </dt>
                <dd className={`judul text-[clamp(1.3125rem,2.2vw,1.75rem)] leading-tight break-words ${n < 0 ? "text-[#8a171b]" : ""}`}>{tulisUang(n, uang)}</dd>
              </div>
            ))}
          </dl>
        );
      })}
      {anggaran.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-bold">Pemakaian anggaran</h3>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-3">
            {anggaran.map((a) => {
              const uang = teks(a.isi.mata_uang) || "IDR";
              const pakai = jumlahkan(
                catatan.filter((d) => (!a.bidang || d.bidang === a.bidang) && (teks(d.isi.mata_uang) || "IDR") === uang && d.tanggal! >= a.tanggal! && d.tanggal! <= a.selesai!),
                "keluar",
              );
              const batas = a.jumlah ?? 0;
              const persen = batas ? Math.round((pakai / batas) * 100) : pakai ? 100 : 0;
              return (
                <li key={a.id} style={gayaBidang(warnaBidang(a.bidang))} className="flex flex-col gap-2 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas p-4 text-base leading-snug">
                  <span>
                    <strong className="block text-lg break-words">{a.judul}</strong>
                    <span className="block text-aksen-tua">{namaBidang(a.bidang)}</span>
                    <span className="block text-redup">{tulisAntara(a.tanggal!, a.selesai!)}</span>
                  </span>
                  <Batang persen={Math.min(100, persen)} nama={`Pemakaian ${a.judul}`} />
                  <span>
                    Terpakai <strong>{tulisUang(pakai, uang)}</strong> dari {tulisUang(batas, uang)}, {persen}%
                  </span>
                  <span className={pakai > batas ? "font-bold text-[#8a171b]" : "text-redup"}>{pakai > batas ? `Lewat ${tulisUang(pakai - batas, uang)}` : `Sisa ${tulisUang(batas - pakai, uang)}`}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </Bagian>
  );
}
