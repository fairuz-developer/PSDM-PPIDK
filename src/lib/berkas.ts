import { panggil, type Galat } from "./jadwal";

// Lampiran dikirim sepotong demi sepotong. Batasnya diperiksa lagi di database.
const POTONG = 360_000;
const MAKS = 10 * 1024 * 1024;
export const JENIS_BERKAS = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.jpg,.jpeg,.png,.webp";
const LAMA = 60_000;

export type Berkas = { id: string; nama: string; ukuran: number; dibuat: string; pembuat: { peran?: string; asal?: string; nama?: string } };
/** Tempat lampirannya: satu data, tugas, atau laporan. */
export type Tempat = { data: string } | { tugas: string } | { laporan: string };

const jadiBase64 = (potongan: Blob) =>
  new Promise<string>((ok, gagal) => {
    const baca = new FileReader();
    baca.onload = () => ok((baca.result as string).split(",")[1]);
    baca.onerror = () => gagal(baca.error);
    baca.readAsDataURL(potongan);
  });

/** Hasilnya kode galat, atau kosong kalau berhasil. `onMaju` menerima persen yang sudah terkirim. */
export async function kirimBerkas(token: string, ke: Tempat, berkas: File, onMaju: (persen: number) => void): Promise<Galat | undefined> {
  if (!berkas.size || berkas.size > MAKS) return "berkas-salah";
  const mulai = await panggil<{ id: string }>("mulai_berkas", { p_token: token, p_ke: ke, p_nama: berkas.name.slice(-160), p_ukuran: berkas.size });
  if (mulai.galat) return mulai.galat;
  for (let urut = 0; urut * POTONG < berkas.size; urut++) {
    const isi = { p_token: token, p_id: mulai.id, p_urut: urut, p_isi: await jadiBase64(berkas.slice(urut * POTONG, (urut + 1) * POTONG)) };
    let hasil = await panggil("kirim_berkas", isi, LAMA);
    // Sinyal yang putus sebentar tidak membatalkan seluruh kiriman.
    if (hasil.galat === "koneksi") hasil = await panggil("kirim_berkas", isi, LAMA);
    if (hasil.galat) return hasil.galat;
    onMaju(Math.min(100, Math.round((((urut + 1) * POTONG) / berkas.size) * 100)));
  }
}

export async function unduhBerkas(token: string, b: Berkas): Promise<Galat | undefined> {
  const potongan: Uint8Array<ArrayBuffer>[] = [];
  for (let urut = 0; ; urut++) {
    const hasil = await panggil<{ isi: string; lanjut: boolean }>("ambil_berkas", { p_token: token, p_id: b.id, p_urut: urut }, LAMA);
    if (hasil.galat) return hasil.galat;
    potongan.push(Uint8Array.from(atob(hasil.isi), (h) => h.charCodeAt(0)));
    if (!hasil.lanjut) break;
  }
  await simpanBerkas(new Blob(potongan, { type: "application/octet-stream" }), b.nama);
}

/** Ada kalau websitenya dibuka dari aplikasi Android, yang tidak mengenal unduhan dari dalam halaman. */
type Aplikasi = { mulai: () => void; tambah: (base64: string) => void; selesai: (nama: string, jenis: string) => void };

export async function simpanBerkas(isi: Blob, nama: string) {
  const aplikasi = (window as { PsdmAplikasi?: Aplikasi }).PsdmAplikasi;
  if (aplikasi) {
    aplikasi.mulai();
    for (let i = 0; i < isi.size; i += POTONG) aplikasi.tambah(await jadiBase64(isi.slice(i, i + POTONG)));
    return aplikasi.selesai(nama, isi.type);
  }
  const alamat = URL.createObjectURL(isi);
  const a = document.createElement("a");
  a.href = alamat;
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(alamat), 30_000);
}

export const tulisUkuran = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`);

/** Tabel untuk Excel atau Google Sheets. */
export function unduhTabel(nama: string, baris: (string | number | null | undefined)[][]) {
  // Tanda di depan rumus dimatikan, karena sebagian isinya ditulis pengunjung.
  const sel = (n: string | number | null | undefined) => `"${String(n ?? "").replace(/^([=+\-@\t\r])/, "'$1").replaceAll('"', '""')}"`;
  simpanBerkas(new Blob(["\ufeff" + baris.map((b) => b.map(sel).join(",")).join("\r\n")], { type: "text/csv" }), `${nama.replace(/[^\p{L}\p{N}]+/gu, "-")}.csv`);
}
