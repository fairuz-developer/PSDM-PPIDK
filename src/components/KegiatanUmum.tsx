"use client";

import { useState } from "react";
import { cariAsal } from "@/lib/asal";
import { panggil, tulisGalat, type KegiatanPublik } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import { tulisAntara, tulisJam } from "@/lib/tanggal";
import { useSegar } from "@/lib/useSegar";
import { Dialog } from "./Dialog";
import { ISIAN, Kolom, PesanGalat, Pilihan, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { JamSetempat } from "./JamSetempat";
import { KotakTanggal } from "./KotakTanggal";
import { Berhasil, Jebakan } from "./Umum";

const waktu = (k: KegiatanPublik) =>
  [k.tanggal ? tulisAntara(k.tanggal, k.selesai ?? k.tanggal) : "Tanggalnya menyusul", k.jam && `${tulisJam(k.jam_selesai ? `${k.jam}-${k.jam_selesai}` : k.jam)} waktu Kairo`].filter(Boolean).join(", ");

export function KegiatanUmum({ awal }: { awal: KegiatanPublik[] }) {
  const kegiatan = useSegar("kegiatan_publik", awal);
  const [buka, setBuka] = useState<{ k: KegiatanPublik; apa: "daftar" | "survei" } | null>(null);
  const daftar = kegiatan.filter((k) => k.daftar);
  const survei = kegiatan.filter((k) => k.survei);

  return (
    <>
      <section aria-labelledby="dibuka" className="gerak-[naik] panel flex flex-col gap-5 p-[clamp(1.25rem,3vw,2.75rem)]">
        <h2 id="dibuka" className="judul text-3xl leading-tight">
          Pendaftaran dibuka
        </h2>
        {!daftar.length && <Kosong>Belum ada pendaftaran yang dibuka. Jadwal lainnya bisa dilihat di Kalender.</Kosong>}
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-4 empty:hidden">
          {daftar.map((k) => {
            const asal = cariAsal(k.bidang ?? "direktur");
            return (
              <li key={k.id} id={k.id} style={gayaBidang(asal)} className="flex scroll-mt-6 flex-col gap-4 rounded-kartu border border-garis border-t-[6px] border-t-aksen bg-kertas p-5">
                <div className="flex items-start gap-4">
                  {k.tanggal && <KotakTanggal tanggal={k.tanggal} />}
                  <div className="min-w-0 flex-1 text-base leading-snug">
                    <h3 className="judul text-[1.375rem] leading-tight break-words">{k.judul}</h3>
                    <p className="mt-1 font-semibold text-aksen-tua">{k.bidang ? `Bidang ${asal.nama}` : "Direktorat PSDM"}</p>
                    <p>{waktu(k)}</p>
                    {k.jam && k.tanggal && <JamSetempat jam={k.jam} tanggal={k.tanggal} denganUtc={false} className="text-redup" />}
                    {k.tempat && <p className="break-words">{k.tempat}</p>}
                    {k.pemateri && <p className="break-words">Bersama {k.pemateri}</p>}
                  </div>
                </div>
                {k.uraian && <p className="break-words whitespace-pre-line">{k.uraian}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button type="button" disabled={k.sisa === 0} onClick={() => setBuka({ k, apa: "daftar" })} className={TOMBOL_UTAMA}>
                    {k.sisa === 0 ? "Tempat sudah penuh" : "Daftar"}
                    <span className="sr-only"> {k.judul}</span>
                  </button>
                  {!!k.sisa && <span className="text-redup">Sisa {k.sisa} tempat</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {survei.length > 0 && (
        <section aria-labelledby="survei" className="panel flex flex-col gap-5 p-[clamp(1.25rem,3vw,2.75rem)]">
          <div>
            <h2 id="survei" className="judul text-3xl leading-tight">
              Survei kepuasan
            </h2>
            <p className="mt-1.5 text-redup">Untuk yang sudah ikut. Jawabanmu masuk tanpa nama.</p>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-3">
            {survei.map((k) => (
              <li key={k.id} style={gayaBidang(cariAsal(k.bidang ?? "direktur"))} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3">
                <span className="min-w-0 flex-[1_1_180px] text-base leading-snug">
                  <strong className="block text-lg break-words">{k.judul}</strong>
                  <span className="text-redup">{waktu(k)}</span>
                </span>
                <button type="button" onClick={() => setBuka({ k, apa: "survei" })} className={TOMBOL_BIASA}>
                  Isi survei
                  <span className="sr-only"> {k.judul}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {buka && (
        <Dialog key={buka.k.id + buka.apa} atas={buka.apa === "daftar" ? "Pendaftaran" : "Survei kepuasan"} judul={buka.k.judul} bawah={waktu(buka.k)} gaya={gayaBidang(cariAsal(buka.k.bidang ?? "direktur"))} tutupDiLuar={false} onTutup={() => setBuka(null)}>
          {buka.apa === "daftar" ? <FormDaftar k={buka.k} /> : <FormSurvei k={buka.k} />}
        </Dialog>
      )}
    </>
  );
}

function FormDaftar({ k }: { k: KegiatanPublik }) {
  const [isi, setIsi] = useState({ nama: "", kontak: "", asal: "", jebakan: "" });
  // Browser bisa mengisi beberapa kolom sekaligus, jadi perubahan digabung dengan isian terakhir.
  const ubah = (baru: Partial<typeof isi>) => setIsi((lalu) => ({ ...lalu, ...baru }));
  const { sibuk, galat, terkirim, kirim } = useKiriman();
  if (terkirim) return <Berhasil judul="Kamu sudah terdaftar">Panitia akan menghubungimu lewat {isi.kontak}. Catat tanggalnya: {waktu(k)}.</Berhasil>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        kirim("daftar_kegiatan", { p_id: k.id, p_nama: isi.nama, p_kontak: isi.kontak, p_asal: isi.asal, p_jebakan: isi.jebakan });
      }}
      className="relative flex flex-col gap-5"
    >
      <Kolom nama="Nama lengkap" bantuan="Ditulis persis seperti ini di sertifikat, kalau ada.">
        <input required minLength={2} maxLength={80} autoComplete="name" value={isi.nama} onChange={(e) => ubah({ nama: e.target.value })} className={ISIAN} />
      </Kolom>
      <Kolom nama="WhatsApp atau email" bantuan="Hanya dilihat panitia, untuk mengirim informasi kegiatan ini.">
        <input required minLength={5} maxLength={120} value={isi.kontak} onChange={(e) => ubah({ kontak: e.target.value })} className={ISIAN} />
      </Kolom>
      <Kolom nama="Asal PPI atau kampus">
        <input maxLength={80} value={isi.asal} onChange={(e) => ubah({ asal: e.target.value })} className={ISIAN} />
      </Kolom>
      <Jebakan nilai={isi.jebakan} onUbah={(jebakan) => ubah({ jebakan })} />
      <PesanGalat>{galat}</PesanGalat>
      <button disabled={sibuk} className={TOMBOL_UTAMA}>
        {sibuk ? "Mengirim" : "Kirim pendaftaran"}
      </button>
    </form>
  );
}

const NILAI = [
  { id: "5", nama: "5, sangat puas" },
  { id: "4", nama: "4, puas" },
  { id: "3", nama: "3, cukup" },
  { id: "2", nama: "2, kurang puas" },
  { id: "1", nama: "1, tidak puas" },
];

function FormSurvei({ k }: { k: KegiatanPublik }) {
  const [nilai, setNilai] = useState("");
  const [pesan, setPesan] = useState("");
  const [jebakan, setJebakan] = useState("");
  const { sibuk, galat, terkirim, kirim } = useKiriman();
  if (terkirim) return <Berhasil judul="Terima kasih">Jawabanmu membantu panitia menyiapkan kegiatan berikutnya.</Berhasil>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        kirim("isi_survei", { p_id: k.id, p_nilai: Number(nilai), p_pesan: pesan, p_jebakan: jebakan });
      }}
      className="relative flex flex-col gap-5"
    >
      <Pilihan nama="Seberapa puas kamu dengan kegiatan ini?" pilihan={NILAI} nilai={nilai} onPilih={setNilai} className="sm:grid-cols-2" />
      <Kolom nama="Pesan untuk panitia" bantuan="Boleh dikosongkan.">
        <textarea rows={4} maxLength={1000} value={pesan} onChange={(e) => setPesan(e.target.value)} className={ISIAN} />
      </Kolom>
      <Jebakan nilai={jebakan} onUbah={setJebakan} />
      <PesanGalat>{galat}</PesanGalat>
      <button disabled={sibuk} className={TOMBOL_UTAMA}>
        {sibuk ? "Mengirim" : "Kirim jawaban"}
      </button>
    </form>
  );
}

/** Mengirim formulir umum sekali, tanpa sesi. */
export function useKiriman() {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const [terkirim, setTerkirim] = useState(false);
  async function kirim(fungsi: string, isi: object) {
    if (sibuk) return;
    setSibuk(true);
    setGalat("");
    const hasil = await panggil(fungsi, isi);
    setSibuk(false);
    if (hasil.galat) return setGalat(tulisGalat(hasil.galat));
    setTerkirim(true);
  }
  return { sibuk, galat, terkirim, kirim, ulang: () => setTerkirim(false) };
}

export const Kosong = ({ children }: { children: React.ReactNode }) => <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">{children}</p>;
