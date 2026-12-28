"use client";

import { useState } from "react";
import { adalahBidang, cariAsal, semuaAsal } from "@/lib/asal";
import { kecilkanFoto } from "@/lib/foto";
import {
  cocok,
  pengelola,
  pilihan,
  STATUS_ANGGOTA,
  STATUS_TUGAS,
  warnaBidang,
  type Anggota,
  type RiwayatAnggota,
  type RiwayatJabatan,
  type StatusAnggota,
  type StatusTugas,
} from "@/lib/kerja";
import { gayaBidang } from "@/lib/tampilan";
import { tulisTanggal } from "@/lib/tanggal";
import { useAmbil, useBuka, useKirim } from "@/lib/useKerja";
import { useLatar } from "@/lib/useLatar";
import { pesanWa } from "@/lib/whatsapp";
import { Dialog } from "../Dialog";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "../Formulir";
import { FotoData } from "../FotoData";
import { Panggung } from "../Panggung";
import { TautanWa } from "../TombolWa";
import { Bagian, Cari, Kosong, Label, Memuat, Saring, TombolHapus } from "./Bagian";
import { Centang } from "./Pengumuman";
import { Rincian } from "./Tugas";

type Data = { anggota: Anggota[]; jabatan: RiwayatJabatan[]; beban: Record<string, number> };
type DataOrang = { anggota: Anggota; riwayat: RiwayatAnggota[]; jabatan: RiwayatJabatan[]; tugas: { id: string; judul: string; status: StatusTugas; tenggat: string | null }[] };

const JENIS_RIWAYAT: Record<RiwayatAnggota["jenis"], string> = { kegiatan: "Kegiatan", pencapaian: "Pencapaian", keanggotaan: "Keanggotaan" };
const tulisMasa = (j: RiwayatJabatan) => `${tulisTanggal(j.mulai)} sampai ${j.selesai ? tulisTanggal(j.selesai) : "sekarang"}`;

