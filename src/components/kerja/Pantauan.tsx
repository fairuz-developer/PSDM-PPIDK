"use client";

import Link from "next/link";
import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import {
  cocok,
  gabungPantauan,
  lihatSemua,
  pengelola,
  pilihan,
  rataProgres,
  STATUS_PANTAUAN,
  type BarisKabar,
  type BarisPantauan,
  type ProkerPantau,
  type StatusPantauan,
} from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { tulisAntara } from "@/lib/tanggal";
import { useAmbil, useBuka, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Panggung } from "../Panggung";
import { Angka, Bagian, Batang, Cari, Kosong, Label, Memuat, Saring, TAUTAN, Teks, TombolHapus } from "./Bagian";
import { DaftarKabar } from "./DaftarKabar";
import { Rincian } from "./Tugas";

type Data = { pantauan: BarisPantauan[]; tugas: Record<string, { semua: number; selesai: number }>; riwayat: BarisKabar[] };

const tulisJadwal = (p: ProkerPantau) => (p.mulai ? tulisAntara(p.mulai, p.selesai ?? p.mulai) : "Jadwal menyusul");
const LabelPantauan = ({ status }: { status: StatusPantauan }) => (
  <Label nada={status === "berjalan" ? "kuat" : status === "tertunda" || status === "batal" ? "bahaya" : status === "selesai" ? "tenang" : "biasa"}>{STATUS_PANTAUAN[status]}</Label>
);

