// Memeriksa semua berkas di folder content/ sebelum situs dijalankan atau di-deploy.
// Jalankan sendiri dengan: npm run cek
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KesalahanJson, bacaJson } from "./baca-json.mjs";

const AKAR = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const STATUS = ["rencana", "berjalan", "selesai"];
const IKON = ["tunas", "toga", "orang", "panji", "jembatan", "kalender", "bintang"];
const KERTAS = "#fcf9f1"; // warna tulisan di atas warna gelap

const masalah = [];

function muat(nama) {
  const berkas = `content/${nama}`;
  const lapor = (jalur, pesan) => masalah.push({ berkas, baris: barisDari(jalur), pesan });
  let baris = new Map();
  // Kolom yang belum ditulis tidak punya baris sendiri, jadi pakai baris induknya.
  function barisDari(jalur) {
    for (let j = jalur; ; j = j.slice(0, Math.max(0, j.lastIndexOf(".")))) {
      if (baris.has(j)) return baris.get(j);
      if (!j) return 1;
    }
  }
  try {
    const hasil = bacaJson(readFileSync(path.join(AKAR, berkas), "utf8"));
    baris = hasil.baris;
    return { nilai: hasil.nilai, lapor };
  } catch (e) {
    if (e instanceof KesalahanJson) masalah.push({ berkas, baris: e.baris, pesan: e.message });
    else masalah.push({ berkas, baris: 1, pesan: "Berkas ini tidak ditemukan atau tidak bisa dibaca." });
    return null;
  }
}

const objek = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
const adaTeks = (x) => typeof x === "string" && x.trim() !== "";

/** Memeriksa bentuk satu data: kolom wajib, kolom opsional, dan kolom yang salah eja. */
function periksaBentuk(data, jalur, lapor, { wajib = {}, opsional = {} }) {
  if (!objek(data)) {
    lapor(jalur, "Bagian ini harus diapit kurung kurawal { }.");
    return false;
  }
  const awalan = jalur ? `${jalur}.` : "";
  const semua = { ...wajib, ...opsional };
  for (const kunci of Object.keys(data)) {
    if (Object.hasOwn(semua, kunci)) continue;
    const mirip = Object.keys(semua).find((k) => !Object.hasOwn(data, k) && jarak(k.toLowerCase(), kunci.toLowerCase()) <= 2);
    lapor(awalan + kunci, `Kolom "${kunci}" tidak dikenal.${mirip ? ` Maksudmu "${mirip}"?` : ""}`);
  }
  for (const [kunci, periksa] of Object.entries(semua)) {
    if (!Object.hasOwn(data, kunci)) {
      if (Object.hasOwn(wajib, kunci)) lapor(jalur, `Kolom "${kunci}" belum ditulis.`);
      continue;
    }
    periksa(data[kunci], (pesan, anak = "") => lapor(awalan + kunci + anak, `Kolom "${kunci}": ${pesan}`), data);
  }
  return true;
}

