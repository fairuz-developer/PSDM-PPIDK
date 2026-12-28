# Website PSDM PPIDK Timtengka

Website Direktorat Kaderisasi dan Pengembangan SDM (PSDM), PPIDK Timtengka 2026/2027.

Jadwal harian ditambahkan langsung di halaman Kalender (lihat [Menambah jadwal lewat website](#menambah-jadwal-lewat-website)). Isi lainnya ada di folder `content`, dan kamu bisa mengubahnya tanpa menyentuh kode:

| Berkas | Isinya |
|---|---|
| `content/proker.json` | Proker dan jadwalnya. Kalender dibuat otomatis dari sini. |
| `content/jenis-acara.json` | Pilihan jenis acara, misalnya Rapat atau Seremoni |
| `content/dokumentasi.json` | Ringkasan, foto, dan materi dari proker yang sudah berjalan |
| `content/struktur.json` | Pengurus, foto, tugas, dan nomor WhatsApp kepala bidang |
| `content/bidang.json` | Nama, warna, deskripsi, dan tupoksi tiap bidang |
| `content/tentang.json` | Deskripsi direktorat, profil PPIDK Timtengka, visi, misi, dan program unggulan |
| `content/situs.json` | Nama, tagline, tulisan sambutan, logo, warna utama, dan kontak |

Tulisan di dalam kurung siku, misalnya `[Nama anggota 1]`, adalah tempat yang belum diisi.

## Menjalankan di komputer

1. Pasang [Node.js](https://nodejs.org) versi 20.9 atau lebih baru.
2. Unduh repo ini, lalu buka terminal di foldernya.
3. Pasang kebutuhannya. Cukup sekali di awal:

   ```bash
   npm install
   ```

4. Jalankan situsnya:

   ```bash
   npm run dev
   ```

5. Buka http://localhost:3000. Perubahan di folder `content` langsung terlihat di sana.

## Menambah jadwal lewat website

Sekretaris dan anggota perlu punya akun dulu. Mendaftarnya cukup sekali:

1. Minta **kode bidang** ke Direktur.
2. Buka halaman **Ruang Pengurus** (`/pengurus`), lalu pilih **Daftar baru**.
3. Isi bidang, jabatan, nama, dan kode bidang, lalu buat **kode pribadi**. Setelah itu kamu langsung masuk, dan browser itu mengingatmu selama 30 hari.

**Kepala Bidang** tidak perlu mendaftar. Di **Masuk sebagai**, pilih "Kepala Bidang" dan nama bidangnya, lalu tulis kode dari Direktur.

Untuk menambah jadwal, buka halaman **Kalender**, pilih **Tambah jadwal**, isi formulirnya, lalu simpan. Jadwalnya langsung tampil untuk semua orang. Untuk mengubah atau menghapus, buka jadwalnya di kalender, lalu pilih **Ubah** atau **Hapus**.

| Jabatan | Jadwal yang bisa ditambah | Jadwal yang bisa diubah dan dihapus |
|---|---|---|
| Anggota Bidang | Bidangnya sendiri | Yang ia tambahkan sendiri |
| Kepala dan Sekretaris Bidang | Bidangnya sendiri | Semua jadwal bidangnya |
| Direktur | Semua | Semua |

### Mengelola pengurus

Direktur masuk di **Ruang Pengurus** dengan kode Direktur. Di sana Direktur bisa:

- **Menentukan kode setiap Kepala Bidang**, lalu mengirimnya lewat WhatsApp. Kodenya minimal 8 karakter dan ada hurufnya. Namanya diambil dari `struktur.json`. Kalau Kepala Bidang berganti, ubah dulu namanya di berkas itu, lalu buat kode baru.
- **Membuat kode bidang** dan menyalin undangannya. Kode hanya tampil sekali. Kalau bocor, pilih **Ganti kode**: kode lama tidak bisa dipakai mendaftar lagi, dan akun yang sudah ada tetap jalan.
- **Memeriksa akun yang terdaftar.** Siapa pun yang punya kode bidang bisa memilih jabatannya sendiri, dengan satu Kepala Bidang di tiap bidang. Kalau ada yang keliru, ubah jabatannya atau hapus akunnya. Jadwal yang pernah ia buat tetap ada.
- **Mengganti kode pribadi** pengurus yang lupa. Kirim kode barunya ke orangnya.

Nama pengurus yang terdaftar hanya bisa dilihat Direktur.

**Kalau Direktur lupa kodenya:** buka proyek "PPIDK PSDM TIMTENGKA" di [Supabase](https://supabase.com/dashboard), pilih **SQL Editor**, lalu jalankan perintah ini. Hasilnya adalah kode Direktur yang baru.

```sql
select rahasia.ganti_kode('direktur');
```

**Kalau penyimpanannya terjeda:** paket gratis Supabase menjeda proyek yang sepi selama tujuh hari, dan mengirim email peringatan ke pemilik proyek sebelumnya. Kalau terjadi, buka proyeknya di Supabase, lalu pilih **Resume project**. Jadwalnya tidak hilang.

Jadwal dan akun dari sini disimpan di Supabase, bukan di repo ini. Skema dan aturan aksesnya ada di `supabase/migrations`. Jadwal yang ditulis di `proker.json` hanya bisa diubah di berkasnya.

## Menambah proker

Pakai cara ini untuk program kerja yang punya penanggung jawab, beberapa pertemuan, atau dokumentasi.

Buka `content/proker.json`, salin satu proker dari `{` sampai `}`, tempel di bawahnya, lalu ubah isinya. Beri koma di antara dua proker.

```json
{
  "id": "bedah-buku",
  "nama": "Bedah Buku Kader",
  "bidang": "kaderisasi",
  "jenis": "diskusi",
  "deskripsi": "Diskusi buku bulanan untuk kader baru.",
  "tanggalMulai": "2027-02-19",
  "tanggalSelesai": "2027-02-19",
  "jam": "19:00-21:00",
  "tempat": "Zoom (link di grup)",
  "status": "rencana",
  "pic": ["fathan"]
}
```

Setelah situsnya di-deploy, proker itu muncul di kalender, di halaman bidangnya, dan di kartu pengurus yang menjadi PIC.

- **`id`** harus berbeda dari proker lain. Pakai huruf kecil dan tanda hubung.
- **`bidang`** diisi `kaderisasi`, `kompetensi-karir`, atau `event-komunitas`.
- **`jenis`** diisi salah satu `id` di `content/jenis-acara.json`, misalnya `diskusi`. Boleh dihapus.
- **`tanggalMulai` dan `tanggalSelesai`** ditulis tahun-bulan-tanggal. Kalau tanggalnya belum ada, hapus kedua baris itu beserta `jam`. Proker akan tampil sebagai "Jadwal menyusul" di halaman bidang dan tidak masuk kalender.
- **`jam`** memakai waktu Kairo dan boleh dihapus. Situs menulis UTC+2 atau UTC+3 sesuai tanggalnya, dan menambahkan jam setempat untuk pengunjung di zona waktu lain.
- **`tempat`** boleh berupa tulisan atau link. Situs ini bisa dibuka siapa saja, jadi jangan menaruh link Zoom acara internal.
- **`status`** diisi `rencana`, `berjalan`, atau `selesai`. Status tidak berubah sendiri.
- **`pic`** berisi `id` pengurus dari `struktur.json`. Boleh lebih dari satu: `["najwa", "kom-1"]`.
- **`contoh`** menandai data contoh. Hapus baris ini kalau datanya sudah asli. Selama baris ini ada, acara yang disimpan pengunjung ke kalendernya diberi tanda "(belum pasti)".

Untuk proker dengan beberapa pertemuan, tambahkan `sesi`. Kalender hanya menandai tanggal pertemuannya, bukan seluruh rentangnya:

```json
"sesi": [
  { "tanggal": "2027-01-16", "judul": "Pertemuan 1" },
  { "tanggal": "2027-01-30", "judul": "Pertemuan 2" }
]
```

Tombol "Simpan ke kalendermu" muncul sendiri di setiap proker yang bertanggal dan belum lewat. Kalau `jam` hanya berisi jam mulai, acaranya disimpan dengan lama satu jam. Acara yang sudah disimpan pengunjung tidak ikut berubah kalau kamu mengganti jadwalnya, jadi umumkan perubahannya di grup.

## Menambah dokumentasi

Setelah proker selesai, ubah `status`-nya menjadi `selesai` di `proker.json`, lalu tambahkan satu blok di `content/dokumentasi.json`:

```json
{
  "proker": "bedah-buku",
  "ringkasan": "Diskusi diikuti 25 kader dari enam negara.",
  "foto": [
    { "berkas": "/foto/kegiatan/bedah-buku-1.jpg", "keterangan": "Peserta berdiskusi lewat Zoom" }
  ],
  "materi": [
    { "nama": "Slide", "tautan": "https://drive.google.com/..." }
  ]
}
```

- **`proker`** diisi `id` dari `proker.json`. Nama, bidang, dan tanggalnya diambil dari sana.
- **`tanggal`** ditambahkan kalau prokernya punya beberapa pertemuan, misalnya `"tanggal": "2027-01-30"`. Tulis satu blok untuk tiap pertemuan.
- **`ringkasan`** boleh lebih dari satu paragraf. Pisahkan paragrafnya dengan `\n\n`.
- **`foto`** disimpan di `public/foto/kegiatan`. Kecilkan dulu sampai lebarnya sekitar 1600 piksel. `keterangan` wajib diisi karena dibacakan kepada pengunjung tunanetra.
- **`materi`** berisi link, atau berkas di folder `public`, misalnya `/materi/slide.pdf`.
- **`foto` dan `materi`** boleh dihapus kalau tidak ada.

Halaman ini dan repo ini bisa dibuka siapa saja. Minta izin peserta sebelum memasang foto mereka, dan pastikan materinya memang boleh dibagikan.

## Menambah pengurus dan tugasnya

Buka `content/struktur.json`, lalu ganti salah satu `[Nama anggota ...]` atau salin satu blok pengurus.

```json
{
  "id": "nama-panggilan",
  "nama": "Nama Lengkap",
  "jabatan": "Anggota",
  "bidang": "event-komunitas",
  "asalPPI": "PPI Turki",
  "foto": "/foto/nama-panggilan.jpg",
  "tugas": ["Tugas pertama", "Tugas kedua"]
}
```

- **Foto:** simpan berkasnya di `public/foto`, lalu tulis `/foto/nama-berkas.jpg`. Kosongkan (`""`) kalau belum ada.
- **`whatsapp`** (boleh dihapus) ditulis dengan kode negara, misalnya `"+62 812-3456-7890"`. Kalau Kepala Bidang punya nomor, tombol untuk menghubunginya muncul di Beranda, di halaman bidangnya, dan di Struktur. Situs dan repo ini terbuka untuk umum, jadi minta izin pemilik nomornya dulu. Pesan pembukanya bisa diubah di `src/lib/whatsapp.ts`.
- **Proker yang dipegang** tidak ditulis di sini. Daftarnya diambil dari `pic` di `proker.json`.
- **`id`** yang sudah dipakai di `pic` harus ikut diganti di `proker.json` kalau kamu mengubahnya.
- **`tugasDraf`** menampilkan label "Draf". Hapus baris ini kalau tugasnya sudah final.
- Tugas Kepala Bidang diambil dari tupoksi di booklet. Kalau `tupoksi` di `content/bidang.json` berubah, ubah juga `tugas` di sini.
- Harus ada tepat satu `Direktur`, dan tepat satu `Kepala Bidang` di setiap bidang.

## Mengganti logo dan warna

- **Logo:** simpan berkasnya di folder `public`, lalu tulis namanya di `logo` dalam `content/situs.json`, misalnya `/logo.png`.
- **Warna situs:** ubah tiga kolom ini di `content/situs.json`. Warna bawaannya mengikuti booklet PPIDK Timtengka 2026/2027.
  - `warnaUtama`: cokelat tua untuk bilah menu, tombol, blok judul, dan tulisan.
  - `warnaSorotan`: emas untuk garis dan bingkai foto.
  - `warnaLatar`: warna pasir di belakang halaman.
- **Warna jadwal Direktur:** ubah `warnaDirektur` di `content/situs.json`.
- **Tulisan berjalan di Beranda:** ubah `sambutan` di `content/situs.json`.
- **Judul Beranda:** kalau `nama` di `content/situs.json` diganti, ganti juga `judulBeranda`, yaitu nama yang sama dipotong per baris.
- **Nama pendek bidang:** isi `namaPendek` di `content/bidang.json` kalau nama bidangnya panjang. Nama ini dipakai di tombol yang sempit.
- **Warna bidang:** ubah `warna` di `content/bidang.json`. Kalender, halaman bidang, dan bagan struktur ikut berubah.

Animasi halaman diatur di bagian "Gerak" di `src/app/globals.css`. Lama geraknya ada di `--lama`. Efek 3D ada di bagian "Tiga dimensi" di berkas yang sama: `--tebal` mengatur tebal tombol dan kartu, `--sudut` mengatur seberapa miring kartu mengikuti kursor. Pengunjung yang mengaktifkan "kurangi gerakan" di perangkatnya otomatis melihat halaman tanpa animasi.

## Mengubah jenis acara dan bidang

- **Jenis acara:** ubah atau tambah baris di `content/jenis-acara.json`. `nama` boleh diganti kapan saja. `id` yang sudah dipakai jangan diganti, karena jadwal yang tersimpan memakainya.
- **Bidang baru:** setelah ditambahkan di `content/bidang.json`, buatkan kodenya di halaman Ruang Pengurus. `slug` bidang yang sudah punya jadwal jangan diganti.

## Memeriksa isi

```bash
npm run cek
```

Perintah ini mencari koma yang kurang, tanggal yang salah, atau id yang tidak cocok, lalu menyebut berkas dan nomor barisnya. Pemeriksaan yang sama berjalan otomatis setiap kali situs di-deploy. Kalau ada yang salah, deploy berhenti dan situs yang sudah online tidak berubah.

## Deploy ke Vercel

1. Masuk ke [vercel.com](https://vercel.com) dengan akun GitHub.
2. Pilih **Add New**, lalu **Project**, dan impor repo `PSDM-PPIDK`.
3. Biarkan semua pengaturan apa adanya, lalu pilih **Deploy**.

Setelah itu, setiap perubahan di cabang `main` otomatis tayang. Kamu juga bisa mengubah isi tanpa komputer: buka berkas di folder `content` lewat GitHub, pilih ikon pensil, ubah isinya, lalu **Commit changes**.

## Catatan

Folder `desain` berisi rancangan tampilan awal. Situs tidak memakainya.
