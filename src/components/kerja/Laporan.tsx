"use client";

import dataSitus from "@content/situs.json";
import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import {
  cocok,
  JENIS_LAPORAN,
  lihatSemua,
  namaBidang,
  pengelola,
  pilihan,
  STATUS_LAPORAN,
  tulisPeriode,
  tulisSiapa,
  warnaBidang,
  type CatatanKerja,
  type JenisLaporan,
  type Laporan,
  type StatusLaporan,
} from "@/lib/kerja";
import { unduhLaporan } from "@/lib/pdf";
import { gayaBidang } from "@/lib/tampilan";
import { akhirBulan, awalBulan, bulanDari, namaBulan, tambahHari, urutanHari } from "@/lib/tanggal";
import { useAmbil, useBuka, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { Ikon } from "../Ikon";
import { Panggung } from "../Panggung";
import { Bagian, Cari, Kosong, Label, Lalu, Memuat, Saring, TautanLuar, Teks, TombolHapus } from "./Bagian";
import { Catatan } from "./Catatan";
import { Lampiran } from "./Lampiran";
import { Rincian } from "./Tugas";

const LabelLaporan = ({ status }: { status: StatusLaporan }) => (
  <Label nada={status === "diajukan" ? "kuat" : status === "revisi" ? "bahaya" : status === "disetujui" ? "tenang" : "biasa"}>{STATUS_LAPORAN[status]}</Label>
);

const ISI: ["kegiatan" | "capaian" | "kendala" | "evaluasi" | "tindak_lanjut", string, string][] = [
  ["kegiatan", "Kegiatan yang dilaksanakan", "Apa saja yang dilakukan, kapan, dan siapa yang ikut."],
  ["capaian", "Hasil dan capaian", "Dibandingkan dengan targetnya."],
  ["kendala", "Kendala", ""],
  ["evaluasi", "Evaluasi", "Yang sudah baik dan yang perlu diperbaiki."],
  ["tindak_lanjut", "Tindak lanjut", "Langkah berikutnya, dan siapa yang mengerjakan."],
];

export function HalamanLaporan() {
  const { sesi } = useLatar();
  const { data, galat, muat } = useAmbil<{ laporan: Laporan[] }>("daftar_laporan");
  const { id, buka, tutup } = useBuka();
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [jenis, setJenis] = useState<JenisLaporan | "">("");
  const [status, setStatus] = useState<StatusLaporan | "">("");
  const [form, setForm] = useState<{ lama?: Laporan } | null>(null);
  const penulis = sesi.peran === "kepala" || sesi.peran === "sekretaris";

  const tampil =
    data?.laporan.filter((l) => (!bidang || l.bidang === bidang) && (!jenis || l.jenis === jenis) && (!status || l.status === status) && cocok(cari, l.judul, l.kegiatan, l.capaian, l.penulis)) ?? [];

  return (
    <>
      <Panggung judul="Laporan kegiatan" ikon="laporan" ringkas>
        {sesi.peran === "direktur"
          ? "Laporan yang diajukan Kepala Bidang. Setujui, atau minta revisi dengan catatan."
          : sesi.peran === "bph"
            ? "Laporan ketiga bidang yang sudah disetujui Direktur."
            : "Tulis laporan bidangmu, lalu ajukan ke Direktur."}
      </Panggung>
      <Bagian
        judul="Daftar laporan"
        ket={data && `${tampil.length} dari ${data.laporan.length} laporan`}
        aksi={
          penulis && (
            <button type="button" onClick={() => setForm({})} className={TOMBOL_UTAMA}>
              Tulis laporan
            </button>
          )
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama="Cari laporan" nilai={cari} onUbah={setCari} />
          {lihatSemua(sesi) && <Saring nama="Bidang" nilai={bidang} semua="Semua bidang" pilihan={semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          <Saring nama="Jenis" nilai={jenis} semua="Semua jenis" pilihan={pilihan(JENIS_LAPORAN)} onUbah={setJenis} />
          {sesi.peran !== "bph" && <Saring nama="Status" nilai={status} semua="Semua status" pilihan={pilihan(STATUS_LAPORAN).filter((s) => penulis || s.id !== "draf")} onUbah={setStatus} />}
        </div>
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !tampil.length && <Kosong>{data.laporan.length ? "Tidak ada laporan yang cocok dengan saringan ini." : "Belum ada laporan."}</Kosong>}
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3">
          {tampil.map((l) => (
            <li key={l.id} style={gayaBidang(warnaBidang(l.bidang))} className="flex">
              <button type="button" onClick={() => buka(l.id)} className="pejal-garis flex w-full flex-col items-start gap-2 rounded-kartu border-l-[6px] border-l-aksen bg-kertas p-4 text-left text-base">
                <LabelLaporan status={l.status} />
                <span className="text-lg leading-snug font-bold break-words">{l.judul}</span>
                <span className="leading-snug">
                  <span className="block">{JENIS_LAPORAN[l.jenis]}</span>
                  <span className="block text-aksen-tua">{namaBidang(l.bidang)}</span>
                  <span className="block text-redup">{tulisPeriode(l)}</span>
                </span>
                <span className="mt-auto text-redup">
                  Diperbarui <Lalu pada={l.diubah} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Bagian>
      {id && !form && <DetailLaporan key={id} id={id} onUbah={(lama) => setForm({ lama })} onTutup={tutup} />}
      {form && (
        <FormLaporan
          lama={form.lama}
          onSelesai={(l) => {
            muat();
            setForm(null);
            if (l.id !== id) buka(l.id);
          }}
          onTutup={() => setForm(null)}
        />
      )}
    </>
  );
}

function DetailLaporan({ id, onUbah, onTutup }: { id: string; onUbah: (l: Laporan) => void; onTutup: () => void }) {
  const { sesi, proker } = useLatar();
  const { data, galat, muat } = useAmbil<{ laporan: Laporan; catatan: CatatanKerja[] }>("buka_laporan", { p_id: id });
  const { sibuk, galat: galatKirim, setGalat, kirim } = useKirim();
  const [teks, setTeks] = useState("");
  const [yakin, setYakin] = useState(false);
  const [unduh, setUnduh] = useState(false);

  const l = data?.laporan;
  if (!l) {
    return (
      <Dialog atas="Laporan" judul={galat ? "Tidak bisa dibuka" : "Memuat"} latar="bg-utama" onTutup={onTutup}>
        <Memuat galat={galat} onCoba={muat} />
      </Dialog>
    );
  }
  const namaProker = l.proker ? proker.find((p) => p.id === l.proker)?.nama : undefined;
  const direktur = sesi.peran === "direktur";
  const milikku = !direktur && pengelola(sesi, l.bidang);

  async function periksa(setuju: boolean) {
    if (!(await kirim("periksa_laporan", { p_id: id, p_setuju: setuju, p_isi: teks || null }))) return;
    setTeks("");
    muat();
  }

  async function unduhPdf() {
    setUnduh(true);
    try {
      await unduhLaporan(l!, { ...dataSitus, warna: dataSitus.warnaUtama }, namaProker);
    } catch {
      setGalat("PDF-nya gagal dibuat. Coba lagi.");
    }
    setUnduh(false);
  }

  return (
    <Dialog atas={`${JENIS_LAPORAN[l.jenis]}, ${cariAsal(l.bidang).nama}`} judul={l.judul} bawah={tulisPeriode(l)} gaya={gayaBidang(warnaBidang(l.bidang))} lebar="max-w-[720px]" onTutup={onTutup}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LabelLaporan status={l.status} />
        <button type="button" onClick={unduhPdf} disabled={unduh} className={TOMBOL_BIASA}>
          <Ikon nama="unduh" />
          {unduh ? "Membuat PDF" : "Unduh PDF"}
        </button>
      </div>
      <Rincian
        baris={[
          ["Disusun oleh", l.penulis],
          ["Proker", namaProker],
        ]}
      />
      {ISI.map(
        ([kolom, nama]) =>
          l[kolom] && (
            <section key={kolom} className="flex flex-col gap-1">
              <h3 className="text-[1.1875rem] font-bold">{nama}</h3>
              <Teks>{l[kolom]}</Teks>
            </section>
          ),
      )}
      {l.tautan.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-[1.1875rem] font-bold">Dokumentasi</h3>
          {l.tautan.map((t) => (
            <TautanLuar key={t} alamat={t} />
          ))}
        </section>
      )}
      {direktur && l.status === "diajukan" && (
        <section aria-label="Pemeriksaan" className="flex flex-col gap-4 rounded-kartu border border-garis bg-lembut p-4">
          <Kolom nama="Catatan pemeriksaan" bantuan="Wajib diisi kalau meminta revisi.">
            <textarea rows={3} maxLength={2000} value={teks} onChange={(e) => setTeks(e.target.value)} className={ISIAN} />
          </Kolom>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" disabled={sibuk} onClick={() => periksa(true)} className={TOMBOL_UTAMA}>
              Setujui laporan
            </button>
            <button type="button" disabled={sibuk} onClick={() => periksa(false)} className={TOMBOL_BIASA}>
              Minta revisi
            </button>
          </div>
        </section>
      )}
      <PesanGalat>{galatKirim}</PesanGalat>
      <Lampiran ke={{ laporan: id }} />
      <Catatan judul="Riwayat laporan" catatan={data.catatan} />
      <div className="flex flex-wrap items-center gap-2.5 border-t border-garis pt-5 empty:hidden">
        {milikku && (l.status === "draf" || l.status === "revisi") && (
          <button type="button" onClick={() => onUbah(l)} className={TOMBOL_UTAMA}>
            {l.status === "revisi" ? "Perbaiki laporan" : "Lanjutkan menulis"}
          </button>
        )}
        {(direktur || (milikku && l.status !== "disetujui")) && (
          <TombolHapus
            yakin={yakin}
            sibuk={sibuk}
            tanya="Hapus laporan ini beserta riwayatnya?"
            onYakin={setYakin}
            onHapus={async () => {
              if (await kirim("hapus_laporan", { p_id: id })) onTutup();
            }}
          />
        )}
      </div>
    </Dialog>
  );
}

function FormLaporan({ lama, onSelesai, onTutup }: { lama?: Laporan; onSelesai: (l: Laporan) => void; onTutup: () => void }) {
  const { sesi, namaku, proker, hariIni } = useLatar();
  const senin = tambahHari(hariIni, -urutanHari(hariIni));
  const [isi, setIsi] = useState({
    jenis: lama?.jenis ?? ("mingguan" as JenisLaporan),
    judul: lama?.judul ?? "",
    mulai: lama?.mulai ?? senin,
    selesai: lama?.selesai ?? tambahHari(senin, 6),
    proker: lama?.proker ?? "",
    kegiatan: lama?.kegiatan ?? "",
    capaian: lama?.capaian ?? "",
    kendala: lama?.kendala ?? "",
    evaluasi: lama?.evaluasi ?? "",
    tindak_lanjut: lama?.tindak_lanjut ?? "",
    tautan: lama?.tautan.join("\n") ?? "",
  });
  const { sibuk, galat, kirim } = useKirim();
  const ubah = (baru: Partial<typeof isi>) => setIsi({ ...isi, ...baru });
  const perluProker = isi.jenis === "proker" || isi.jenis === "evaluasi";

  /** Periodenya ikut diisi untuk laporan mingguan dan bulanan yang baru. */
  function gantiJenis(jenis: JenisLaporan) {
    const bulan = bulanDari(hariIni);
    ubah({
      jenis,
      ...(!lama && jenis === "mingguan" && { mulai: senin, selesai: tambahHari(senin, 6) }),
      ...(!lama && jenis === "bulanan" && { mulai: awalBulan(bulan), selesai: akhirBulan(bulan), judul: isi.judul || `Laporan ${namaBulan(bulan)}` }),
    });
  }

  async function simpan(ajukan: boolean) {
    const hasil = await kirim<{ laporan: Laporan }>("simpan_laporan", {
      p_id: lama?.id ?? null,
      p_ajukan: ajukan,
      p_isi: { ...isi, proker: (perluProker && isi.proker) || null, tautan: isi.tautan.split("\n"), penulis: [namaku, namaku ? cariJabatan(sesi.peran) : tulisSiapa(sesi)].filter(Boolean).join(", ") },
    });
    if (hasil) onSelesai(hasil.laporan);
  }

  return (
    <Dialog atas={`Bidang ${namaBidang(sesi.asal)}`} judul={lama ? "Ubah laporan" : "Tulis laporan"} gaya={gayaBidang(warnaBidang(sesi.asal))} lebar="max-w-[720px]" tutupDiLuar={false} onTutup={onTutup}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          simpan((e.nativeEvent as SubmitEvent).submitter?.dataset.ajukan === "ya");
        }}
        className="flex flex-col gap-5"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Jenis laporan">
            <select value={isi.jenis} onChange={(e) => gantiJenis(e.target.value as JenisLaporan)} className={ISIAN}>
              {pilihan(JENIS_LAPORAN).map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Kolom>
          {perluProker && (
            <Kolom nama="Proker">
              <select required value={isi.proker} onChange={(e) => ubah({ proker: e.target.value })} className={ISIAN}>
                <option value="" disabled>
                  Pilih proker
                </option>
                {proker
                  .filter((p) => !p.dariForm && p.bidang.slug === sesi.asal)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama}
                    </option>
                  ))}
              </select>
            </Kolom>
          )}
        </div>
        <Kolom nama="Judul">
          <input required minLength={3} maxLength={160} value={isi.judul} onChange={(e) => ubah({ judul: e.target.value })} className={ISIAN} />
        </Kolom>
        <div className="grid gap-5 sm:grid-cols-2">
          <Kolom nama="Dari tanggal">
            <input type="date" required value={isi.mulai} onChange={(e) => ubah({ mulai: e.target.value })} className={ISIAN} />
          </Kolom>
          <Kolom nama="Sampai tanggal">
            <input type="date" required min={isi.mulai || undefined} value={isi.selesai} onChange={(e) => ubah({ selesai: e.target.value })} className={ISIAN} />
          </Kolom>
        </div>
        {ISI.map(([kolom, nama, bantuan]) => (
          <Kolom key={kolom} nama={nama} bantuan={bantuan}>
            <textarea rows={4} maxLength={8000} value={isi[kolom]} onChange={(e) => ubah({ [kolom]: e.target.value })} className={ISIAN} />
          </Kolom>
        ))}
        <Kolom nama="Tautan dokumentasi" bantuan="Foto atau berkas hasil kegiatan, misalnya di Google Drive. Satu tautan per baris, paling banyak 10.">
          <textarea rows={3} maxLength={4000} placeholder="https://" value={isi.tautan} onChange={(e) => ubah({ tautan: e.target.value })} className={ISIAN} />
        </Kolom>
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" data-ajukan="ya" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            Ajukan ke Direktur
          </button>
          <button type="submit" disabled={sibuk} className={TOMBOL_BIASA}>
            Simpan draf
          </button>
        </div>
        <p className="-mt-2 text-base text-redup">Draf hanya terlihat oleh Kepala dan Sekretaris Bidangmu. Setelah diajukan, isinya terkunci sampai Direktur memeriksanya.</p>
      </form>
    </Dialog>
  );
}

const cariJabatan = (peran: string) => (peran === "kepala" ? "Kepala Bidang" : peran === "sekretaris" ? "Sekretaris Bidang" : "");