function jarak(a, b) {
  let baris = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const baru = [i];
    for (let j = 1; j <= b.length; j++) {
      baru[j] = Math.min(baris[j] + 1, baru[j - 1] + 1, baris[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    baris = baru;
  }
  return baris[b.length];
}

const teks = (x, salah) => adaTeks(x) || salah("harus berisi tulisan di antara tanda kutip.");
const daftarTeks = (x, salah) => {
  if (!Array.isArray(x)) return salah("harus berupa daftar di antara kurung siku [ ].");
  x.forEach((t, i) => adaTeks(t) || salah("ada baris yang kosong atau tidak diapit tanda kutip.", `.${i}`));
};
const warna = (x, salah) =>
  /^#[0-9a-f]{6}$/i.test(x) || salah('harus berupa kode warna seperti "#56663A" (tanda # lalu enam huruf atau angka).');
/** Perbandingan terang dua warna. Tulisan mudah dibaca mulai dari 4,5. */
function kontras(a, b) {
  const terang = (w) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(w.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [terang(a), terang(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
const warnaGelap = (x, salah) => {
  if (warna(x, salah) === true && kontras(x, KERTAS) < 4.5) {
    salah(`warna ${x} terlalu muda, jadi tulisan putih di atasnya sulit dibaca. Pilih warna yang lebih gelap.`);
  }
};
const pilihan = (daftar) => (x, salah) =>
  daftar.includes(x) || salah(`isinya "${x}", padahal harus salah satu dari: ${daftar.join(", ")}.`);
/** Dipakai sebagai bagian alamat halaman. */
const kodeAlamat = (misal) => (x, salah) =>
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x) || salah(`hanya boleh huruf kecil, angka, dan tanda hubung, misalnya "${misal}".`);
/** Kode negara wajib, karena tautan wa.me tidak mengenali nomor yang diawali 0. */
const nomorWa = (x, salah) =>
  (/^\+[1-9][\d -]*$/.test(x) && /^\d{9,15}$/.test(x.replace(/\D/g, ""))) ||
  salah(`isinya "${x}", padahal harus memakai kode negara, misalnya "+62 812-3456-7890".`);
const tandaBenar = (x, salah) => typeof x === "boolean" || salah("harus true atau false, tanpa tanda kutip.");
const tanggal = (x, salah) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) return salah(`isinya "${x}", padahal harus TAHUN-BULAN-TANGGAL, misalnya "2027-01-16".`);
  const d = new Date(`${x}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== x) salah(`tanggal ${x} tidak ada di kalender.`);
};
const jam = (x, salah) =>
  /^([01]\d|2[0-3]):[0-5]\d(-([01]\d|2[0-3]):[0-5]\d)?$/.test(x) ||
  salah(`isinya "${x}", padahal harus seperti "19:00-21:00" atau "19:00".`);

/** Berkas di public/ harus ada, dan huruf besar kecilnya harus sama persis karena server Vercel membedakannya. */
const berkasPublik = (boleh) => (x, salah) => {
  if (x === "" && boleh === "boleh kosong") return;
  if (!adaTeks(x) || !x.startsWith("/")) return salah('harus diawali garis miring, misalnya "/foto/nama.jpg".');
  let folder = path.join(AKAR, "public");
  for (const bagian of x.slice(1).split("/")) {
    if (!existsSync(folder) || !readdirSync(folder).includes(bagian)) {
      return salah(`berkas public${x} tidak ditemukan. Cek nama dan huruf besar kecilnya.`);
    }
    folder = path.join(folder, bagian);
  }
};

/** Tautan "https://...", berkas di public/, atau isian sementara dalam kurung siku. */
const tautanAtauBerkas = (x, salah) => {
  if (typeof x === "string" && (/^https:\/\/\S+$/.test(x) || /^\[.*\]$/.test(x))) return;
  if (typeof x === "string" && x.startsWith("/")) return berkasPublik()(x, salah);
  salah('harus diawali "https://" atau garis miring untuk berkas di folder public, misalnya "/materi/slide.pdf".');
};

const daftarData = (hasil) => {
  if (!hasil) return [];
  if (Array.isArray(hasil.nilai)) return hasil.nilai;
  hasil.lapor("", "Isi berkas ini harus berupa daftar di antara kurung siku [ ].");
  return [];
};

function cekKembar(daftar, kunci, lapor) {
  const sudah = new Set();
  daftar.forEach((d, i) => {
    if (!objek(d) || !adaTeks(d[kunci])) return;
    if (sudah.has(d[kunci])) lapor(`${i}.${kunci}`, `Kolom "${kunci}": "${d[kunci]}" sudah dipakai. Setiap ${kunci} harus berbeda.`);
    sudah.add(d[kunci]);
  });
  return sudah;
}

const zonaWaktu = (x, salah) => {
  try {
    new Intl.DateTimeFormat("id", { timeZone: x });
  } catch {
    salah(`zona waktu "${x}" tidak dikenal. Contoh yang benar: "Africa/Cairo".`);
  }
};

const fSitus = muat("situs.json");
const fTentang = muat("tentang.json");
const fBidang = muat("bidang.json");
const fJenis = muat("jenis-acara.json");
const fProker = muat("proker.json");
const fDokumentasi = muat("dokumentasi.json");
const fStruktur = muat("struktur.json");

const bidang = daftarData(fBidang);
const proker = daftarData(fProker);
const jenisAcara = daftarData(fJenis);
const pengurus = daftarData(fStruktur);
const dokumentasi = daftarData(fDokumentasi);
const slugBidang = fBidang ? cekKembar(bidang, "slug", fBidang.lapor) : new Set();
const idPengurus = fStruktur ? cekKembar(pengurus, "id", fStruktur.lapor) : new Set();
const idJenis = fJenis ? cekKembar(jenisAcara, "id", fJenis.lapor) : new Set();
if (fProker) cekKembar(proker, "id", fProker.lapor);

const slugAda = (x, salah) => {
  if (fBidang && !slugBidang.has(x)) salah(`bidang "${x}" tidak ada di bidang.json. Pilihannya: ${[...slugBidang].join(", ")}.`);
};

if (fSitus) {
  periksaBentuk(fSitus.nilai, "", fSitus.lapor, {
    wajib: {
      nama: teks, namaPendek: teks, organisasi: teks, organisasiLengkap: teks, periode: teks, tagline: teks, sambutan: teks,
      judulBeranda: (x, salah, d) => {
        daftarTeks(x, salah);
        if (Array.isArray(x) && adaTeks(d.nama) && x.join(" ") !== d.nama) {
          salah(`kalau barisnya digabung harus sama dengan kolom "nama": "${d.nama}".`);
        }
      },
      jamNegara: (x, salah) => {
        if (!Array.isArray(x)) return salah("harus berupa daftar [ ].");
        x.forEach((d, i) => {
          if (!objek(d)) return salah(`isi nomor ${i + 1} harus diapit kurung kurawal { }.`);
          periksaBentuk(d, `jamNegara.${i}`, fSitus.lapor, { wajib: { negara: teks, siapa: teks, zona: zonaWaktu } });
        });
      },
      logo: berkasPublik(), warnaUtama: warnaGelap,
      warnaLatar: (x, salah, d) => {
        if (warna(x, salah) === true && /^#[0-9a-f]{6}$/i.test(d.warnaUtama) && kontras(x, d.warnaUtama) < 5.5) {
          salah(`warna ${x} terlalu dekat dengan warnaUtama, jadi tulisan sulit dibaca. Pilih warna yang lebih terang.`);
        }
      },
      warnaSorotan: warna, warnaDirektur: warnaGelap, warnaBph: warnaGelap,
      kontak: (x, salah) => {
        if (!objek(x)) return salah("harus diapit kurung kurawal { }.");
        periksaBentuk(x, "kontak", fSitus.lapor, { wajib: { email: teks, instagram: teks } });
      },
    },
  });
}

if (fTentang) {
  const daftar = (bentuk) => (x, salah) => {
    if (!Array.isArray(x)) return salah("harus berupa daftar di antara kurung siku [ ].");
    x.forEach((d, i) => periksaBentuk(d, `${bentuk.nama}.${i}`, fTentang.lapor, bentuk));
  };
  periksaBentuk(fTentang.nilai, "", fTentang.lapor, {
    wajib: {
      pengantar: teks, fokus: teks, profil: daftarTeks, visi: teks, misi: daftarTeks,
      programUnggulan: daftar({ nama: "programUnggulan", wajib: { nama: teks, deskripsi: teks }, opsional: { ikon: pilihan(IKON), fokus: daftarTeks } }),
    },
  });
}

bidang.forEach((b, i) =>
  periksaBentuk(b, String(i), fBidang.lapor, {
    wajib: {
      slug: (x, salah) => {
        if (x === "direktur" || x === "bph") return salah(`"${x}" sudah dipakai untuk jadwal dari Direktur dan BPH. Pilih slug lain.`);
        kodeAlamat("event-komunitas")(x, salah);
      },
      nama: teks, warna: warnaGelap, deskripsi: teks, tupoksi: daftarTeks,
    },
    opsional: { ikon: pilihan(IKON), namaPendek: teks },
  }),
);

jenisAcara.forEach((j, i) =>
  periksaBentuk(j, String(i), fJenis.lapor, { wajib: { id: kodeAlamat("bedah-buku"), nama: teks } }),
);

proker.forEach((p, i) => {
  const { lapor } = fProker;
  const utuh = periksaBentuk(p, String(i), lapor, {
    wajib: { id: kodeAlamat("bedah-buku"), nama: teks, bidang: slugAda, deskripsi: teks, status: pilihan(STATUS) },
    opsional: {
      jenis: (x, salah) => {
        if (fJenis && !idJenis.has(x)) salah(`jenis "${x}" tidak ada di jenis-acara.json. Pilihannya: ${[...idJenis].join(", ")}.`);
      },
      tanggalMulai: tanggal, tanggalSelesai: tanggal, jam, tempat: teks,
      pic: (x, salah) => {
        daftarTeks(x, salah);
        if (!Array.isArray(x) || !fStruktur) return;
        x.forEach((id, n) => {
          if (adaTeks(id) && !idPengurus.has(id)) salah(`id "${id}" tidak ada di struktur.json.`, `.${n}`);
        });
      },
      sesi: (x, salah) => {
        if (!Array.isArray(x) || !x.length) return salah("harus berupa daftar pertemuan di antara kurung siku [ ].");
        x.forEach((s, n) => {
          if (!periksaBentuk(s, `${i}.sesi.${n}`, lapor, { wajib: { tanggal }, opsional: { judul: teks } })) return;
          if (s.tanggal < p.tanggalMulai || s.tanggal > (p.tanggalSelesai ?? p.tanggalMulai)) {
            salah(`pertemuan ${s.tanggal} berada di luar tanggalMulai dan tanggalSelesai.`, `.${n}.tanggal`);
          }
        });
      },
      contoh: pilihan(["proker", "tanggal"]),
    },
  });
  if (!utuh) return;
  if (!p.tanggalMulai && (p.tanggalSelesai || p.sesi || p.jam)) {
    lapor(String(i), 'Kolom "tanggalMulai" belum ditulis, padahal tanggalSelesai, jam, atau sesi sudah ada.');
  }
  if (p.tanggalMulai && p.tanggalSelesai && p.tanggalSelesai < p.tanggalMulai) {
    lapor(`${i}.tanggalSelesai`, 'Kolom "tanggalSelesai": lebih awal daripada tanggalMulai.');
  }
});

const sudahDidokumentasikan = new Set();
dokumentasi.forEach((d, i) => {
  const { lapor } = fDokumentasi;
  const daftar = (kunci, bentuk) => (x, salah) => {
    if (!Array.isArray(x)) return salah("harus berupa daftar di antara kurung siku [ ].");
    x.forEach((isi, n) => periksaBentuk(isi, `${i}.${kunci}.${n}`, lapor, { wajib: bentuk }));
  };
  const utuh = periksaBentuk(d, String(i), lapor, {
    wajib: {
      proker: (x, salah) => {
        if (fProker && !proker.some((p) => p?.id === x)) salah(`id "${x}" tidak ada di proker.json.`);
      },
      ringkasan: teks,
    },
    opsional: {
      tanggal,
      foto: daftar("foto", { berkas: berkasPublik("boleh kosong"), keterangan: teks }),
      materi: daftar("materi", { nama: teks, tautan: tautanAtauBerkas }),
    },
  });
  const p = proker.find((x) => x?.id === d?.proker);
  if (!utuh || !p) return;
  const akhir = p.tanggalSelesai ?? p.tanggalMulai;
  if (!akhir) return lapor(`${i}.proker`, `Kolom "proker": "${d.proker}" belum punya tanggal di proker.json.`);
  if (d.tanggal && (d.tanggal < p.tanggalMulai || d.tanggal > akhir)) {
    lapor(`${i}.tanggal`, `Kolom "tanggal": ${d.tanggal} berada di luar tanggal proker itu di proker.json.`);
  }
  const kunci = `${d.proker} ${d.tanggal ?? akhir}`;
  if (sudahDidokumentasikan.has(kunci)) lapor(String(i), `Dokumentasi "${d.proker}" untuk tanggal ${d.tanggal ?? akhir} sudah ada. Gabungkan jadi satu.`);
  sudahDidokumentasikan.add(kunci);
});

pengurus.forEach((o, i) => {
  const { lapor } = fStruktur;
  const utuh = periksaBentuk(o, String(i), lapor, {
    wajib: { id: teks, nama: teks, jabatan: teks, asalPPI: teks, tugas: daftarTeks },
    opsional: { bidang: slugAda, foto: berkasPublik("boleh kosong"), whatsapp: nomorWa, tugasDraf: tandaBenar },
  });
  if (utuh && o.jabatan !== "Direktur" && !o.bidang) {
    lapor(String(i), 'Kolom "bidang" belum ditulis. Hanya Direktur yang boleh tanpa bidang.');
  }
});

if (fStruktur && pengurus.length) {
  const jumlahDirektur = pengurus.filter((o) => o?.jabatan === "Direktur").length;
  if (jumlahDirektur !== 1) fStruktur.lapor("", `Harus ada tepat satu pengurus dengan jabatan "Direktur". Sekarang ada ${jumlahDirektur}.`);
  for (const slug of slugBidang) {
    const n = pengurus.filter((o) => o?.bidang === slug && o.jabatan === "Kepala Bidang").length;
    if (n !== 1) fStruktur.lapor("", `Bidang "${slug}" harus punya tepat satu pengurus dengan jabatan "Kepala Bidang". Sekarang ada ${n}.`);
  }
}

// Tulisan tutorial. Kuncinya menunjuk gambar dan tombol di kode, jadi hanya tulisannya yang boleh diganti.
const FITUR = ["menu", "kalender", "filter", "bidang", "struktur", "peta"];
const LANGKAH = { masuk: 5, struktur: 4, jadwal: 4, proker: 5, dokumentasi: 4, arsip: 3, tugas: 3, aplikasi: 4 };
const fPanduan = muat("panduan.json");
if (fPanduan) {
  const { nilai, lapor } = fPanduan;
  const daftarKunci = (kunci, isi, bagian) => (x, salah) => {
    if (!Array.isArray(x)) return salah("harus berupa daftar di antara kurung siku [ ].");
    x.forEach((d, i) => {
      if (!periksaBentuk(d, `${bagian}.${i}`, lapor, { wajib: { id: teks, ...isi } })) return;
      if (!kunci.includes(d.id)) lapor(`${bagian}.${i}.id`, `Kolom "id": "${d.id}" tidak dikenal. Pilihannya: ${kunci.join(", ")}.`);
      else if (x.findIndex((y) => y?.id === d.id) !== i) lapor(`${bagian}.${i}.id`, `Kolom "id": "${d.id}" ditulis dua kali.`);
      else if (Array.isArray(d.langkah) && d.langkah.length !== LANGKAH[d.id]) lapor(`${bagian}.${i}.langkah`, `Kolom "langkah": "${d.id}" harus tetap ${LANGKAH[d.id]} langkah, karena gambarnya mengikuti jumlah itu. Sekarang ada ${d.langkah.length}.`);
    });
    const kurang = kunci.filter((k) => !x.some((d) => d?.id === k));
    if (kurang.length) salah(`belum ada isi untuk ${kurang.join(", ")}.`);
  };
  periksaBentuk(nilai, "", lapor, {
    wajib: {
      ajakan: (x, salah) => objek(x) ? periksaBentuk(x, "ajakan", lapor, { wajib: { judul: teks, isi: teks, mulai: teks, lewati: teks } }) : salah("harus diapit kurung kurawal { }."),
      tur: daftarKunci(FITUR, { judul: teks, isi: teks }, "tur"),
      fitur: daftarKunci(FITUR, { nama: teks, penjelasan: teks }, "fitur"),
      langkahDemiLangkah: daftarKunci(Object.keys(LANGKAH), { nama: teks, untuk: teks, coba: teks, langkah: daftarTeks }, "langkahDemiLangkah"),
    },
  });
}

if (masalah.length) {
  console.error(`\nAda ${masalah.length} hal yang perlu diperbaiki di folder content:\n`);
  for (const m of masalah) console.error(`  ${m.berkas}, baris ${m.baris}\n    ${m.pesan}\n`);
  console.error("Perbaiki lalu jalankan lagi. Situs yang sudah online tidak berubah.\n");
  process.exit(1);
}
console.log(`Konten aman: ${bidang.length} bidang, ${proker.length} proker, ${pengurus.length} pengurus, ${dokumentasi.length} dokumentasi.`);