export function HalamanProker() {
  const { sesi, proker } = useLatar();
  const { data, galat, muat } = useAmbil<Data>("daftar_pantauan");
  const { id, buka, tutup } = useBuka();
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [status, setStatus] = useState<StatusPantauan | "">("");
  const [form, setForm] = useState<{ lama?: ProkerPantau } | null>(null);

  const semua = data ? gabungPantauan(proker, data.pantauan).filter((p) => lihatSemua(sesi) || p.bidang === sesi.asal) : [];
  const tampil = semua.filter((p) => (!bidang || p.bidang === bidang) && (!status || p.status === status) && cocok(cari, p.nama, p.pic, p.target, p.kendala));
  const dibuka = id ? semua.find((p) => p.proker === id) : undefined;

  return (
    <>
      <Panggung judul="Program kerja" ikon="panji" ringkas>
        Target, realisasi, dan progres setiap proker. Jadwalnya diatur di <Link href="/kalender" className="font-semibold underline underline-offset-4">kalender</Link>.
      </Panggung>
      <Bagian
        judul="Pemantauan proker"
        ket={data && `${tampil.length} dari ${semua.length} proker`}
        aksi={
          (sesi.peran === "direktur" || pengelola(sesi, sesi.asal)) && (
            <button type="button" onClick={() => setForm({})} className={TOMBOL_UTAMA}>
              Tambah proker
            </button>
          )
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama="Cari proker" nilai={cari} onUbah={setCari} />
          {lihatSemua(sesi) && <Saring nama="Bidang" nilai={bidang} semua="Semua bidang" pilihan={semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          <Saring nama="Status" nilai={status} semua="Semua status" pilihan={pilihan(STATUS_PANTAUAN)} onUbah={setStatus} />
        </div>
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !tampil.length && <Kosong>Tidak ada proker yang cocok dengan saringan ini.</Kosong>}
        {semuaAsal.filter((b) => tampil.some((p) => p.bidang === b.slug)).map((b) => {
          const isi = tampil.filter((p) => p.bidang === b.slug);
          return (
            <section key={b.slug} aria-label={b.nama} style={gayaBidang(b)} className="flex flex-col gap-3">
              <h3 className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg font-bold text-aksen-tua">
                {b.nama}
                <span className="text-base text-tinta">
                  Rata-rata <Angka nilai={rataProgres(isi)} satuan="%" />
                </span>
              </h3>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(330px,100%),1fr))] gap-3">
                {isi.map((p) => (
                  <li key={p.proker} className="flex">
                    <button type="button" onClick={() => buka(p.proker)} className="pejal-garis flex w-full flex-col items-start gap-2.5 rounded-kartu border-l-[6px] border-l-aksen bg-kertas p-4 text-left text-base">
                      <span className="flex flex-wrap items-center gap-2">
                        <LabelPantauan status={p.status} />
                        {p.kendala && <Label nada="bahaya">Ada kendala</Label>}
                      </span>
                      <span className="text-lg leading-snug font-bold break-words">{p.nama}</span>
                      <span className="text-redup">{tulisJadwal(p)}</span>
                      <span className="mt-auto flex w-full flex-col gap-1.5">
                        <span className="flex items-baseline justify-between gap-3">
                          <span>{data!.tugas[p.proker] ? `${data!.tugas[p.proker].selesai} dari ${data!.tugas[p.proker].semua} tugas selesai` : "Belum ada tugas"}</span>
                          <strong>{p.persen}%</strong>
                        </span>
                        <Batang persen={p.persen} nama={`Progres ${p.nama}`} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </Bagian>
      {data && id && !form && (
        <DetailProker p={dibuka} data={data} onUbah={() => setForm({ lama: dibuka })} onTutup={tutup} />
      )}
      {form && <FormPantauan lama={form.lama} onSelesai={muat} onTutup={() => setForm(null)} />}
    </>
  );
}

function DetailProker({ p, data, onUbah, onTutup }: { p?: ProkerPantau; data: Data; onUbah: () => void; onTutup: () => void }) {
  const { sesi } = useLatar();
  if (!p) {
    return (
      <Dialog atas="Program kerja" judul="Tidak ditemukan" latar="bg-utama" onTutup={onTutup}>
        <p>Proker ini sudah dihapus atau bukan milik bidangmu.</p>
      </Dialog>
    );
  }
  const tugas = data.tugas[p.proker];
  const riwayat = data.riwayat.filter((r) => r.rujukan === p.proker);
  return (
    <Dialog atas={cariAsal(p.bidang).nama} judul={p.nama} bawah={tulisJadwal(p)} gaya={gayaBidang(cariAsal(p.bidang))} lebar="max-w-[640px]" onTutup={onTutup}>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-center justify-between gap-3">
          <LabelPantauan status={p.status} />
          <strong className="text-2xl">{p.persen}%</strong>
        </p>
        <Batang persen={p.persen} nama={`Progres ${p.nama}`} />
      </div>
      <Rincian
        baris={[
          ["Penanggung jawab", p.pic || "Belum ditentukan"],
          ["Target", p.target ?? "Belum diisi"],
          ["Realisasi", p.realisasi ?? "Belum diisi"],
          ["Tugas", tugas && `${tugas.selesai} dari ${tugas.semua} selesai`],
        ]}
      />
      {p.kendala && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[19px] font-bold">Kendala</h3>
          <Teks>{p.kendala}</Teks>
        </section>
      )}
      {p.tindak_lanjut && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[19px] font-bold">Tindak lanjut</h3>
          <Teks>{p.tindak_lanjut}</Teks>
        </section>
      )}
      <div className="flex flex-wrap gap-2.5">
        {pengelola(sesi, p.bidang) && (
          <button type="button" onClick={onUbah} className={TOMBOL_UTAMA}>
            Perbarui progres
          </button>
        )}
        {!p.baru && (
          <Link href={`/bidang/${p.bidang}`} className={TOMBOL_BIASA}>
            Lihat di halaman bidang
          </Link>
        )}
      </div>
      {riwayat.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[19px] font-bold">Riwayat pembaruan</h3>
          <DaftarKabar kabar={riwayat.slice(0, 10)} sesi={sesi} />
        </section>
      )}
    </Dialog>
  );
}

function FormPantauan({ lama, onSelesai, onTutup }: { lama?: ProkerPantau; onSelesai: () => void; onTutup: () => void }) {
  const { sesi } = useLatar();
  const [isi, setIsi] = useState({
    nama: lama?.nama ?? "",
    bidang: lama?.bidang ?? (sesi.peran === "direktur" ? "" : sesi.asal),
    penanggung: lama?.pic ?? "",
    target: lama?.target ?? "",
    realisasi: lama?.realisasi ?? "",
    persen: lama?.persen ?? 0,
    status: lama?.status ?? ("rencana" as StatusPantauan),
    mulai: lama?.mulai ?? "",
    selesai: lama?.selesai ?? "",
    kendala: lama?.kendala ?? "",
    tindak_lanjut: lama?.tindak_lanjut ?? "",
  });
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, kirim } = useKirim();
  const baru = !lama || lama.baru;
  const ubah = (b: Partial<typeof isi>) => setIsi({ ...isi, ...b });
  const teks = (kolom: "nama" | "penanggung" | "target" | "realisasi" | "kendala" | "tindak_lanjut" | "mulai" | "selesai") => ({
    value: isi[kolom],
    onChange: (e: { target: { value: string } }) => ubah({ [kolom]: e.target.value }),
    className: ISIAN,
  });

  async function selesai(janji: Promise<object | null>) {
    if (!(await janji)) return;
    onSelesai();
    onTutup();
  }

  return (
    <Dialog
      atas={lama ? lama.nama : "Program kerja"}
      judul={lama ? "Perbarui progres" : "Tambah proker"}
      gaya={gayaBidang(isi.bidang ? cariAsal(isi.bidang) : { warna: "var(--utama)" })}
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          selesai(
            kirim("simpan_pantauan", {
              p_proker: lama?.proker ?? null,
              // Jadwal proker yang ada di kalender tidak disimpan di sini.
              p_isi: { ...isi, mulai: (baru && isi.mulai) || null, selesai: (baru && (isi.selesai || isi.mulai)) || null },
            }),
          );
        }}
        className="flex flex-col gap-5"
      >
        {baru && (
          <>
            <Kolom nama="Nama proker">
              <input required minLength={2} maxLength={160} {...teks("nama")} />
            </Kolom>
            {sesi.peran === "direktur" && (
              <Kolom nama="Bidang">
                <select required value={isi.bidang} onChange={(e) => ubah({ bidang: e.target.value })} className={ISIAN}>
                  <option value="" disabled>
                    Pilih bidang
                  </option>
                  {semuaAsal.filter(adalahBidang).map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.nama}
                    </option>
                  ))}
                </select>
              </Kolom>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <Kolom nama="Mulai">
                <input type="date" {...teks("mulai")} />
              </Kolom>
              <Kolom nama="Selesai">
                <input type="date" min={isi.mulai || undefined} disabled={!isi.mulai} {...teks("selesai")} />
              </Kolom>
            </div>
          </>
        )}
        <Kolom nama="Status">
          <select value={isi.status} onChange={(e) => ubah({ status: e.target.value as StatusPantauan, ...(e.target.value === "selesai" && { persen: 100 }) })} className={ISIAN}>
            {pilihan(STATUS_PANTAUAN).map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        </Kolom>
        <label className="flex flex-col gap-1">
          <span className="font-semibold">Persentase penyelesaian: {isi.persen}%</span>
          <input type="range" min={0} max={100} step={5} disabled={isi.status === "selesai"} value={isi.persen} onChange={(e) => ubah({ persen: Number(e.target.value) })} className="h-11 w-full accent-aksen" />
        </label>
        <Kolom nama="Penanggung jawab">
          <input maxLength={160} {...teks("penanggung")} />
        </Kolom>
        <Kolom nama="Target" bantuan="Misalnya 50 peserta dari 5 negara.">
          <textarea rows={2} maxLength={600} {...teks("target")} />
        </Kolom>
        <Kolom nama="Realisasi" bantuan="Yang sudah tercapai sejauh ini.">
          <textarea rows={2} maxLength={600} {...teks("realisasi")} />
        </Kolom>
        <Kolom nama="Kendala" bantuan="Tidak terlihat oleh anggota.">
          <textarea rows={2} maxLength={1500} {...teks("kendala")} />
        </Kolom>
        <Kolom nama="Tindak lanjut" bantuan="Tidak terlihat oleh anggota.">
          <textarea rows={2} maxLength={1500} {...teks("tindak_lanjut")} />
        </Kolom>
        {!lama && (
          <p className="text-base text-redup">
            Supaya muncul juga di kalender umum, tambahkan jadwalnya di <Link href="/kalender" className={TAUTAN}>halaman Kalender</Link>.
          </p>
        )}
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : "Simpan"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
        {lama?.baru && (
          <TombolHapus yakin={yakin} sibuk={sibuk} tanya="Hapus proker ini dari pemantauan?" onYakin={setYakin} onHapus={() => selesai(kirim("hapus_pantauan", { p_proker: lama.proker }))} />
        )}
      </form>
    </Dialog>
  );
}
