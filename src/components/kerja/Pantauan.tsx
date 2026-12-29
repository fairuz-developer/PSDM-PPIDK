"use client";

import Link from "next/link";
import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal, semuaJenis } from "@/lib/asal";
import type { BarisJadwal } from "@/lib/jadwal";
import {
  cocok,
  gabungPantauan,
  lihatSemua,
  pilihan,
  rataProgres,
  sebidang,
  STATUS_PANTAUAN,
  tulisPelaku,
  type BarisKabar,
  type BarisPantauan,
  type Jejak,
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
import { Ikon } from "../Ikon";
import { Angka, Bagian, Batang, Cari, Kosong, Label, Lalu, Memuat, Saring, TAUTAN, Teks, TombolHapus } from "./Bagian";
import { DaftarKabar } from "./DaftarKabar";
import { Rincian } from "./Tugas";

type Data = {
  pantauan: BarisPantauan[];
  jejak: Record<string, Jejak>;
  dihapus: { proker: string; nama: string; bidang: string }[];
   tugas: Record<string, { semua: number; selesai: number }>;
  riwayat: BarisKabar[];
};

const tulisJadwal = (p: ProkerPantau) => (p.mulai ? tulisAntara(p.mulai, p.selesai ?? p.mulai) : "Jadwal menyusul");
const LabelPantauan = ({ status }: { status: StatusPantauan }) => (
  <Label nada={status === "berjalan" ? "kuat" : status === "tertunda" || status === "batal" ? "bahaya" : status === "selesai" ? "tenang" : "biasa"}>{STATUS_PANTAUAN[status]}</Label>
);

const AKSI_JEJAK: Record<Jejak["aksi"], string> = { tambah: "Ditambahkan", ubah: "Diubah", hapus: "Dihapus", kembalikan: "Dikembalikan" };
/** Tanda siapa yang terakhir mengurus prokernya. */
const TandaJejak = ({ jejak }: { jejak?: Jejak }) =>
  jejak ? (
    <span className="text-[0.9375rem] leading-snug text-redup">
      {AKSI_JEJAK[jejak.aksi]} oleh <strong className="font-semibold text-tinta">{tulisPelaku(jejak)}</strong>, <Lalu pada={jejak.pada} />
    </span>
  ) : null;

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
        Pilih satu proker untuk mengubah isinya, memperbarui progresnya, atau menghapusnya.
      </Panggung>
      <Bagian
        judul="Daftar proker"
        ket={data && `${tampil.length} dari ${semua.length} proker`}
        aksi={
          sebidang(sesi, sesi.asal) && (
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
                      <TandaJejak jejak={data!.jejak[p.proker]} />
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
      {!!data?.dihapus.length && <Terhapus data={data} onSelesai={muat} />}
      {data && id && !form && (
        <DetailProker p={dibuka} data={data} onUbah={() => setForm({ lama: dibuka })} onSelesai={muat} onTutup={tutup} />
      )}
      {form && <FormPantauan lama={form.lama} onSelesai={muat} onTutup={() => setForm(null)} />}
    </>
  );
}

/** Proker yang dihapus, siapa yang menghapusnya, dan tombol untuk mengembalikannya. */
function Terhapus({ data, onSelesai }: { data: Data; onSelesai: () => void }) {
  const { sesi, taruhJadwal, buangJadwal } = useLatar();
  const { sibuk, galat, kirim } = useKirim();
  async function pulihkan(proker: string) {
    const hasil = await kirim<{ jadwal: BarisJadwal | null; buang: string }>("pulihkan_proker", { p_proker: proker });
    if (!hasil) return;
    if (hasil.jadwal) taruhJadwal(hasil.jadwal);
    else buangJadwal(hasil.buang);
    onSelesai();
  }
  return (
    <Bagian judul="Proker yang dihapus" ket="Isinya masih tersimpan, jadi bisa dikembalikan kapan saja.">
      <PesanGalat>{galat}</PesanGalat>
      <ul className="flex flex-col gap-3">
        {data.dihapus.map((d) => (
          <li key={d.proker} style={gayaBidang(cariAsal(d.bidang))} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-kartu border border-dashed border-putus border-l-[5px] border-l-aksen bg-kertas px-4 py-3 text-base">
            <span className="flex min-w-0 flex-[1_1_240px] flex-col gap-0.5">
              <span className="text-lg leading-snug font-bold break-words line-through decoration-2">{d.nama}</span>
              <TandaJejak jejak={data.jejak[d.proker]} />
            </span>
            {sebidang(sesi, d.bidang) && (
              <button type="button" disabled={sibuk} onClick={() => pulihkan(d.proker)} aria-label={`Kembalikan ${d.nama}`} className={`${TOMBOL_BIASA} [--tebal:4px]`}>
                Kembalikan
              </button>
            )}
          </li>
        ))}
      </ul>
    </Bagian>
  );
}

function DetailProker({ p, data, onUbah, onSelesai, onTutup }: { p?: ProkerPantau; data: Data; onUbah: () => void; onSelesai: () => void; onTutup: () => void }) {
  const { sesi, taruhJadwal } = useLatar();
  const [yakin, setYakin] = useState(false);
  const { sibuk, galat, kirim } = useKirim();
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
      <TandaJejak jejak={data.jejak[p.proker]} />
      {p.asli.deskripsi && <Teks>{p.asli.deskripsi}</Teks>}
      <Rincian
        baris={[
          ["Jam", p.asli.jam && `${p.asli.jam.replace("-", " sampai ")} waktu Kairo`],
          ["Tempat", p.asli.tempat],
          ["Penanggung jawab", p.pic || "Belum ditentukan"],
          ["Target", p.target ?? "Belum diisi"],
          ["Realisasi", p.realisasi ?? "Belum diisi"],
          ["Tugas", tugas && `${tugas.selesai} dari ${tugas.semua} selesai`],
        ]}
      />
      {p.kendala && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[1.1875rem] font-bold">Kendala</h3>
          <Teks>{p.kendala}</Teks>
        </section>
      )}
      {p.tindak_lanjut && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[1.1875rem] font-bold">Tindak lanjut</h3>
          <Teks>{p.tindak_lanjut}</Teks>
        </section>
      )}
      <PesanGalat>{galat}</PesanGalat>
      {sebidang(sesi, p.bidang) && (
        <div className="flex flex-wrap items-center gap-2.5">
          {!yakin && (
            <button type="button" onClick={onUbah} className={`${TOMBOL_UTAMA} flex-[1_1_180px]`}>
              <Ikon nama="pensil" />
              Ubah proker
            </button>
          )}
          <TombolHapus
            yakin={yakin}
            sibuk={sibuk}
            tanya={`Hapus “${p.nama}”? Prokernya hilang dari kalender dan halaman bidang, dan namamu dicatat. Bisa dikembalikan dari halaman ini.`}
            onYakin={setYakin}
            onHapus={async () => {
              const hasil = await kirim<{ jadwal: BarisJadwal }>("hapus_pantauan", { p_proker: p.proker, p_isi: { nama: p.nama, bidang: p.bidang } });
              if (!hasil) return;
              taruhJadwal(hasil.jadwal);
              onSelesai();
              onTutup();
            }}
          />
        </div>
      )}
      <Link href={`/bidang/${p.bidang}`} className={`${TAUTAN} self-start`}>
        Lihat di halaman bidang
      </Link>
      {riwayat.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[1.1875rem] font-bold">Riwayat pembaruan</h3>
          <DaftarKabar kabar={riwayat.slice(0, 10)} sesi={sesi} />
        </section>
      )}
    </Dialog>
  );
}

