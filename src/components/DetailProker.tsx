"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { adalahDirektur } from "@/lib/asal";
import { sudahLewat, tautanGoogle } from "@/lib/simpan";
import { gayaBidang } from "@/lib/tampilan";
import { hariIniKairo, tulisJadwal, tulisJamKairo, tulisTanggal } from "@/lib/tanggal";
import type { Proker } from "@/lib/tipe";
import { Dialog } from "./Dialog";
import { Ikon } from "./Ikon";
import { JamSetempat } from "./JamSetempat";
import { LabelStatus } from "./LabelStatus";

const UTAMA = "flex min-h-12 items-center rounded-tombol bg-aksen px-5 font-semibold text-kertas hover:bg-aksen-tua";
const TOMBOL =
  "flex min-h-12 items-center gap-2.5 rounded-tombol border-[1.5px] border-aksen px-4 text-base leading-tight font-semibold hover:bg-aksen-muda";

function Tempat({ isi }: { isi?: string }) {
  if (!isi) return "Menyusul";
  if (!/^https?:\/\//.test(isi)) return isi;
  return (
    <a href={isi} target="_blank" rel="noopener noreferrer" className="text-aksen-tua underline underline-offset-4">
      {isi.includes("zoom") ? "Buka link Zoom" : "Buka tautan acara"}
    </a>
  );
}

export function DetailProker({
  proker: p,
  tanggal = p.tanggalMulai,
  tautanBidang = true,
  kelola,
  onTutup,
}: {
  proker: Proker;
  /** Tanggal acara yang diklik, untuk menandai pertemuannya. */
  tanggal?: string;
  tautanBidang?: boolean;
  /** Tombol pengurus di bagian bawah. */
  kelola?: ReactNode;
  onTutup: () => void;
}) {
  const rincian = [
    ["Tanggal", tulisJadwal(p)],
    [
      "Jam",
      p.jam && tanggal ? (
        <Fragment key="jam">
          {tulisJamKairo(p.jam, tanggal)}
          <JamSetempat jam={p.jam} tanggal={tanggal} className="text-aksen-tua" />
        </Fragment>
      ) : tanggal ? "Tanpa jam tertentu" : "Menyusul",
    ],
    ["Tempat", <Tempat key="tempat" isi={p.tempat} />],
    ...(p.dariForm ? [] : [["PIC", p.pic.map((o) => o.nama).join(", ") || "Menyusul"] as const]),
  ] as const;

  const hariIni = hariIniKairo();
  const bisaDisimpan = p.tanggalMulai && !sudahLewat(p, hariIni);
  const keBidang = tautanBidang && !adalahDirektur(p.bidang);
  const dokumentasi = p.dokumentasi.find((d) => d.tanggal === tanggal) ?? p.dokumentasi[0];

  return (
    <Dialog atas={p.bidang.nama} judul={p.nama} gaya={gayaBidang(p.bidang)} onTutup={onTutup}>
      <div className="flex flex-wrap gap-2">
        {p.jenis && (
          <span className="rounded-tombol bg-aksen-muda px-3 py-0.5 text-[15px] font-semibold text-aksen-tua">{p.jenis.nama}</span>
        )}
        <LabelStatus status={p.status} />
        {p.contoh && (
          <span className="rounded-tombol border border-dashed border-putus px-3 py-0.5 text-[15px] font-semibold text-redup">
            {p.contoh === "proker" ? "Contoh proker" : "Tanggal contoh"}
          </span>
        )}
      </div>
      {p.deskripsi && <p className="text-pretty whitespace-pre-line">{p.deskripsi}</p>}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 sm:gap-x-5">
        {rincian.map(([nama, isi]) => (
          <div key={nama} className="contents">
            <dt className="text-samar">{nama}</dt>
            <dd className="font-semibold">{isi}</dd>
          </div>
        ))}
      </dl>
      {p.sesi && (
        <div className="flex flex-col gap-1.5">
          <h3 className="font-bold">Pertemuan</h3>
          <ol className="flex flex-col gap-1.5">
            {p.sesi.map((s, i) => (
              <li
                key={s.tanggal + i}
                aria-current={s.tanggal === tanggal ? "date" : undefined}
                className={`flex items-center gap-3 rounded-lg py-1 pr-1 pl-3 ${s.tanggal === tanggal ? "bg-aksen-muda" : "bg-kapas"}`}
              >
                <span className="flex min-h-11 flex-1 flex-wrap items-center justify-between gap-x-4">
                  <span className="font-semibold">{s.judul ?? `Pertemuan ${i + 1}`}</span>
                  <span>{tulisTanggal(s.tanggal, true)}</span>
                </span>
                {bisaDisimpan && s.tanggal >= hariIni && (
                  <a
                    href={tautanGoogle(p, s.tanggal, s.judul ?? `Pertemuan ${i + 1}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Simpan ${s.judul ?? `Pertemuan ${i + 1}`} ke Google Calendar`}
                    className="grid size-11 flex-none place-items-center rounded-tombol text-aksen-tua hover:bg-kertas"
                  >
                    <Ikon nama="simpan" ukuran={22} />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
      {bisaDisimpan && (
        <div className="flex flex-col gap-2">
          <h3 className="font-bold">Simpan ke kalendermu</h3>
          <div className="flex flex-wrap gap-2.5">
            {!p.sesi && (
              <a href={tautanGoogle(p)} target="_blank" rel="noopener noreferrer" className={TOMBOL}>
                <Ikon nama="simpan" />
                Google Calendar
              </a>
            )}
            <a href={`/jadwal/${p.id}.ics`} className={TOMBOL}>
              <Ikon nama="simpan" />
              {p.sesi ? "iPhone atau lainnya, semua pertemuan" : "iPhone atau lainnya"}
            </a>
          </div>
          {(p.sesi || p.contoh) && (
            <p className="text-base text-redup">
              {p.sesi && "Untuk Google Calendar, pilih ikon kalender di tiap pertemuan. "}
              {p.contoh && "Tanggalnya masih contoh, jadi cek lagi nanti."}
            </p>
          )}
        </div>
      )}
      {(keBidang || dokumentasi) && (
        <div className="flex flex-wrap gap-2.5">
          {dokumentasi && (
            <Link href={`/dokumentasi#${dokumentasi.jangkar}`} className={UTAMA}>
              Lihat dokumentasi
            </Link>
          )}
          {keBidang && (
            <Link href={`/bidang/${p.bidang.slug}`} className={dokumentasi ? TOMBOL : UTAMA}>
              Buka halaman bidang
            </Link>
          )}
        </div>
      )}
      {kelola}
    </Dialog>
  );
}
