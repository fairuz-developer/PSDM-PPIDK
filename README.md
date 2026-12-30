# Website PSDM PPIDK Timtengka

Website Direktorat Kaderisasi dan Pengembangan SDM (PSDM), PPIDK Timtengka 2026/2027.

Jadwal harian ditambahkan langsung di halaman Kalender (lihat [Menambah jadwal lewat website](#menambah-jadwal-lewat-website)). Isi lainnya ada di folder `content`, dan kamu bisa mengubahnya tanpa menyentuh kode:

| Berkas | Isinya |
|---|---|
| `content/proker.json` | Proker dan jadwalnya. Kalender dibuat otomatis dari sini. |
| `content/jenis-acara.json` | Pilihan jenis acara, misalnya Rapat atau Seremoni |
| `content/dokumentasi.json` | Dokumentasi yang ditulis lewat berkas. Biasanya cukup diunggah lewat website. |
| `content/struktur.json` | Direktur dan Kepala Bidang beserta tugas dan nomor WhatsApp. Nama, foto, dan asal PPI diubah lewat website. |
| `content/panduan.json` | Teks ajakan tur, isi tur, penjelasan tombol "?", dan tutorial langkah demi langkah |
| `content/bidang.json` | Nama, warna, deskripsi, dan tupoksi tiap bidang |
| `content/tentang.json` | Deskripsi direktorat, profil PPIDK Timtengka, visi, misi, dan program unggulan |
| `content/situs.json` | Nama, tagline, tulisan sambutan, logo, warna utama, kontak, dan jam negara pengurus |

Tugas, proker baru, dokumentasi, laporan, data anggota, dan pengumuman tidak ditulis di berkas. Semuanya dikelola lewat [Ruang Pengurus](#ruang-pengurus).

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

Buka halaman **Kalender**, lalu pilih **Tambah jadwal**. Untuk mengubah atau menghapus, buka jadwalnya, lalu pilih **Ubah** atau **Hapus**. Yang belum masuk diminta memilih perannya dulu:

| Masuk sebagai | Yang diisi |
|---|---|
| Direktur | Kode Direktur |
| Badan Pengurus Harian | Nama dan kode BPH |
| Kepala Bidang | Bidang dan kode bidang |
| Sekretaris Bidang | Bidang dan kode bidang, sama dengan Kepala Bidangnya |
| Anggota Bidang | Bidang dan nama, tanpa kode |

Tidak ada pendaftaran. Setelah masuk, browser itu mengingat orangnya selama 30 hari.

Semua yang masuk boleh menambah, mengubah, dan menghapus jadwal mana pun, termasuk proker dari `proker.json`. Perubahannya langsung tampil untuk semua orang.

Karena Anggota masuk tanpa kode, siapa pun yang membuka situs ini bisa ikut mengubah kalender. Sebagai pengaman, setiap perubahan dicatat selama 90 hari di Ruang Pengurus, halaman **Kabar**, lengkap dengan siapa yang mengubahnya. Pilih **Kembalikan** di sana kalau ada yang keliru.

### Kode masuk

Direktur melihat semua kode di Ruang Pengurus, halaman **Kode masuk**. Dari sana kodenya bisa dikirim lewat WhatsApp, disalin, atau diganti. Kalau kode diganti, yang masuk dengan kode lama langsung keluar.

Kode Direktur sendiri disimpan teracak, jadi tidak bisa ditampilkan, hanya bisa diganti. Jangan menulis kode apa pun di repo ini, karena repo ini terbuka untuk umum.

**Kalau Direktur lupa kodenya:** buka proyek "PPIDK PSDM TIMTENGKA" di [Supabase](https://supabase.com/dashboard), pilih **SQL Editor**, lalu jalankan perintah ini. Hasilnya adalah kode Direktur yang baru.

```sql
select rahasia.ganti_kode('direktur');
```

**Kalau penyimpanannya terjeda:** paket gratis Supabase menjeda proyek yang sepi selama tujuh hari, dan mengirim email peringatan ke pemilik proyek sebelumnya. Kalau terjadi, buka proyeknya di Supabase, lalu pilih **Resume project**. Jadwalnya tidak hilang.

Jadwal, kode, dan catatan perubahan disimpan di Supabase, bukan di repo ini. Skema dan aturan aksesnya ada di `supabase/migrations`.

## Ruang Pengurus

Ruang kerja pengurus ada di `/pengurus`. Cara masuknya sama dengan kalender. Tutorial bergerak untuk setiap fitur ada di halaman **Panduan** (`/panduan`). Semua halaman ada di **Semua menu**, dan yang terlihat mengikuti jabatan:

| Halaman | Direktur | Kepala dan Sekretaris Bidang | Anggota Bidang | BPH |
|---|---|---|---|---|
| **Dashboard, Kabar** | Semua bidang | Bidangnya | Bidangnya | Semua bidang |
| **Tugas** | Memberi tugas dan menyetujui | Membagi tugas dan menyetujui | Mengirim progres | Melihat |
| **Proker** | Menambah, mengubah, menghapus semua | Milik bidangnya | Milik bidangnya, tanpa kendala | Melihat |
| **Struktur** | Mengubah semua | Mengubah bidangnya, menambah dan menghapus anggota | Mengubah nama, foto, dan asal PPI di bidangnya | Melihat |
| **Dokumentasi** | Mengunggah untuk semua | Mengunggah untuk bidangnya | Mengunggah untuk bidangnya | Melihat |
| **Laporan** | Memeriksa dan menyetujui | Menulis dan mengajukan | Tidak ada | Melihat yang disetujui |
| **Instruksi** | Memberi | Menerima dan melaporkan | Tidak ada | Melihat |
| **Persetujuan** | Menyetujui, minta revisi, menolak | Mengajukan | Tidak ada | Melihat yang disetujui |
| **Kendala** | Menanggapi | Melaporkan | Tidak ada | Melihat |
| **Keputusan** | Mencatat | Melihat | Melihat yang dibagikan | Melihat |
| **Rapat, Arsip dokumen, SOP, Lintas bidang, Kegiatan** | Semua | Mengelola milik bidangnya | Melihat yang dibagikan | Melihat |
| **Keuangan** | Anggaran dan pemeriksaan | Mencatat milik bidangnya | Tidak ada | Melihat |
| **Kinerja dan analitik** | Semua bidang | Bidangnya | Tidak ada | Semua bidang |
| **Anggota, Regenerasi** | Semua bidang | Bidangnya | Tidak ada | Tidak ada |
| **Modul khusus bidang** | Semua | Milik bidangnya | Hanya tahap kaderisasi, serta komunitas dan peluang yang dibagikan | Sebagian |
| **Masukan anonim** | Ada | Tidak ada | Tidak ada | Tidak ada |
| **Kode masuk, Sistem** | Ada | Tidak ada | Tidak ada | Tidak ada |

**Administrator** hanya mengurus akun dan sistem: kode masuk bidang dan BPH, daftar yang sedang masuk, dan catatan aktivitas. Administrator tidak bisa membuka laporan, keuangan, atau data anggota. Perannya baru bisa dipakai setelah Direktur membuat kodenya di halaman **Kode masuk**.

Alur tugas: Belum dimulai, Sedang dikerjakan, Menunggu persetujuan, lalu Revisi atau Selesai. Hanya pemberi tugas yang bisa menetapkan Revisi dan Selesai.

- **Siapa pun bisa masuk sebagai Anggota**, karena Anggota tidak memakai kode. Jangan menulis hal rahasia di tugas anggota, progres proker, atau pengumuman. Kontak anggota, laporan, dan kendala proker tidak dikirim ke Anggota.
- **Struktur** diubah langsung di halaman Struktur, lewat **Ubah** atau **Tambah anggota**. Yang tampil hanya nama, jabatan, asal PPI, dan foto. Setiap perubahan dicatat di halaman Kabar dan bisa dikembalikan. Orang yang didaftarkan lewat Database anggota baru tampil kalau "Tampilkan nama" dicentang.
- **Foto profil** di Dashboard memakai data yang sama dengan halaman Struktur, jadi cukup diunggah sekali. Anggota dikenali dari namanya saat masuk, atau diminta memilih namanya sekali. BPH dan Administrator tidak ada di Struktur, jadi tampil sebagai huruf awal namanya.
- **Nama saat masuk** sebaiknya sama dengan nama di Database anggota, supaya tugasnya dikenali.
- **Proker** dari `proker.json` otomatis ada di halaman Proker. Di sana proker bisa ditambah, diubah, dan dihapus, dan setiap proker mencatat siapa yang mengubah atau menghapusnya. Yang dihapus bisa dikembalikan dari bagian bawah halaman itu.
- **Yang dibagikan ke anggota** (lewat centang di formulir) harus dianggap terbuka untuk umum.
- **Lampiran** bisa berupa tautan atau berkas. Batasnya 10 MB per berkas dan 200 MB untuk semuanya. Berkas yang lebih besar simpan di Google Drive, lalu tempel tautannya. Di **Arsip dokumen**, tombol **Unggah berkas** mengisi judul dan jenisnya dari nama berkas.
- **Laporan, notulensi, dan sertifikat** bisa diunduh sebagai PDF.
- **Isian setiap modul** diatur di `src/lib/modul.ts`, dan hak aksesnya di tabel `rahasia.jenis` di database.

### Halaman untuk pelajar

Empat halaman ini terbuka tanpa masuk. Isinya datang dari Ruang Pengurus:

| Halaman | Isinya |
|---|---|
| `/kegiatan` | Pendaftaran kegiatan dan survei kepuasan, kalau keduanya dibuka di formulir kegiatan |
| `/peluang` | Beasiswa, magang, dan lowongan yang dibagikan |
| `/masukan` | Kritik dan saran tanpa nama. Hanya Direktur yang membacanya. |
| `/sertifikat` | Memeriksa keaslian sertifikat lewat nomornya |

## Menambah proker

Pakai cara ini untuk program kerja yang punya penanggung jawab atau dokumentasi.

Kalau sebuah proker pernah diubah lewat kalender, nama, bidang, jenis, tanggal, jam, tempat, dan deskripsinya mengikuti kalender, bukan berkas ini. Ubah lagi lewat kalender, atau kembalikan perubahannya di Ruang Pengurus, halaman Kabar.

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
- **`tanggalMulai` dan `tanggalSelesai`** ditulis tahun-bulan-tanggal. Kalau tanggalnya belum ada, hapus kedua baris itu beserta `jam`. Proker akan tampil sebagai "Jadwal menyusul" di halaman bidang dan di bawah kalender, dan tanggalnya bisa diisi dari sana.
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

Buka halaman **Dokumentasi**, lalu pilih **Unggah dokumentasi**. Pilih fotonya, tulis nama kegiatannya, lalu **Unggah**. Bidangnya mengikuti yang masuk, dan fotonya dikecilkan sendiri.

Cara lewat berkas masih bisa dipakai, misalnya untuk menyertakan materi. Setelah proker selesai, ubah `status`-nya menjadi `selesai` di `proker.json`, lalu tambahkan satu blok di `content/dokumentasi.json`:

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

Nama, foto, dan asal PPI diubah lewat website, di halaman **Struktur**. Yang diisi di sana dipakai lebih dulu daripada berkas ini.

Cara di bawah ini untuk tugas dan nomor WhatsApp, atau untuk pengurus yang ditulis di berkas. Buka `content/struktur.json`, lalu ubah atau salin satu blok pengurus.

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
- **`asalPPI`** menentukan letak pengurus di peta. Tulis nama negaranya, misalnya `"PPMI Mesir"` atau `"PPI Turki"`.
- **Proker yang dipegang** tidak ditulis di sini. Daftarnya diambil dari `pic` di `proker.json`.
- **`id`** yang sudah dipakai di `pic` harus ikut diganti di `proker.json` kalau kamu mengubahnya.
- **`tugasDraf`** menampilkan label "Draf". Hapus baris ini kalau tugasnya sudah final.
- Tugas Kepala Bidang diambil dari tupoksi di booklet. Kalau `tupoksi` di `content/bidang.json` berubah, ubah juga `tugas` di sini.
- Harus ada tepat satu `Direktur`, dan tepat satu `Kepala Bidang` di setiap bidang.

## Peta sebaran pengurus

Peta di `/peta` dan di Beranda dihitung otomatis dari asal PPI di data struktur, termasuk yang diubah lewat website. Tidak ada data peta yang perlu diisi. Tambah pengurus dari negara baru, dan penandanya langsung muncul.

Kalau nama negaranya tidak dikenali, jumlah pengurus yang belum masuk peta ditulis di daftar negaranya sampai asal PPI-nya diperbaiki. Nama negara yang dikenali ada di `src/lib/negara.ts`. Gambar petanya (`src/lib/peta.json`) sudah jadi dan tersimpan di repo, tanpa layanan peta dari luar. Untuk membuatnya ulang, jalankan `npm run peta`.

## Mengubah tur dan panduan

Semua teksnya ada di `content/panduan.json`:

- **`ajakan`**: kotak "Mau lihat cara pakai website ini?" yang muncul saat pertama kali membuka website.
- **`tur`**: enam langkah tur. Ubah `judul` dan `isi`.
- **`fitur`**: penjelasan di tombol "?" dan di kartu halaman Panduan. Ubah `nama` dan `penjelasan`.
- **`langkahDemiLangkah`**: tutorial untuk pengurus.

Teksnya bebas diganti, tetapi `id` dan jumlah langkahnya jangan diubah, karena animasinya mengikuti itu. Pengunjung yang sudah menyelesaikan atau melewati tur tidak ditawari lagi. Turnya bisa diulang dari tombol **Ulangi tur** di halaman Panduan.

## Mengganti logo dan warna

- **Logo:** simpan berkasnya di folder `public`, lalu tulis namanya di `logo` dalam `content/situs.json`, misalnya `/logo.png`.
- **Warna situs:** ubah tiga kolom ini di `content/situs.json`. Warna bawaannya mengikuti booklet PPIDK Timtengka 2026/2027.
  - `warnaUtama`: cokelat tua untuk bilah menu, tombol, blok judul, dan tulisan.
  - `warnaSorotan`: emas untuk garis dan bingkai foto.
  - `warnaLatar`: warna pasir di belakang halaman.
- **Warna jadwal Direktur dan BPH:** ubah `warnaDirektur` dan `warnaBph` di `content/situs.json`.
- **Tulisan berjalan di Beranda:** ubah `sambutan` di `content/situs.json`.
- **Jam negara di Beranda:** ubah `jamNegara` di `content/situs.json`. `zona` ditulis seperti `Africa/Cairo`.
- **Panel angka di Beranda** (pengurus, negara, bidang, proker) menghitung sendiri dari data struktur dan proker, jadi tidak perlu diisi.
- **Judul Beranda:** kalau `nama` di `content/situs.json` diganti, ganti juga `judulBeranda`, yaitu nama yang sama dipotong per baris.
- **Nama pendek bidang:** isi `namaPendek` di `content/bidang.json` kalau nama bidangnya panjang. Nama ini dipakai di tombol yang sempit.
- **Warna bidang:** ubah `warna` di `content/bidang.json`. Kalender, halaman bidang, peta, dan bagan struktur ikut berubah.

Animasi halaman diatur di bagian "Gerak" di `src/app/globals.css`. Lama geraknya ada di `--lama`. Penanda peta, tur, dan demo memakai Framer Motion (paket `motion`), yang dimuat lewat `src/components/Gerak.tsx`. Kesan 3D ada di bagian "Kesan tiga dimensi" di berkas yang sama: `--tebal` mengatur tebal tombol dan kartu. Jangan memakai `perspective`, `rotateX`, atau `rotateY`, karena di Safari kartunya terpotong. Hiasan bintang emas di pojok halaman ada di `src/components/Girih.tsx`, dan pergantian halaman yang halus ada di `src/app/template.tsx`. Pengunjung yang mengaktifkan "kurangi gerakan" di perangkatnya otomatis melihat halaman tanpa animasi.

## Mengubah jenis acara dan bidang

- **Jenis acara:** ubah atau tambah baris di `content/jenis-acara.json`. `nama` boleh diganti kapan saja. `id` yang sudah dipakai jangan diganti, karena jadwal yang tersimpan memakainya.
- **Bidang baru:** setelah ditambahkan di `content/bidang.json`, buatkan kodenya di Ruang Pengurus, halaman Kode masuk. `slug` bidang yang sudah punya jadwal jangan diganti.

## Aplikasi Android

Halaman **Unduh aplikasi** (`/unduh`) menyediakan `public/psdm-timtengka.apk`. Aplikasinya membuka website ini, jadi tidak perlu dibuat ulang saat isi website berubah. Buat ulang hanya kalau nama, ikon, atau alamat websitenya diganti.

Kodenya ada di `aplikasi-android`, dan perintah pembuatnya di `aplikasi-android/bangun.sh`. Aplikasi baru harus ditandatangani dengan kunci yang sama supaya bisa menimpa yang lama. Simpan kuncinya di tempat aman, dan jangan pernah menaruhnya di repo ini.

Mulai 2027, Google mewajibkan pembuat aplikasi di luar Play Store mendaftar. Ada akun gratis tanpa KTP untuk paling banyak 50 perangkat di [Android Developer Console](https://developer.android.com/developer-verification/guides/faq). HP yang menolak APK tetap bisa memasang website ini lewat menu Chrome, **Tambahkan ke layar utama**.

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
