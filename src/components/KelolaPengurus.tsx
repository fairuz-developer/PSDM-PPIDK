"use client";

import { useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { adalahDirektur, cariAsal, semuaAsal, semuaJabatan } from "@/lib/asal";
import { panggil, tulisGalat, type Galat } from "@/lib/jadwal";
import { gayaBidang } from "@/lib/tampilan";
import type { Jabatan } from "@/lib/tipe";
import { aturSesi, type Sesi } from "@/lib/useSesi";
import { pesanWa } from "@/lib/whatsapp";
import { ISIAN, Kolom, PesanGalat, TOMBOL_BIASA, TOMBOL_UTAMA } from "./Formulir";
import { TautanWa } from "./TombolWa";

export type Kepala = { asal: string; bidang: string; nama: string; whatsapp?: string };
type Akun = { id: string; asal: string; nama: string; jabatan: Jabatan; dibuat: string };

const BARIS =
  "flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-kartu border border-garis border-l-[5px] border-l-aksen bg-kertas px-4 py-3";
const tulisHari = (saat: string) => new Date(saat).toLocaleDateString("id-ID", { dateStyle: "long" });

/** Khusus Direktur: kode Kepala Bidang, kode untuk mendaftar, dan akun yang sudah terdaftar. */
export function KelolaPengurus({ sesi, kepala }: { sesi: Sesi; kepala: Kepala[] }) {
  const [kode, setKode] = useState<Record<string, string> | null>(null);
  const [akun, setAkun] = useState<Akun[] | null>(null);
  /** Kode yang baru dibuat. `untuk` berisi `slug` asalnya, `kepala` dan `slug`-nya, atau `id` akunnya. */
  const [baru, setBaru] = useState<{ untuk: string; kode: string } | null>(null);
  const [yakin, setYakin] = useState("");
  const [galat, setGalat] = useState<{ untuk: string; pesan: string } | null>(null);

  function tolak(untuk: string, g: Galat) {
    if (g === "sesi-habis") aturSesi(null);
    else setGalat({ untuk, pesan: tulisGalat(g) });
  }
  const gagalMemuat = useEffectEvent((g: Galat) => tolak("", g));

  useEffect(() => {
    let batal = false;
    const isi = { p_token: sesi.token };
    Promise.all([
      panggil<{ kode: Record<string, string> | null }>("daftar_kode", isi),
      panggil<{ pengurus: Akun[] }>("daftar_pengurus", isi),
    ]).then(([k, a]) => {
      if (batal) return;
      if (k.galat) return gagalMemuat(k.galat);
      if (a.galat) return gagalMemuat(a.galat);
      setKode(k.kode ?? {});
      setAkun(a.pengurus);
    });
    return () => {
      batal = true;
    };
  }, [sesi.token]);

  /** Menjalankan satu perintah untuk satu baris. Hasilnya null kalau ditolak. */
  async function jalankan<T extends object>(untuk: string, fungsi: string, isi: object) {
    setYakin("");
    setGalat(null);
    const hasil = await panggil<T>(fungsi, { p_token: sesi.token, ...isi });
    if (!hasil.galat) return hasil as T;
    tolak(untuk, hasil.galat);
    return null;
  }

  async function buatKode(asal: string) {
    const hasil = await jalankan<{ kode: string }>(asal, "buat_kode", { p_asal: asal });
    if (!hasil) return;
    setBaru({ untuk: asal, kode: hasil.kode });
    setKode({ ...kode, [asal]: new Date().toISOString() });
  }

  async function aturKepala(k: Kepala, kode: string) {
    const untuk = `kepala ${k.asal}`;
    const hasil = await jalankan<{ akun: Akun }>(untuk, "atur_kepala", { p_asal: k.asal, p_nama: k.nama, p_kode: kode });
    if (!hasil) return false;
    setBaru({ untuk, kode: kode.trim() });
    setAkun((semua) => [hasil.akun, ...semua!.filter((x) => x.id !== hasil.akun.id)]);
    return true;
  }

  async function gantiKode(a: Akun) {
    const hasil = await jalankan<{ kode: string }>(a.id, "ganti_kode_pengurus", { p_id: a.id });
    if (hasil) setBaru({ untuk: a.id, kode: hasil.kode });
  }

  async function ubahJabatan(a: Akun, jabatan: Jabatan) {
    if (await jalankan(a.id, "ubah_jabatan", { p_id: a.id, p_jabatan: jabatan })) {
      setAkun((semua) => semua!.map((x) => (x.id === a.id ? { ...x, jabatan } : x)));
    }
  }

  async function hapus(a: Akun) {
    if (await jalankan(a.id, "hapus_pengurus", { p_id: a.id })) setAkun((semua) => semua!.filter((x) => x.id !== a.id));
  }

  if (!kode || !akun) {
    return (
      <div className="panel p-[clamp(18px,3vw,44px)]">
        <PesanGalat>{galat?.pesan}</PesanGalat>
        {!galat && <p className="text-redup">Memuat daftar pengurus</p>}
      </div>
    );
  }

  const pesan = (untuk: string) => <PesanGalat>{galat?.untuk === untuk && galat.pesan}</PesanGalat>;

  return (
    <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-10 [--tunda:120ms] gap-y-10 p-[clamp(18px,3vw,44px)]">
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-10">
        <section aria-labelledby="kode-kepala" className="flex flex-col gap-3">
          <h2 id="kode-kepala" className="judul text-[27px] leading-tight">
            Kode Kepala Bidang
          </h2>
          <p className="text-pretty">Kamu yang menentukan kodenya. Kepala Bidang tinggal memilih bidangnya dan menulis kode itu, tanpa mendaftar.</p>
          <ul className="flex flex-col gap-2.5">
            {kepala.map((k) => (
              <BarisKepala
                key={k.asal}
                kepala={k}
                akun={akun.find((a) => a.asal === k.asal && a.jabatan === "kepala")}
                baru={baru?.untuk === `kepala ${k.asal}` ? baru.kode : undefined}
                onSimpan={(kode) => aturKepala(k, kode)}
              >
                {pesan(`kepala ${k.asal}`)}
              </BarisKepala>
            ))}
          </ul>
        </section>

        <section aria-labelledby="kode-bidang" className="flex flex-col gap-3">
          <h2 id="kode-bidang" className="judul text-[27px] leading-tight">
            Kode bidang
          </h2>
          <p className="text-pretty">Sekretaris dan anggota memakai kode bidang sekali saja, saat mendaftar. Ganti kodenya kalau tersebar ke luar pengurus.</p>
          <ul className="flex flex-col gap-2.5">
            {semuaAsal.map((a) => {
              const direktur = adalahDirektur(a);
              return (
                <li key={a.slug} style={gayaBidang(a)} className={BARIS}>
                  <span className="min-w-0 flex-[1_1_180px]">
                    <span className="block font-bold">{direktur ? "Kode Direktur" : a.nama}</span>
                    <span className="block text-base text-redup">
                      {yakin === a.slug
                        ? direktur
                          ? "Kode lama langsung tidak berlaku."
                          : "Kode lama tidak bisa dipakai mendaftar lagi. Akun yang sudah ada tetap jalan."
                        : kode[a.slug]
                          ? `Dibuat ${tulisHari(kode[a.slug])}`
                          : "Belum ada kode"}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => (kode[a.slug] && yakin !== a.slug ? setYakin(a.slug) : buatKode(a.slug))}
                    className={TOMBOL_BIASA}
                  >
                    {yakin === a.slug ? "Ya, ganti kode" : kode[a.slug] ? "Ganti kode" : "Buat kode"}
                  </button>
                  {pesan(a.slug)}
                  {baru?.untuk === a.slug && (
                    <KodeBaru
                      key={baru.kode}
                      kode={baru.kode}
                      pesan={
                        direktur
                          ? undefined
                          : `Daftar sebagai pengurus Bidang ${a.nama} di ${location.origin}/pengurus#daftar\nKode bidang: ${baru.kode}`
                      }
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="akun-pengurus" className="flex min-w-0 flex-[1.4_1_460px] flex-col gap-3">
        <h2 id="akun-pengurus" className="judul text-[27px] leading-tight">
          Pengurus terdaftar
        </h2>
        <p className="text-pretty">
          Siapa pun yang punya kode bidang bisa memilih jabatannya sendiri, jadi cek daftar ini dan perbaiki kalau ada yang keliru.
        </p>
        {!akun.length && (
          <p className="rounded-tombol border border-dashed border-putus p-5 text-redup">Belum ada yang mendaftar. Buat kode bidang, lalu bagikan ke pengurusnya.</p>
        )}
        {[...new Set([...semuaAsal.map((a) => a.slug), ...akun.map((a) => a.asal)])].map((slug) => {
          const isi = akun.filter((a) => a.asal === slug);
          if (!isi.length) return null;
          return (
            <section key={slug} aria-label={cariAsal(slug).nama} style={gayaBidang(cariAsal(slug))} className="flex flex-col gap-2.5">
              <h3 className="mt-2 font-bold text-aksen-tua">
                {cariAsal(slug).nama} ({isi.length})
              </h3>
              <ul className="flex flex-col gap-2.5">
                {isi.map((a) => (
                  <li key={a.id} className={BARIS}>
                    <span className="min-w-0 flex-[1_1_200px]">
                      <span className="block font-bold break-words">{a.nama}</span>
                      <span className="block text-base text-redup">
                        {yakin === `hapus ${a.id}`
                          ? "Akunnya dihapus. Jadwal yang pernah dibuatnya tetap ada."
                          : yakin === `kode ${a.id}`
                            ? "Kode lamanya langsung tidak berlaku."
                            : `Terdaftar ${tulisHari(a.dibuat)}`}
                      </span>
                    </span>
                    {yakin.endsWith(a.id) ? (
                      <span className="flex flex-wrap gap-2.5">
                        <button type="button" onClick={() => (yakin.startsWith("hapus") ? hapus(a) : gantiKode(a))} className={TOMBOL_UTAMA}>
                          {yakin.startsWith("hapus") ? "Ya, hapus akun" : "Ya, ganti kode"}
                        </button>
                        <button type="button" onClick={() => setYakin("")} className={TOMBOL_BIASA}>
                          Batal
                        </button>
                      </span>
                    ) : (
                      <span className="flex min-w-0 flex-wrap gap-2.5">
                        <select
                          aria-label={`Jabatan ${a.nama}`}
                          value={a.jabatan}
                          onChange={(e) => ubahJabatan(a, e.target.value as Jabatan)}
                          className={`${ISIAN} w-auto! max-w-full`}
                        >
                          {semuaJabatan.map((j) => (
                            <option key={j.id} value={j.id}>
                              {j.nama}
                            </option>
                          ))}
                        </select>
                        <button type="button" onClick={() => setYakin(`kode ${a.id}`)} aria-label={`Ganti kode ${a.nama}`} className={TOMBOL_BIASA}>
                          Ganti kode
                        </button>
                        <button type="button" onClick={() => setYakin(`hapus ${a.id}`)} aria-label={`Hapus akun ${a.nama}`} className={TOMBOL_BIASA}>
                          Hapus
                        </button>
                      </span>
                    )}
                    {pesan(a.id)}
                    {baru?.untuk === a.id && <KodeBaru key={baru.kode} kode={baru.kode} />}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </section>
    </div>
  );
}

/** Satu Kepala Bidang, dengan formulir untuk menentukan kodenya. */
function BarisKepala({
  kepala,
  akun,
  baru,
  onSimpan,
  children,
}: {
  kepala: Kepala;
  akun?: Akun;
  /** Kode yang baru saja disimpan. */
  baru?: string;
  onSimpan: (kode: string) => Promise<boolean>;
  children: ReactNode;
}) {
  const [buka, setBuka] = useState(false);
  const [isi, setIsi] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk) return;
    setSibuk(true);
    const tersimpan = await onSimpan(isi);
    setSibuk(false);
    if (!tersimpan) return;
    setBuka(false);
    setIsi("");
  }

  return (
    <li style={gayaBidang(cariAsal(kepala.asal))} className={BARIS}>
      <span className="min-w-0 flex-[1_1_180px]">
        <span className="block font-bold">{kepala.nama}</span>
        <span className="block text-base text-redup">
          {kepala.bidang}. {!akun ? "Belum punya kode." : akun.nama === kepala.nama ? "Sudah punya kode." : `Sekarang memakai akun ${akun.nama}.`}
        </span>
      </span>
      {!buka && (
        <button type="button" onClick={() => setBuka(true)} aria-label={`${akun ? "Ganti" : "Buat"} kode ${kepala.nama}`} className={TOMBOL_BIASA}>
          {akun ? "Ganti kode" : "Buat kode"}
        </button>
      )}
      {buka && (
        <form onSubmit={simpan} className="gerak-[naik] flex w-full flex-col gap-3">
          <Kolom
            nama="Kode baru"
            bantuan={`Minimal 8 karakter dan ada hurufnya. Jangan pakai nomor WhatsApp, karena nomornya tampil di website.${akun ? " Kode lamanya langsung tidak berlaku." : ""}`}
          >
            <input
              required
              autoFocus
              minLength={8}
              maxLength={60}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              className={ISIAN}
            />
          </Kolom>
          <span className="flex flex-wrap gap-2.5">
            <button type="submit" disabled={sibuk} className={TOMBOL_UTAMA}>
              {sibuk ? "Menyimpan" : "Simpan kode"}
            </button>
            <button type="button" onClick={() => setBuka(false)} className={TOMBOL_BIASA}>
              Batal
            </button>
          </span>
        </form>
      )}
      {children}
      {baru && !buka && (
        <KodeBaru
          key={baru}
          kode={baru}
          whatsapp={kepala.whatsapp}
          pesan={[
            `Halo Kak ${kepala.nama}, ini cara masuk ke website Direktorat PSDM:`,
            `1. Buka ${location.origin}/pengurus`,
            `2. Pilih “Kepala Bidang ${kepala.bidang}”`,
            `3. Tulis kode: ${baru}`,
            "",
            "Kodenya jangan dibagikan ke orang lain, ya.",
          ].join("\n")}
        />
      )}
    </li>
  );
}

/** Kode yang baru dibuat, dengan `pesan` yang siap dikirim ke orangnya. */
function KodeBaru({ kode, pesan, whatsapp }: { kode: string; pesan?: string; whatsapp?: string }) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <div role="status" className="gerak-[naik] flex w-full flex-col gap-2.5 rounded-tombol border-2 border-emas bg-lembut p-4">
      <p className="font-mono text-[clamp(18px,5.6vw,23px)] font-bold break-all select-all">{kode}</p>
      <p className="text-base">Kode ini hanya tampil sekali, jadi salin sekarang.</p>
      <span className="flex flex-wrap gap-2.5">
        {whatsapp && pesan && <TautanWa tujuan={pesanWa(whatsapp, pesan)}>Kirim lewat WhatsApp</TautanWa>}
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(pesan ?? kode).then(() => setTersalin(true), () => setTersalin(false))}
          className={whatsapp ? TOMBOL_BIASA : TOMBOL_UTAMA}
        >
          {tersalin ? "Tersalin" : whatsapp ? "Salin pesan" : pesan ? "Salin undangan" : "Salin kode"}
        </button>
      </span>
    </div>
  );
}
