# Website PSDM PPIDK Timtengka

Website Direktorat Kaderisasi dan Pengembangan SDM (PSDM), PPIDK Timtengka, periode 2026/2027.

## Status

Repo ini baru berisi rancangan tampilan di folder `desain/`. Kode website (Next.js, TypeScript, Tailwind CSS) menyusul setelah rancangan dan struktur datanya disetujui.

## Isi folder `desain/`

| Berkas | Isi |
| --- | --- |
| `Main.dc.html` | Beranda |
| `Kalender.dc.html` | Kalender PSDM: tampilan bulan dan daftar, saringan per bidang, detail proker |
| `BidangKaderisasi.dc.html`, `BidangKompetensi.dc.html`, `BidangEvent.dc.html` | Halaman tiap bidang |
| `Struktur.dc.html` | Bagan pengurus dengan panel tugas dan proker |
| `Tentang.dc.html` | Visi misi, fokus direktorat, dan program unggulan |
| `KalenderHP.dc.html`, `BerandaHP.dc.html` | Tampilan di HP |
| `Kepala`, `Kaki`, `DetailProker`, `Gerbang`, `Lanskap` (`.dc.html`) | Bagian yang dipakai bersama |
| `psdm.js` | Data contoh: bidang, proker, dan pengurus |
| `canvas.json` | Susunan bingkai di kanvas |

Berkas `.dc.html` adalah sumber untuk kanvas desain Claude. Berkas ini tidak tampil benar kalau dibuka langsung di browser karena butuh `support.js` dari kanvas itu.

## Data yang masih contoh

- Semua tanggal, jam, dan tempat proker
- Nama proker di bidang Kaderisasi serta Event dan Komunitas
- Tagline, deskripsi bidang, dan tugas pengurus (masih draf)
- Tulisan dalam kurung siku, misalnya `[Nama anggota 1]`, serta logo dan foto
