// Satu sumber data untuk semua halaman, meniru isi folder /content di situs aslinya.
(function () {
  var bidang = [
    { slug: 'kaderisasi', nama: 'Kaderisasi', warna: '#56663A', muda: '#E8EBD9', tua: '#3E4A28', halaman: 'BidangKaderisasi.dc.html', kabid: 'fathan',
      deskripsi: 'Menyusun jalur kaderisasi pelajar Indonesia di Timur Tengah dan Afrika, dari menemukan calon kader sampai menanamkan nilai organisasi.',
      tupoksi: ['Sistem, kurikulum, dan panduan kaderisasi', 'Talent scouting dan talent pool', 'Internalisasi nilai, visi, misi, dan budaya organisasi'] },
    { slug: 'kompetensi-karir', nama: 'Pengembangan Kompetensi dan Karir', warna: '#5E4A7D', muda: '#EBE4EF', tua: '#43345B', halaman: 'BidangKompetensi.dc.html', kabid: 'najwa',
      deskripsi: 'Membekali pelajar dengan keterampilan kerja dan menghubungkan mereka dengan peluang karier selama dan setelah studi.',
      tupoksi: ['Pelatihan hard skill dan soft skill', 'Pusat info kerja dan magang', 'Pendampingan karier pasca-studi'] },
    { slug: 'event-komunitas', nama: 'Event dan Komunitas', warna: '#A9502B', muda: '#F5E2D4', tua: '#7A3617', halaman: 'BidangEvent.dc.html', kabid: 'sabryan',
      deskripsi: 'Merawat kebersamaan pengurus dan pelajar lewat acara, pertemuan santai, dan komunitas sesuai minat.',
      tupoksi: ['Acara seremonial dan internal', 'Pertemuan santai antar pengurus', 'Komunitas minat, bakat, dan hobi'] }
  ];
  // Semua tanggal di bawah adalah contoh. contohNama: true = nama prokernya juga contoh.
  var proker = [
    { id: 'panduan-kaderisasi', nama: 'Penyusunan Panduan Kaderisasi', contohNama: true, bidang: 'kaderisasi', tanggalMulai: '2026-12-14', tanggalSelesai: '2027-01-06', tempat: 'Kerja tim daring', status: 'berjalan', pic: ['fathan'], deskripsi: 'Merapikan sistem, kurikulum, dan panduan kaderisasi menjadi satu dokumen acuan.' },
    { id: 'talent-scouting', nama: 'Talent Scouting', contohNama: true, bidang: 'kaderisasi', tanggalMulai: '2027-01-20', tanggalSelesai: '2027-01-27', tempat: 'Formulir daring', status: 'rencana', pic: ['fathan', 'kad-1'], deskripsi: 'Menjaring calon kader dari PPI Negara untuk masuk ke talent pool.' },
    { id: 'kelas-nilai', nama: 'Kelas Nilai dan Budaya Organisasi', contohNama: true, bidang: 'kaderisasi', tanggalMulai: '2027-02-06', tanggalSelesai: '2027-02-06', jam: '19:00-21:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['kad-2'], deskripsi: 'Mengenalkan nilai, visi, misi, dan budaya organisasi kepada kader baru.' },
    { id: 'skill-lab', nama: 'Timtengka Skill Lab', bidang: 'kompetensi-karir', tanggalMulai: '2027-01-16', tanggalSelesai: '2027-02-13', jam: '19:00-21:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['najwa', 'kom-1'], deskripsi: 'Pelatihan hard skill bertahap untuk pelajar di kawasan Timur Tengah dan Afrika.', sesi: [{ tanggal: '2027-01-16', judul: 'Pertemuan 1' }, { tanggal: '2027-01-30', judul: 'Pertemuan 2' }, { tanggal: '2027-02-13', judul: 'Pertemuan 3' }] },
    { id: 'ngobrol-ai', nama: 'Ngobrol & Praktik AI', bidang: 'kompetensi-karir', tanggalMulai: '2027-01-08', tanggalSelesai: '2027-01-08', jam: '20:00-21:30', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['kom-2'], deskripsi: 'Obrolan santai dan praktik langsung memakai AI untuk belajar dan bekerja.' },
    { id: 'soft-skill', nama: 'Soft-Skill Intensive Circle', bidang: 'kompetensi-karir', tanggalMulai: '2027-01-12', tanggalSelesai: '2027-02-02', jam: '19:30-21:00', tempat: 'Google Meet', status: 'rencana', pic: ['kom-3'], deskripsi: 'Kelompok kecil untuk melatih soft skill secara intensif.', sesi: [{ tanggal: '2027-01-12', judul: 'Lingkar 1' }, { tanggal: '2027-01-19', judul: 'Lingkar 2' }, { tanggal: '2027-01-26', judul: 'Lingkar 3' }, { tanggal: '2027-02-02', judul: 'Lingkar 4' }] },
    { id: 'kelas-karir', nama: 'Kelas Persiapan Karir', bidang: 'kompetensi-karir', tanggalMulai: '2027-02-20', tanggalSelesai: '2027-02-20', jam: '16:00-18:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['najwa'], deskripsi: 'Persiapan masuk dunia kerja bagi pelajar yang mendekati akhir studi.' },
    { id: 'jembatan-alumni', nama: 'Jembatan Alumni', bidang: 'kompetensi-karir', tanggalMulai: '2027-03-27', tanggalSelesai: '2027-03-27', jam: '19:00-21:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['najwa', 'kom-1'], deskripsi: 'Mempertemukan pelajar dengan alumni untuk pendampingan karier pasca-studi.' },
    { id: 'ruang-peluang', nama: 'Ruang Peluang Timtengka', bidang: 'kompetensi-karir', status: 'rencana', pic: ['kom-2'], deskripsi: 'Pusat info kerja dan magang untuk pelajar Timtengka.' },
    { id: 'rapat-perdana', nama: 'Rapat Perdana Direktorat', contohNama: true, bidang: 'event-komunitas', tanggalMulai: '2026-12-19', tanggalSelesai: '2026-12-19', jam: '20:00-21:30', tempat: 'Zoom (link di grup)', status: 'selesai', pic: ['sabryan'], deskripsi: 'Perkenalan pengurus dan pembagian tugas awal periode.' },
    { id: 'ngopi-santai', nama: 'Ngopi Santai Pengurus', contohNama: true, bidang: 'event-komunitas', tanggalMulai: '2027-01-02', tanggalSelesai: '2027-01-02', jam: '20:00-21:30', tempat: 'Google Meet', status: 'rencana', pic: ['evt-1'], deskripsi: 'Pertemuan santai antar pengurus, tanpa agenda rapat.' },
    { id: 'malam-komunitas', nama: 'Malam Komunitas', contohNama: true, bidang: 'event-komunitas', tanggalMulai: '2027-01-29', tanggalSelesai: '2027-01-29', jam: '19:00-21:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['sabryan', 'evt-2'], deskripsi: 'Memperkenalkan komunitas minat, bakat, dan hobi kepada pelajar.' },
    { id: 'halalbihalal', nama: 'Halalbihalal Pengurus', contohNama: true, bidang: 'event-komunitas', tanggalMulai: '2027-03-20', tanggalSelesai: '2027-03-20', jam: '17:00-19:00', tempat: 'Zoom (link di grup)', status: 'rencana', pic: ['sabryan'], deskripsi: 'Silaturahmi pengurus setelah Idulfitri.' }
  ];
  var orang = [
    { id: 'fairuz', nama: 'Fairuz Azri Afif Arsyadi', jabatan: 'Direktur', bidang: null, asal: 'PPMI Mesir', tugas: ['Memimpin dan mengoordinasikan ketiga bidang', 'Mengawal dua program unggulan kabinet', 'Memantau jadwal dan capaian proker'] },
    { id: 'fathan', nama: 'Muhammad Fathan Ravandi', jabatan: 'Kepala Bidang', bidang: 'kaderisasi', asal: 'PPI Maroko', tugas: ['Menyusun sistem, kurikulum, dan panduan kaderisasi', 'Mengelola talent scouting dan talent pool', 'Menginternalisasi nilai, visi, misi, dan budaya organisasi'] },
    { id: 'najwa', nama: 'Najwa', jabatan: 'Kepala Bidang', bidang: 'kompetensi-karir', asal: 'PPI Yaman', tugas: ['Mengelola pelatihan hard skill dan soft skill', 'Mengelola pusat info kerja dan magang', 'Mendampingi karier pasca-studi'] },
    { id: 'sabryan', nama: 'Sabryan Hanif Firdaus', jabatan: 'Kepala Bidang', bidang: 'event-komunitas', asal: 'KKMI Libya', tugas: ['Mengelola acara seremonial dan internal', 'Mengadakan pertemuan santai antar pengurus', 'Membina komunitas minat, bakat, dan hobi'] }
  ];
  [['kad', 'kaderisasi'], ['kom', 'kompetensi-karir'], ['evt', 'event-komunitas']].forEach(function (x) {
    [1, 2, 3].forEach(function (n) {
      orang.push({ id: x[0] + '-' + n, nama: '[Nama anggota ' + n + ']', jabatan: 'Anggota', bidang: x[1], asal: '[PPI Negara]', kosong: true, tugas: ['[Isi tugas pertama]', '[Isi tugas kedua]'] });
    });
  });

  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var hariIni = '2026-12-25'; // dikunci supaya contoh tetap tampil; situs asli memakai tanggal Kairo sebenarnya
  function d(s) { return new Date(s + 'T00:00:00Z'); }
  function iso(x) { return x.toISOString().slice(0, 10); }
  function tambah(s, n) { var x = d(s); x.setUTCDate(x.getUTCDate() + n); return iso(x); }
  function selisih(a, b) { return Math.round((d(b) - d(a)) / 864e5); }
  function tgl(s, hari) { var x = d(s); return (hari ? HARI[x.getUTCDay()] + ', ' : '') + x.getUTCDate() + ' ' + BULAN[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); }
  function pendek(s) { var x = d(s); return x.getUTCDate() + ' ' + BULAN[x.getUTCMonth()].slice(0, 3); }
  function utc(s) {
    try {
      var p = new Intl.DateTimeFormat('en', { timeZone: 'Africa/Cairo', timeZoneName: 'shortOffset' }).formatToParts(new Date(s + 'T12:00:00Z'));
      return p.filter(function (q) { return q.type === 'timeZoneName'; })[0].value.replace('GMT', 'UTC');
    } catch (e) { return 'UTC+2'; }
  }
  function jam(p) { return p.jam ? p.jam.replace(/:/g, '.').replace('-', '–') : ''; }
  function cariBidang(s) { return bidang.filter(function (b) { return b.slug === s; })[0]; }
  function cariOrang(i) { return orang.filter(function (o) { return o.id === i; })[0]; }
  var STATUS = { rencana: { label: 'Rencana', bg: '#EAE2D7', fg: '#4B4A41' }, berjalan: { label: 'Berjalan', bg: '#2B2E27', fg: '#FFFFFF' }, selesai: { label: 'Selesai', bg: '#FFFFFF', fg: '#5C584D' } };
  function antara(a, z) {
    var x = d(a), y = d(z);
    if (x.getUTCFullYear() !== y.getUTCFullYear()) return tgl(a) + ' – ' + tgl(z);
    if (x.getUTCMonth() !== y.getUTCMonth()) return x.getUTCDate() + ' ' + BULAN[x.getUTCMonth()] + ' – ' + tgl(z);
    return x.getUTCDate() + '–' + tgl(z);
  }
  function rentang(p) {
    if (!p.tanggalMulai) return 'Jadwal menyusul';
    if (p.sesi) return p.sesi.length + ' pertemuan, ' + antara(p.tanggalMulai, p.tanggalSelesai);
    if (p.tanggalMulai === p.tanggalSelesai) return tgl(p.tanggalMulai, true);
    return antara(p.tanggalMulai, p.tanggalSelesai);
  }
  // Proker bertanggal menjadi acara kalender; proker dengan sesi menjadi beberapa acara.
  function acara(saring) {
    var out = [];
    proker.forEach(function (p) {
      if (!p.tanggalMulai || (saring && !saring(p))) return;
      var b = cariBidang(p.bidang);
      (p.sesi || [{ tanggal: p.tanggalMulai, akhir: p.tanggalSelesai }]).forEach(function (s, i) {
        var a = s.tanggal, z = s.akhir || s.tanggal;
        out.push({ key: p.id + i, p: p, b: b, mulai: a, selesai: z, nama: p.nama, sub: s.judul || '', hari: d(a).getUTCDate(), bulan: BULAN[d(a).getUTCMonth()].slice(0, 3), namaHari: HARI[d(a).getUTCDay()],
          kapan: a === z ? tgl(a, true) : antara(a, z), jam: p.jam ? jam(p) + ' Kairo (' + utc(a) + ')' : 'Tanpa jam tertentu',
          warna: b.warna, muda: b.muda, tua: b.tua, bidang: b.nama, status: STATUS[p.status] });
      });
    });
    return out.sort(function (x, y) { return x.mulai < y.mulai ? -1 : x.mulai > y.mulai ? 1 : 0; });
  }
  // Susun satu bulan menjadi minggu (Senin–Minggu) dengan jalur acara yang tidak bertumpuk.
  function bulan(th, bl, daftar) {
    var satu = iso(new Date(Date.UTC(th, bl, 1))), akhir = iso(new Date(Date.UTC(th, bl + 1, 0)));
    var awal = tambah(satu, -((d(satu).getUTCDay() + 6) % 7)), minggu = [];
    for (var m = awal; m <= akhir; m = tambah(m, 7)) {
      var ujung = tambah(m, 6), hari = [], jalur = [], batang = [];
      for (var i = 0; i < 7; i++) {
        var h = tambah(m, i), luar = h < satu || h > akhir;
        hari.push({ key: h, n: d(h).getUTCDate(), kol: String(i + 1), luar: luar, warna: h === hariIni ? '#FFFFFF' : luar ? '#6E685B' : '#23261F', bg: h === hariIni ? '#2B2E27' : 'transparent', latar: luar ? '#F4EEE5' : '#FFFFFF',
          titik: daftar.filter(function (a) { return a.mulai <= h && a.selesai >= h; }) });
      }
      daftar.forEach(function (a) {
        if (a.selesai < m || a.mulai > ujung) return;
        var s = Math.max(0, selisih(m, a.mulai)), e = Math.min(6, selisih(m, a.selesai)), l = 0;
        while (jalur[l] !== undefined && jalur[l] >= s) l++;
        jalur[l] = e;
        var kiri = a.mulai >= m, kanan = a.selesai <= ujung, beres = a.p.status === 'selesai';
        batang.push({ key: a.key + m, a: a, nama: a.nama, label: a.nama + ', ' + a.kapan, kol: (s + 1) + ' / span ' + (e - s + 1), baris: String(l + 2),
          radius: (kiri ? '6px ' : '0 ') + (kanan ? '6px 6px ' : '0 0 ') + (kiri ? '6px' : '0'), ml: kiri ? '4px' : '0', mr: kanan ? '4px' : '0',
          bg: beres ? a.muda : a.warna, fg: beres ? a.tua : '#FFFFFF' });
      });
      minggu.push({ key: m, hari: hari, batang: batang });
    }
    return minggu;
  }
  window.PSDM = { bidang: bidang, proker: proker, orang: orang, hariIni: hariIni, BULAN: BULAN, STATUS: STATUS, tgl: tgl, pendek: pendek, jam: jam, utc: utc, rentang: rentang, acara: acara, bulan: bulan, cariBidang: cariBidang, cariOrang: cariOrang };
})();