/** Isian kalender sebuah proker, dalam bentuk yang disimpan database. */
function isiJadwal(p?: ProkerPantau["asli"]) {
  const [jam_mulai = "", jam_selesai = ""] = p?.jam?.split("-") ?? [];
  return {
    jenis: p?.jenis?.id ?? "",
    tanggal_mulai: p?.tanggalMulai ?? "",
    tanggal_selesai: p?.tanggalSelesai ?? p?.tanggalMulai ?? "",
    jam_mulai,
    jam_selesai,
    tempat: p?.tempat ?? "",
    keterangan: p?.deskripsi ?? "",
  };
}

const LIPATAN = "group rounded-kartu border border-garis bg-lembut px-4 open:pb-5";
const JUDUL_LIPATAN = "flex min-h-12 cursor-pointer items-center justify-between gap-3 font-semibold";

function FormPantauan({ lama, onSelesai, onTutup }: { lama?: ProkerPantau; onSelesai: () => void; onTutup: () => void }) {
  const { sesi, taruhJadwal } = useLatar();
  const [isi, setIsi] = useState({
    nama: lama?.nama ?? "",
    bidang: lama?.bidang ?? (sesi.peran === "direktur" ? "" : sesi.asal),
    penanggung: lama?.pic ?? "",
    target: lama?.target ?? "",
    realisasi: lama?.realisasi ?? "",
    persen: lama?.persen ?? 0,
    status: lama?.status ?? ("rencana" as StatusPantauan),
    kendala: lama?.kendala ?? "",
    tindak_lanjut: lama?.tindak_lanjut ?? "",
  });
  const [jadwal, setJadwal] = useState(() => isiJadwal(lama?.asli));
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const sesiProker = lama?.asli.sesi;
  const teks = (kolom: "nama" | "penanggung" | "target" | "realisasi" | "kendala" | "tindak_lanjut") => ({
    value: isi[kolom],
    onChange: (e: { target: { value: string } }) => setIsi((lalu) => ({ ...lalu, [kolom]: e.target.value })),
    className: ISIAN,
  });
  const waktu = (kolom: keyof typeof jadwal) => ({
    value: jadwal[kolom],
    onChange: (e: { target: { value: string } }) => setJadwal((lalu) => ({ ...lalu, [kolom]: e.target.value })),
    className: ISIAN,
  });

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (jadwal.jam_mulai && jadwal.jam_mulai === jadwal.jam_selesai) return setGalat("Jam mulai dan jam selesai tidak boleh sama.");
    // Isi kalendernya hanya dikirim kalau memang diubah, supaya catatan perubahannya jelas.
    const berubah =
      !lama || JSON.stringify(jadwal) !== JSON.stringify(isiJadwal(lama.asli)) || isi.nama.trim() !== lama.nama || isi.bidang !== lama.bidang || isi.penanggung.trim() !== lama.pic;
    const hasil = await kirim<{ jadwal: BarisJadwal | null }>("simpan_pantauan", {
      p_proker: lama?.proker ?? null,
      p_isi: isi,
      p_jadwal: berubah
        ? {
            ...jadwal,
            tanggal_mulai: jadwal.tanggal_mulai || null,
            tanggal_selesai: (jadwal.tanggal_mulai && jadwal.tanggal_selesai) || null,
            jam_mulai: jadwal.jam_mulai || null,
            jam_selesai: (jadwal.jam_mulai && jadwal.jam_selesai) || null,
            pertemuan: sesiProker?.map((s) => s.tanggal) ?? null,
          }
        : null,
    });
    if (!hasil) return;
    if (hasil.jadwal) taruhJadwal(hasil.jadwal);
    onSelesai();
    onTutup();
  }

  return (
    <Dialog
      atas="Program kerja"
      judul={lama ? "Ubah proker" : "Tambah proker"}
      gaya={gayaBidang(isi.bidang ? cariAsal(isi.bidang) : { warna: "var(--utama)" })}
      tutupDiLuar={false}
      onTutup={onTutup}
    >
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <Kolom nama="Nama proker">
          <input required minLength={3} maxLength={120} autoComplete="off" {...teks("nama")} />
        </Kolom>
        {sesi.peran === "direktur" && (
          <Kolom nama="Bidang">
            <select required value={isi.bidang} onChange={(e) => setIsi((lalu) => ({ ...lalu, bidang: e.target.value }))} className={ISIAN}>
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
        <Kolom nama="Penjelasan singkat">
          <textarea rows={3} maxLength={1000} {...waktu("keterangan")} />
        </Kolom>
        {sesiProker ? (
          <p className="rounded-tombol border border-garis bg-lembut px-3.5 py-2.5 text-base">
            Proker ini punya {sesiProker.length} pertemuan. Tanggalnya diubah di{" "}
            <Link href="/kalender" className="font-semibold underline underline-offset-4">
              Kalender
            </Link>
            .
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Kolom nama="Mulai">
              <input
                type="date"
                {...waktu("tanggal_mulai")}
                onChange={({ target: { value: mulai } }) =>
                  setJadwal((lalu) => ({ ...lalu, tanggal_mulai: mulai, tanggal_selesai: lalu.tanggal_selesai > mulai && lalu.tanggal_selesai !== lalu.tanggal_mulai ? lalu.tanggal_selesai : mulai }))
                }
              />
            </Kolom>
            <Kolom nama="Selesai">
              <input type="date" min={jadwal.tanggal_mulai || undefined} disabled={!jadwal.tanggal_mulai} {...waktu("tanggal_selesai")} />
            </Kolom>
          </div>
        )}
        <Kolom nama="Penanggung jawab">
          <input maxLength={160} autoComplete="off" {...teks("penanggung")} />
        </Kolom>
        <Kolom nama="Status">
          <select
            value={isi.status}
            onChange={({ target: { value } }) => setIsi((lalu) => ({ ...lalu, status: value as StatusPantauan, ...(value === "selesai" && { persen: 100 }) }))}
            className={ISIAN}
          >
            {pilihan(STATUS_PANTAUAN).map((s) => (
              <option key={s.id} value={s.id}>
                {s.nama}
              </option>
            ))}
          </select>
        </Kolom>
        <label className="flex flex-col gap-1">
          <span className="font-semibold">Sudah berjalan {isi.persen}%</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            disabled={isi.status === "selesai"}
            value={isi.persen}
            onChange={({ target: { value } }) => setIsi((lalu) => ({ ...lalu, persen: Number(value) }))}
            className="h-11 w-full accent-aksen"
          />
        </label>
        <details className={LIPATAN}>
          <summary className={JUDUL_LIPATAN}>Jam, tempat, dan jenis acara</summary>
          <div className="flex flex-col gap-5 pt-2">
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <Kolom nama="Jam mulai">
                <input type="time" {...waktu("jam_mulai")} />
              </Kolom>
              <Kolom nama="Jam selesai">
                <input type="time" disabled={!jadwal.jam_mulai} {...waktu("jam_selesai")} />
              </Kolom>
            </div>
            <p className="-mt-3 text-[0.9375rem] text-redup">Waktu Kairo.</p>
            <Kolom nama="Tempat atau link">
              <input maxLength={200} autoComplete="off" {...waktu("tempat")} />
            </Kolom>
            <Kolom nama="Jenis acara">
              <select {...waktu("jenis")}>
                <option value="">Belum ditentukan</option>
                {semuaJenis.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.nama}
                  </option>
                ))}
              </select>
            </Kolom>
          </div>
        </details>
        <details className={LIPATAN}>
          <summary className={JUDUL_LIPATAN}>{sesi.peran === "anggota" ? "Target dan realisasi" : "Target, realisasi, dan kendala"}</summary>
          <div className="flex flex-col gap-5 pt-2">
            <Kolom nama="Target" bantuan="Misalnya 50 peserta dari 5 negara.">
              <textarea rows={2} maxLength={600} {...teks("target")} />
            </Kolom>
            <Kolom nama="Realisasi" bantuan="Yang sudah tercapai sejauh ini.">
              <textarea rows={2} maxLength={600} {...teks("realisasi")} />
            </Kolom>
            {sesi.peran !== "anggota" && (
              <>
                <Kolom nama="Kendala" bantuan="Tidak terlihat oleh anggota.">
                  <textarea rows={2} maxLength={1500} {...teks("kendala")} />
                </Kolom>
                <Kolom nama="Tindak lanjut" bantuan="Tidak terlihat oleh anggota.">
                  <textarea rows={2} maxLength={1500} {...teks("tindak_lanjut")} />
                </Kolom>
              </>
            )}
          </div>
        </details>
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : "Simpan"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}