export function HalamanAnggota() {
  const { sesi } = useLatar();
  const { data, galat, muat } = useAmbil<Data>("daftar_anggota");
  const { id, buka, tutup } = useBuka();
  const [cari, setCari] = useState("");
  const [bidang, setBidang] = useState("");
  const [status, setStatus] = useState<StatusAnggota | "">("aktif");
  const [form, setForm] = useState<{ lama?: Anggota } | null>(null);
  const direktur = sesi.peran === "direktur";

  const tampil =
    data?.anggota.filter((a) => (!bidang || a.bidang === bidang) && (!status || a.status === status) && cocok(cari, a.nama, a.jabatan, a.asal_ppi, a.studi, ...a.keahlian)) ?? [];

  return (
    <>
      <Panggung judul="Database anggota" ikon="orang" ringkas>
        {direktur ? "Anggota ketiga bidang." : `Anggota Bidang ${cariAsal(sesi.asal).nama}.`} Kontak dan catatannya hanya terlihat oleh Direktur, Kepala, dan Sekretaris Bidang.
      </Panggung>
      <Bagian
        judul="Daftar anggota"
        ket={data && `${tampil.length} dari ${data.anggota.length} orang`}
        aksi={
          <button type="button" onClick={() => setForm({})} className={TOMBOL_UTAMA}>
            Daftarkan anggota
          </button>
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <Cari nama="Cari nama, PPI, studi, atau keahlian" nilai={cari} onUbah={setCari} />
          {direktur && <Saring nama="Bidang" nilai={bidang} semua="Semua bidang" pilihan={semuaAsal.filter(adalahBidang).map((b) => ({ id: b.slug, nama: b.nama }))} onUbah={setBidang} />}
          <Saring nama="Status" nilai={status} semua="Semua status" pilihan={pilihan(STATUS_ANGGOTA)} onUbah={setStatus} />
        </div>
        {!data && <Memuat galat={galat} onCoba={muat} />}
        {data && !tampil.length && <Kosong>{data.anggota.length ? "Tidak ada anggota yang cocok dengan saringan ini." : "Belum ada anggota yang didaftarkan."}</Kosong>}
        {semuaAsal.filter((b) => tampil.some((a) => a.bidang === b.slug)).map((b) => (
          <section key={b.slug} aria-label={b.nama} style={gayaBidang(b)} className="flex flex-col gap-3">
            {direktur && <h3 className="text-lg font-bold text-aksen-tua">{b.nama}</h3>}
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-3">
              {tampil.filter((a) => a.bidang === b.slug).map((a) => (
                <li key={a.id} className="flex">
                  <button type="button" onClick={() => buka(a.id)} className="pejal-garis flex w-full flex-col items-start gap-1.5 rounded-kartu border-l-[6px] border-l-aksen bg-kertas p-4 text-left text-base leading-snug">
                    <span className="text-lg font-bold break-words">{a.nama}</span>
                    <span>{[a.jabatan, a.asal_ppi].filter(Boolean).join(", ")}</span>
                    {a.keahlian.length > 0 && <span className="line-clamp-2 text-redup">{a.keahlian.join(", ")}</span>}
                    <span className="mt-auto flex flex-wrap gap-2 pt-1.5">
                      <Label nada={(data!.beban[a.id] ?? 0) >= 5 ? "bahaya" : "biasa"}>{data!.beban[a.id] ?? 0} tugas aktif</Label>
                      {a.status !== "aktif" && <Label>{STATUS_ANGGOTA[a.status]}</Label>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Bagian>
      {data && <PergantianJabatan jabatan={data.jabatan} onUbah={muat} />}
      {id && !form && <DetailAnggota key={id} id={id} onUbah={(lama) => setForm({ lama })} onSelesai={muat} onTutup={tutup} />}
      {form && <FormAnggota lama={form.lama} onSelesai={muat} onTutup={() => setForm(null)} />}
    </>
  );
}

function DetailAnggota({ id, onUbah, onSelesai, onTutup }: { id: string; onUbah: (a: Anggota) => void; onSelesai: () => void; onTutup: () => void }) {
  const { hariIni } = useLatar();
  const { data, galat, muat } = useAmbil<DataOrang>("buka_anggota", { p_id: id });
  const { sibuk, galat: galatKirim, kirim } = useKirim();
  const [yakin, setYakin] = useState(false);
  const [baru, setBaru] = useState({ jenis: "kegiatan" as RiwayatAnggota["jenis"], tanggal: hariIni, isi: "" });

  if (!data) {
    return (
      <Dialog atas="Anggota" judul={galat ? "Tidak bisa dibuka" : "Memuat"} latar="bg-utama" onTutup={onTutup}>
        <Memuat galat={galat} onCoba={muat} />
      </Dialog>
    );
  }
  const a = data.anggota;
  const aktif = data.tugas.filter((t) => t.status !== "selesai");

  return (
    <Dialog atas={cariAsal(a.bidang).nama} judul={a.nama} bawah={a.jabatan} gaya={gayaBidang(warnaBidang(a.bidang))} lebar="max-w-[640px]" onTutup={onTutup}>
      <div className="flex flex-wrap items-start gap-5">
        <FotoData isi={a.foto} nama={a.nama} ukuran="h-[132px] w-[110px] text-2xl" className="bg-aksen-muda text-aksen-tua" />
        <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Label nada={a.status === "aktif" ? "kuat" : "biasa"}>{STATUS_ANGGOTA[a.status]}</Label>
            <Label>{a.tampil ? "Tampil di halaman Struktur" : "Tidak tampil untuk umum"}</Label>
          </div>
          {a.whatsapp && (
            <TautanWa tujuan={pesanWa(a.whatsapp, `Halo Kak ${a.nama}, `)} label={`Kirim pesan ke ${a.nama}, lewat WhatsApp`} className="self-start">
              Kirim pesan
            </TautanWa>
          )}
        </div>
      </div>
      <Rincian
        baris={[
          ["Asal PPI", a.asal_ppi],
          ["Studi", a.studi],
          ["WhatsApp", a.whatsapp],
          ["Email", a.email && <a href={`mailto:${a.email}`} className="inline-flex min-h-11 items-center break-all underline underline-offset-4">{a.email}</a>],
          ["Bergabung", a.bergabung && tulisTanggal(a.bergabung)],
          ["Keahlian", a.keahlian.length > 0 && a.keahlian.join(", ")],
          ["Catatan", a.catatan],
        ]}
      />
      <section className="flex flex-col gap-2">
        <h3 className="text-[19px] font-bold">
          Tugas: {aktif.length} aktif, {data.tugas.length - aktif.length} selesai
        </h3>
        <ul className="flex flex-col gap-1.5 text-base">
          {aktif.map((t) => (
            <li key={t.id} className="flex flex-wrap justify-between gap-x-4 border-l-4 border-aksen pl-3">
              <span className="min-w-0 flex-[1_1_200px] break-words">{t.judul}</span>
              <span className="text-redup">{STATUS_TUGAS[t.status]}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="text-[19px] font-bold">Kegiatan dan pencapaian</h3>
        <ul className="flex flex-col gap-2 text-base">
          {data.riwayat.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded-tombol bg-lembut py-1.5 pr-1.5 pl-3.5">
              <span className="min-w-0 break-words">
                <strong>{r.isi}</strong>
                <span className="block text-redup">
                  {JENIS_RIWAYAT[r.jenis]}, {tulisTanggal(r.tanggal)}
                </span>
              </span>
              <button
                type="button"
                disabled={sibuk}
                aria-label={`Hapus ${r.isi}`}
                onClick={async () => {
                  if (await kirim("catat_anggota", { p_anggota: id, p_id: r.id })) muat();
                }}
                className="min-h-11 flex-none rounded-tombol px-3 font-semibold text-[#8a171b] underline underline-offset-4"
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!(await kirim("catat_anggota", { p_anggota: id, p_isi: baru }))) return;
            setBaru({ ...baru, isi: "" });
            muat();
          }}
          className="grid gap-3 rounded-kartu border border-garis p-3.5 sm:grid-cols-2"
        >
          <Kolom nama="Jenis catatan">
            <select value={baru.jenis} onChange={(e) => setBaru({ ...baru, jenis: e.target.value as RiwayatAnggota["jenis"] })} className={ISIAN}>
              {pilihan(JENIS_RIWAYAT).map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom nama="Tanggal">
            <input type="date" required value={baru.tanggal} onChange={(e) => setBaru({ ...baru, tanggal: e.target.value })} className={ISIAN} />
          </Kolom>
          <div className="sm:col-span-2">
            <Kolom nama="Isi catatan">
              <input required minLength={2} maxLength={300} value={baru.isi} onChange={(e) => setBaru({ ...baru, isi: e.target.value })} className={ISIAN} />
            </Kolom>
          </div>
          <button type="submit" disabled={sibuk} className={`${TOMBOL_BIASA} justify-self-start`}>
            Tambah catatan
          </button>
        </form>
      </section>
      {data.jabatan.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-[19px] font-bold">Riwayat jabatan</h3>
          <DaftarJabatan jabatan={data.jabatan} />
        </section>
      )}
      <PesanGalat>{galatKirim}</PesanGalat>
      <div className="flex flex-wrap items-center gap-2.5 border-t border-garis pt-5">
        <button type="button" onClick={() => onUbah(a)} className={TOMBOL_UTAMA}>
          Ubah data
        </button>
        <TombolHapus
          yakin={yakin}
          sibuk={sibuk}
          tanya={`Hapus seluruh data ${a.nama}, termasuk foto dan riwayatnya? Untuk yang sudah selesai masa jabatannya, cukup ubah statusnya menjadi Alumni.`}
          onYakin={setYakin}
          onHapus={async () => {
            if (!(await kirim("hapus_anggota", { p_id: id }))) return;
            onSelesai();
            onTutup();
          }}
        />
      </div>
    </Dialog>
  );
}

function FormAnggota({ lama, onSelesai, onTutup }: { lama?: Anggota; onSelesai: () => void; onTutup: () => void }) {
  const { sesi } = useLatar();
  const [isi, setIsi] = useState({
    nama: lama?.nama ?? "",
    bidang: lama?.bidang ?? (sesi.peran === "direktur" ? "" : sesi.asal),
    jabatan: lama?.jabatan ?? "Anggota",
    asal_ppi: lama?.asal_ppi ?? "",
    studi: lama?.studi ?? "",
    whatsapp: lama?.whatsapp ?? "",
    email: lama?.email ?? "",
    keahlian: lama?.keahlian.join(", ") ?? "",
    bergabung: lama?.bergabung ?? "",
    status: lama?.status ?? ("aktif" as StatusAnggota),
    catatan: lama?.catatan ?? "",
    tampil: lama?.tampil ?? false,
  });
  // undefined: fotonya tidak diubah.
  const [foto, setFoto] = useState<string | null | undefined>(undefined);
  const { sibuk, galat, setGalat, kirim } = useKirim();
  const ubah = (baru: Partial<typeof isi>) => setIsi({ ...isi, ...baru });
  const teks = (kolom: "nama" | "jabatan" | "asal_ppi" | "studi" | "whatsapp" | "email" | "keahlian" | "catatan" | "bergabung") => ({
    value: isi[kolom],
    onChange: (e: { target: { value: string } }) => ubah({ [kolom]: e.target.value }),
    className: ISIAN,
  });
  const gambar = foto === undefined ? lama?.foto : foto;

  async function pilihFoto(berkas?: File) {
    if (!berkas) return;
    setGalat("");
    try {
      setFoto(await kecilkanFoto(berkas));
    } catch {
      setGalat("Fotonya tidak bisa dibuka. Coba berkas JPG atau PNG.");
    }
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    const hasil = await kirim("simpan_anggota", {
      p_id: lama?.id ?? null,
      p_isi: { ...isi, keahlian: isi.keahlian.split(","), bergabung: isi.bergabung || null, ...(foto !== undefined && { foto }) },
    });
    if (!hasil) return;
    onSelesai();
    onTutup();
  }

  return (
    <Dialog atas="Database anggota" judul={lama ? "Ubah data" : "Daftarkan anggota"} gaya={gayaBidang(warnaBidang(isi.bidang || null))} lebar="max-w-[640px]" tutupDiLuar={false} onTutup={onTutup}>
      <form onSubmit={simpan} className="flex flex-col gap-5">
        <Kolom nama="Nama lengkap">
          <input required minLength={2} maxLength={80} autoCapitalize="words" spellCheck={false} {...teks("nama")} />
        </Kolom>
        <div className="grid gap-5 sm:grid-cols-2">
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
          <Kolom nama="Jabatan">
            <input required minLength={2} maxLength={60} {...teks("jabatan")} />
          </Kolom>
          <Kolom nama="Asal PPI">
            <input maxLength={80} {...teks("asal_ppi")} />
          </Kolom>
          <Kolom nama="Kampus dan jurusan">
            <input maxLength={120} {...teks("studi")} />
          </Kolom>
          <Kolom nama="Nomor WhatsApp" bantuan="Dengan kode negara, misalnya +62.">
            <input type="tel" maxLength={20} {...teks("whatsapp")} />
          </Kolom>
          <Kolom nama="Email">
            <input type="email" maxLength={120} {...teks("email")} />
          </Kolom>
          <Kolom nama="Bergabung sejak">
            <input type="date" {...teks("bergabung")} />
          </Kolom>
          <Kolom nama="Status">
            <select value={isi.status} onChange={(e) => ubah({ status: e.target.value as StatusAnggota })} className={ISIAN}>
              {pilihan(STATUS_ANGGOTA).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </select>
          </Kolom>
        </div>
        <Kolom nama="Keahlian dan kompetensi" bantuan="Pisahkan dengan koma, misalnya desain grafis, menulis, bahasa Arab.">
          <input maxLength={800} {...teks("keahlian")} />
        </Kolom>
        <div className="flex flex-wrap items-center gap-4">
          <FotoData isi={gambar} nama={isi.nama || "?"} ukuran="h-[108px] w-[90px] text-xl" className="bg-aksen-muda text-aksen-tua" />
          <div className="flex flex-[1_1_220px] flex-col items-start gap-2">
            <label className="flex w-full flex-col gap-1.5">
              <span className="font-semibold">Foto profil</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => pilihFoto(e.target.files?.[0])}
                className="w-full min-w-0 text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-tombol file:border file:border-putus file:bg-kertas file:px-4 file:font-semibold"
              />
            </label>
            {gambar && (
              <button type="button" onClick={() => setFoto(null)} className="min-h-11 font-semibold underline underline-offset-4">
                Hapus foto
              </button>
            )}
          </div>
        </div>
        <Kolom nama="Catatan" bantuan="Hanya terlihat oleh Direktur, Kepala, dan Sekretaris Bidang.">
          <textarea rows={2} maxLength={1000} {...teks("catatan")} />
        </Kolom>
        <div className="rounded-kartu border border-garis bg-lembut px-4 py-2.5">
          <Centang nyala={isi.tampil} onUbah={(tampil) => ubah({ tampil })}>
            Tampilkan nama, jabatan, asal PPI, dan fotonya di halaman Struktur
          </Centang>
          <p className="pb-1 text-base text-redup">Halaman itu terbuka untuk umum, jadi centang hanya kalau orangnya setuju.</p>
        </div>
        <PesanGalat>{galat}</PesanGalat>
        <div className="flex flex-wrap gap-2.5">
          <button type="submit" disabled={sibuk} className={`${TOMBOL_UTAMA} flex-1`}>
            {sibuk ? "Menyimpan" : lama ? "Simpan perubahan" : "Daftarkan"}
          </button>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} className={TOMBOL_BIASA}>
            Batal
          </button>
        </div>
      </form>
    </Dialog>
  );
}

const DaftarJabatan = ({ jabatan, onHapus }: { jabatan: RiwayatJabatan[]; onHapus?: (id: number) => void }) => (
  <ol className="flex flex-col gap-2.5 border-l-2 border-aksen pl-4 text-base">
    {jabatan.map((j) => (
      <li key={j.id} className="flex items-center justify-between gap-3 leading-snug">
        <span className="min-w-0">
          <strong className="break-words">{onHapus ? j.nama : j.jabatan}</strong>
          <span className="block">{onHapus ? j.jabatan : cariAsal(j.bidang).nama}</span>
          <span className="block text-redup">{tulisMasa(j)}</span>
        </span>
        {/* Yang tercatat dari data anggota ikut berubah sendiri, jadi hanya tulisan tangan yang bisa dihapus di sini. */}
        {onHapus && !j.anggota && (
          <button type="button" onClick={() => onHapus(j.id)} aria-label={`Hapus ${j.nama} sebagai ${j.jabatan}`} className="min-h-11 flex-none rounded-tombol px-2 font-semibold text-[#8a171b] underline underline-offset-4">
            Hapus
          </button>
        )}
      </li>
    ))}
  </ol>
);

/** Siapa memegang jabatan apa dari waktu ke waktu, termasuk periode sebelum website ini ada. */
function PergantianJabatan({ jabatan, onUbah }: { jabatan: RiwayatJabatan[]; onUbah: () => void }) {
  const { sesi, hariIni } = useLatar();
  const asal = semuaAsal.filter((a) => a.slug !== "bph" && pengelola(sesi, a.slug));
  const kosong = { bidang: asal[0].slug, jabatan: "", nama: "", mulai: "", selesai: "" };
  const [isi, setIsi] = useState<typeof kosong | null>(null);
  const { sibuk, galat, kirim } = useKirim();
  const teks = (kolom: keyof typeof kosong) => ({ value: isi![kolom], onChange: (e: { target: { value: string } }) => setIsi({ ...isi!, [kolom]: e.target.value }), className: ISIAN });

  return (
    <Bagian
      judul="Riwayat pergantian jabatan"
      ket="Tercatat sendiri setiap jabatan anggota diubah. Jabatan periode lalu bisa ditambahkan di sini."
      aksi={
        !isi && (
          <button type="button" onClick={() => setIsi(kosong)} className={TOMBOL_BIASA}>
            Tambah riwayat
          </button>
        )
      }
    >
      {isi && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!(await kirim("catat_jabatan", { p_isi: isi }))) return;
            setIsi(null);
            onUbah();
          }}
          className="gerak-[naik] flex flex-col gap-4 rounded-kartu border border-garis bg-kertas p-4 [--lama:0.45s]"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Kolom nama="Nama pejabat">
              <input required autoFocus minLength={2} maxLength={80} {...teks("nama")} />
            </Kolom>
            <Kolom nama="Nama jabatan">
              <input required minLength={2} maxLength={60} {...teks("jabatan")} />
            </Kolom>
            <Kolom nama="Di">
              <select {...teks("bidang")}>
                {asal.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.slug === "direktur" ? "Direktorat" : a.nama}
                  </option>
                ))}
              </select>
            </Kolom>
            <Kolom nama="Mulai menjabat">
              <input type="date" required max={hariIni} {...teks("mulai")} />
            </Kolom>
            <Kolom nama="Selesai menjabat" bantuan="Kosongkan kalau masih menjabat.">
              <input type="date" min={isi.mulai || undefined} {...teks("selesai")} />
            </Kolom>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
              Simpan riwayat
            </button>
            <button type="button" onClick={() => setIsi(null)} className={TOMBOL_BIASA}>
              Batal
            </button>
          </div>
        </form>
      )}
      <PesanGalat>{galat}</PesanGalat>
      {!jabatan.length && <Kosong>Belum ada riwayat jabatan.</Kosong>}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-8 gap-y-6">
        {asal.filter((a) => jabatan.some((j) => j.bidang === a.slug)).map((a) => (
          <section key={a.slug} style={gayaBidang(a)} className="flex flex-col gap-3">
            <h3 className="text-lg font-bold text-aksen-tua">{a.slug === "direktur" ? "Direktorat" : a.nama}</h3>
            <DaftarJabatan
              jabatan={jabatan.filter((j) => j.bidang === a.slug)}
              onHapus={async (id) => {
                if (await kirim("catat_jabatan", { p_id: id })) onUbah();
              }}
            />
          </section>
        ))}
      </div>
    </Bagian>
  );
}
