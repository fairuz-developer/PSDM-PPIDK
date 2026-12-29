-- Prioritas 2 dan 3: instruksi, persetujuan, rapat, arsip, kendala, lintas bidang, evaluasi, modul tiga bidang, keuangan,
-- presensi, survei, sertifikat, masukan anonim, regenerasi, lampiran berkas, catatan aktivitas, dan peran Administrator.
--
-- Hampir semuanya satu bentuk: baris di rahasia.data, dengan aturan per jenis di rahasia.jenis.
-- Anggota masuk tanpa kode, jadi yang boleh dilihatnya harus dianggap terbuka untuk umum.

-- Aturan setiap jenis. Isian dan tulisannya untuk layar ada di src/lib/modul.ts.
create table rahasia.jenis (
  id text primary key check (id ~ '^[a-z-]{2,20}$'),
  -- 'direktur': hanya Direktur. 'bidang': Direktur, Kepala, dan Sekretaris. 'kepala': hanya Kepala dan Sekretaris bidangnya.
  tulis text not null check (tulis in ('direktur', 'bidang', 'kepala')),
  -- Diisi kalau jenis ini milik satu bidang.
  hanya text,
  perlu_bidang boolean not null default false,
  -- Yang terlihat anggota: tidak sama sekali, yang dicentang, atau semuanya.
  anggota text not null default 'tidak' check (anggota in ('tidak', 'pilih', 'semua')),
  bph boolean not null default true,
  -- Baris tanpa bidang terlihat oleh semua Kepala Bidang.
  bersama boolean not null default true,
  -- Yang pertama adalah status awal.
  status text[] not null,
  -- Status yang boleh dipasang Kepala dan Sekretaris. Kosong berarti semuanya.
  status_bidang text[],
  -- Statusnya hanya berubah lewat jalankan_data.
  alur boolean not null default false,
  -- Setelah berstatus ini, hanya Direktur yang bisa mengubahnya.
  kunci text[] not null default '{}',
  bernomor boolean not null default false,
  kolom text[] not null
);

insert into rahasia.jenis (id, tulis, hanya, perlu_bidang, anggota, bph, bersama, status, status_bidang, alur, kunci, bernomor, kolom) values
  ('instruksi', 'direktur', null, true, 'tidak', true, true, '{terkirim,diterima,dikerjakan,selesai}', '{diterima,dikerjakan,selesai}', true, '{selesai}', true, '{uraian,prioritas,tautan}'),
  ('keputusan', 'direktur', null, false, 'pilih', true, true, '{berlaku,dicabut}', '{}', false, '{}', true, '{uraian,latar,tautan}'),
  ('pengajuan', 'kepala', null, true, 'tidak', true, true, '{diajukan,revisi,disetujui,ditolak}', '{diajukan}', true, '{disetujui,ditolak}', true, '{macam,latar,tujuan,rencana,mata_uang,tautan}'),
  ('kendala', 'kepala', null, true, 'tidak', true, true, '{terbuka,ditangani,selesai}', '{terbuka,selesai}', true, '{}', false, '{uraian,dampak,usulan,tautan}'),
  ('koordinasi', 'bidang', null, false, 'pilih', true, true, '{rencana,berjalan,selesai,batal}', null, false, '{}', false, '{tujuan,pembagian,tautan}'),
  ('rapat', 'bidang', null, false, 'pilih', true, true, '{terjadwal,selesai,batal}', null, false, '{}', false, '{jam,jam_selesai,tempat,agenda,notulensi,putusan,kalender,tautan}'),
  ('dokumen', 'bidang', null, false, 'pilih', true, true, '{berlaku,lama}', null, false, '{}', false, '{kategori,nomor_surat,pihak,uraian,tautan}'),
  ('sop', 'bidang', null, false, 'pilih', true, true, '{berlaku,lama}', null, false, '{}', false, '{uraian,langkah,tautan}'),
  ('evaluasi', 'direktur', null, true, 'tidak', false, false, '{terkirim}', '{}', false, '{}', false, '{nilai,baik,perbaiki,target}'),
  ('kegiatan', 'bidang', null, false, 'pilih', true, true, '{rencana,berjalan,selesai,batal}', null, false, '{}', false, '{jam,jam_selesai,tempat,uraian,pemateri,kuota,daftar,survei,kalender,evaluasi,tautan}'),
  ('tahap', 'bidang', 'kaderisasi', true, 'semua', true, true, '{berlaku,lama}', null, false, '{}', false, '{urutan,tujuan,materi,kelulusan,tautan}'),
  ('peserta', 'bidang', 'kaderisasi', true, 'tidak', false, true, '{aktif,lulus,berhenti}', null, false, '{}', false, '{tahap,angkatan,asal_ppi,studi,kontak,evaluasi,kesibukan}'),
  ('komunitas', 'bidang', 'event-komunitas', true, 'pilih', true, true, '{aktif,nonaktif}', null, false, '{}', false, '{uraian,penanggung,jumlah_anggota,tautan}'),
  ('mitra', 'bidang', 'event-komunitas', true, 'tidak', true, true, '{prospek,aktif,selesai}', null, false, '{}', false, '{kategori,narahubung,kontak,kerja_sama,tautan}'),
  ('peluang', 'bidang', 'kompetensi-karir', true, 'pilih', true, true, '{buka,tutup}', null, false, '{}', false, '{kategori,penyelenggara,lokasi,uraian,syarat,tautan}'),
  ('sertifikasi', 'bidang', 'kompetensi-karir', true, 'tidak', false, true, '{berlaku,kedaluwarsa}', null, false, '{}', false, '{penerbit,nomor_sertifikat,tautan}'),
  ('mentoring', 'bidang', 'kompetensi-karir', true, 'tidak', false, true, '{berjalan,selesai,berhenti}', null, false, '{}', false, '{mentor,topik,pertemuan,hasil}'),
  ('portofolio', 'bidang', 'kompetensi-karir', true, 'tidak', false, true, '{aktif,lama}', null, false, '{}', false, '{ringkasan,pendidikan,pengalaman,tautan_cv,tautan}'),
  ('keuangan', 'bidang', null, false, 'tidak', true, true, '{dicatat,diperiksa}', '{}', true, '{diperiksa}', false, '{arah,kategori,mata_uang,uraian,tautan}'),
  ('anggaran', 'direktur', null, false, 'tidak', true, true, '{berlaku,lama}', '{}', false, '{}', false, '{mata_uang,uraian}'),
  ('regenerasi', 'bidang', null, false, 'tidak', false, false, '{dibina,siap,selesai}', null, false, '{}', false, '{jabatan_tujuan,kesiapan,kekuatan,pengembangan,pendamping}'),
  ('masukan', 'direktur', null, false, 'tidak', false, false, '{baru,dibaca,ditindak}', '{}', true, '{}', false, '{kategori,uraian}');

create table rahasia.data (
  id uuid primary key default gen_random_uuid(),
  jenis text not null references rahasia.jenis,
  nomor int,
  -- Kosong berarti seluruh direktorat. `terlibat` berisi bidang lain yang ikut melihat.
  bidang text check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph', 'admin')),
  terlibat text[] not null default '{}' check (cardinality(terlibat) <= 10),
  judul text not null check (char_length(judul) between 2 and 200),
  status text not null,
  tanggal date check (tanggal between '1990-01-01' and '2099-12-31'),
  selesai date check (selesai between '1990-01-01' and '2099-12-31' and selesai >= tanggal),
  jumlah numeric(14, 2) check (jumlah >= 0),
  orang uuid references rahasia.anggota on delete cascade,
  umum boolean not null default false,
  isi jsonb not null default '{}' check (jsonb_typeof(isi) = 'object' and octet_length(isi::text) <= 60000),
  pembuat jsonb not null default '{}',
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);
create index on rahasia.data (jenis, bidang);
create index on rahasia.data (orang);

-- Peserta rapat dan kegiatan, dengan kehadiran dan nilainya.
create table rahasia.hadir (
  id uuid primary key default gen_random_uuid(),
  data uuid not null references rahasia.data on delete cascade,
  peserta uuid references rahasia.data on delete set null,
  anggota uuid references rahasia.anggota on delete cascade,
  nama text not null check (char_length(nama) between 2 and 80),
  kontak text check (char_length(kontak) <= 120),
  asal text check (char_length(asal) <= 80),
  status text not null default 'terdaftar' check (status in ('terdaftar', 'hadir', 'izin', 'sakit', 'alpa')),
  nilai numeric(5, 2) check (nilai between 0 and 100),
  catatan text check (char_length(catatan) <= 500),
  -- Mendaftar sendiri lewat halaman Kegiatan.
  mandiri boolean not null default false,
  dibuat timestamptz not null default now()
);
create unique index on rahasia.hadir (data, lower(nama), lower(coalesce(kontak, '')));
create index on rahasia.hadir (peserta);
create index on rahasia.hadir (anggota);

-- Tanpa nama dan tanpa jam, supaya tidak bisa dihubungkan dengan orangnya.
create table rahasia.survei (
  id uuid primary key default gen_random_uuid(),
  data uuid not null references rahasia.data on delete cascade,
  nilai int not null check (nilai between 1 and 5),
  pesan text check (char_length(pesan) <= 1000),
  pada date not null default current_date
);
create index on rahasia.survei (data);

create table rahasia.sertifikat (
  kode text primary key,
  data uuid references rahasia.data on delete set null,
  hadir uuid references rahasia.hadir on delete set null,
  nama text not null,
  sebagai text not null check (char_length(sebagai) between 3 and 60),
  kegiatan text not null,
  bidang text,
  mulai date not null,
  selesai date,
  penerbit text not null check (penerbit in ('direktur', 'kepala')),
  dibuat timestamptz not null default now()
);
create index on rahasia.sertifikat (data);
create unique index on rahasia.sertifikat (hadir);

-- Lampiran disimpan per potongan, karena satu kiriman dari browser tidak boleh terlalu besar.
create table rahasia.berkas (
  id uuid primary key default gen_random_uuid(),
  data uuid references rahasia.data on delete cascade,
  tugas uuid references rahasia.tugas on delete cascade,
  laporan uuid references rahasia.laporan on delete cascade,
  nama text not null check (char_length(nama) between 3 and 160 and nama ~* '\.(pdf|docx?|xlsx?|pptx?|csv|txt|jpe?g|png|webp)$' and nama !~ '[/\\\n\r]'),
  ukuran int not null check (ukuran between 1 and 4194304),
  lengkap boolean not null default false,
  pembuat jsonb not null default '{}',
  dibuat timestamptz not null default now(),
  check (num_nonnulls(data, tugas, laporan) = 1)
);
create index on rahasia.berkas (data);
create index on rahasia.berkas (tugas);
create index on rahasia.berkas (laporan);
create table rahasia.potongan (
  berkas uuid not null references rahasia.berkas on delete cascade,
  urut int not null check (urut between 0 and 40),
  isi bytea not null check (octet_length(isi) between 1 and 400000),
  primary key (berkas, urut)
);

alter table rahasia.catatan
  add column data uuid references rahasia.data on delete cascade,
  drop constraint catatan_check,
  add constraint catatan_milik check (num_nonnulls(tugas, laporan, data) = 1);
create index on rahasia.catatan (data);

-- `khusus` hanya terlihat Direktur. `untuk` berisi bidang lain yang ikut terlibat.
alter table rahasia.aktivitas
  drop constraint aktivitas_bagian_check,
  add constraint aktivitas_bagian check (bagian ~ '^[a-z-]{2,20}$'),
  add column khusus boolean not null default false,
  add column untuk text[] not null default '{}';

alter table rahasia.sesi
  drop constraint sesi_peran_check,
  add constraint sesi_peran check (peran in ('direktur', 'bph', 'admin', 'kepala', 'sekretaris', 'anggota')),
  add column id uuid not null default gen_random_uuid(),
  add column dibuat timestamptz not null default now();

do $$
declare t text;
begin
  foreach t in array array['jenis', 'data', 'hadir', 'survei', 'sertifikat', 'berkas', 'potongan'] loop
    execute format('alter table rahasia.%I enable row level security', t);
    execute format('revoke all on rahasia.%I from public, anon, authenticated', t);
  end loop;
end;
$$;

-- Aturan bersama ------------------------------------------------------------

-- BPH hanya melihat. Administrator hanya mengurus akun dan sistem.
create or replace function rahasia.tolak_kerja(p_saya rahasia.sesi) returns jsonb
language plpgsql set search_path = '' as $$
begin
  if p_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if p_saya.peran in ('bph', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if rahasia.kebanyakan('kerja', case when p_saya.peran = 'anggota' then 60 else 400 end, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  return null;
end;
$$;

create function rahasia.lihat_data(p_saya rahasia.sesi, d rahasia.data) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select case p_saya.peran
    when 'direktur' then true
    when 'bph' then j.bph and (d.jenis <> 'pengajuan' or d.status = 'disetujui')
    when 'anggota' then (j.anggota = 'semua' or (j.anggota = 'pilih' and d.umum)) and (d.bidang is null or p_saya.asal = d.bidang or p_saya.asal = any (d.terlibat))
    when 'kepala' then (d.bidang is null and j.bersama) or p_saya.asal = d.bidang or p_saya.asal = any (d.terlibat)
    when 'sekretaris' then (d.bidang is null and j.bersama) or p_saya.asal = d.bidang or p_saya.asal = any (d.terlibat)
    else false end
  from rahasia.jenis j where j.id = d.jenis), false);
$$;

create function rahasia.atur_data(p_saya rahasia.sesi, d rahasia.data) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((select case j.tulis
    when 'direktur' then p_saya.peran = 'direktur'
    when 'kepala' then p_saya.peran in ('kepala', 'sekretaris') and p_saya.asal = d.bidang
    else rahasia.pengelola(p_saya, d.bidang) end
    and (p_saya.peran = 'direktur' or d.status is null or d.status <> all (j.kunci))
  from rahasia.jenis j where j.id = d.jenis), false);
$$;

create function rahasia.pelaku(p_saya rahasia.sesi) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('peran', p_saya.peran, 'asal', p_saya.asal, 'nama', p_saya.nama));
$$;

create function rahasia.kabari_data(p_saya rahasia.sesi, d rahasia.data, p_aksi text, p_isi text default null) returns void
language plpgsql set search_path = '' as $$
declare
  j rahasia.jenis;
begin
  select * into j from rahasia.jenis where id = d.jenis;
  perform rahasia.hitung('kerja');
  delete from rahasia.aktivitas where pada < now() - interval '1 year';
  insert into rahasia.aktivitas (peran, asal, nama, bagian, aksi, bidang, umum, rujukan, judul, isi, khusus, untuk)
  values (p_saya.peran, p_saya.asal, p_saya.nama, d.jenis, p_aksi, d.bidang, j.anggota = 'semua' or (j.anggota = 'pilih' and d.umum),
    case when p_aksi <> 'hapus' then d.id::text end, d.judul, left(p_isi, 300), not j.bersama and d.bidang is null, d.terlibat);
end;
$$;

-- Daftar memakai potongan teks yang pendek. Isi lengkapnya diambil saat satu baris dibuka.
create function rahasia.ringkas_data(d rahasia.data, p_penuh boolean) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(d) || jsonb_build_object(
    'isi', case when p_penuh then d.isi else (
      select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v) = 'string' and char_length(v #>> '{}') > 300 then to_jsonb(left(v #>> '{}', 300)) else v end), '{}')
      from jsonb_each(d.isi) e(k, v)) end,
    'nama_orang', (select a.nama from rahasia.anggota a where a.id = d.orang),
    'komentar', (select count(*) from rahasia.catatan c where c.data = d.id and c.jenis = 'komentar'),
    'berkas', (select count(*) from rahasia.berkas b where b.data = d.id and b.lengkap),
    'hadir', case
      when d.jenis in ('rapat', 'kegiatan') then (select jsonb_build_object('semua', count(*), 'hadir', count(*) filter (where h.status = 'hadir')) from rahasia.hadir h where h.data = d.id)
      when d.jenis = 'peserta' then (select jsonb_build_object('semua', count(*) filter (where h.status <> 'terdaftar'), 'hadir', count(*) filter (where h.status = 'hadir'), 'nilai', round(avg(h.nilai), 1))
        from rahasia.hadir h where h.peserta = d.id) end,
    'survei', case when d.jenis = 'kegiatan' then (select jsonb_build_object('n', count(*), 'rata', round(avg(s.nilai), 1)) from rahasia.survei s where s.data = d.id) end);
$$;

-- Rapat dan kegiatan yang dicentang ikut tampil di kalender. `id` jadwalnya sama dengan `id` barisnya.
create function rahasia.ke_kalender(p_saya rahasia.sesi, d rahasia.data, p_ada boolean) returns void
language plpgsql set search_path = '' as $$
declare
  v_lama public.jadwal;
  v_baru public.jadwal;
begin
  select * into v_lama from public.jadwal where id = d.id;
  if p_ada and d.isi @> '{"kalender": true}' and d.tanggal is not null and d.status <> 'batal' then
    insert into public.jadwal (id, nama, asal, jenis, tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai, tempat)
    values (d.id, left(d.judul, 120), coalesce(d.bidang, 'direktur'), case when d.jenis = 'rapat' then 'rapat' when d.bidang = 'event-komunitas' then 'silaturahmi' else 'pelatihan' end,
      d.tanggal, coalesce(d.selesai, d.tanggal), (d.isi ->> 'jam')::time, (d.isi ->> 'jam_selesai')::time, left(d.isi ->> 'tempat', 200))
    on conflict (id) do update set nama = excluded.nama, asal = excluded.asal, jenis = excluded.jenis, tanggal_mulai = excluded.tanggal_mulai, tanggal_selesai = excluded.tanggal_selesai,
      pertemuan = null, jam_mulai = excluded.jam_mulai, jam_selesai = excluded.jam_selesai, tempat = excluded.tempat, diubah = now()
    returning * into v_baru;
  elsif v_lama.id is not null then
    delete from public.jadwal where id = d.id;
  end if;
  -- Yang tidak pernah ada di kalender tidak menulis riwayat.
  if num_nonnulls(v_lama.id, v_baru.id) > 0 and to_jsonb(v_lama) - 'diubah' is distinct from to_jsonb(v_baru) - 'diubah' then
    perform rahasia.catat(p_saya, case when v_lama.id is null then 'tambah' when v_baru.id is null then 'hapus' else 'ubah' end, v_lama, v_baru);
  end if;
end;
$$;

-- Data --------------------------------------------------------------------------

create function public.daftar_data(p_token text, p_jenis text[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'data', (select coalesce(jsonb_agg(case when v_saya.peran = 'anggota' then rahasia.ringkas_data(d, false) #- '{isi,evaluasi}' else rahasia.ringkas_data(d, false) end order by coalesce(d.tanggal, d.selesai, d.dibuat::date) desc, d.dibuat desc), '[]')
      from rahasia.data d where d.jenis = any (p_jenis) and rahasia.lihat_data(v_saya, d)),
    -- Pilihan orang untuk formulir. Hanya nama, tanpa kontak.
    'anggota', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nama', a.nama, 'bidang', a.bidang, 'jabatan', a.jabatan) order by a.nama), '[]')
      from rahasia.anggota a where a.status = 'aktif' and v_saya.peran in ('direktur', 'kepala', 'sekretaris'))
  );
end;
$$;

create function public.buka_data(p_token text, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  d rahasia.data;
  v_urus boolean;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into d from rahasia.data where id = p_id;
  if d.id is null or not rahasia.lihat_data(v_saya, d) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  v_urus := rahasia.pengelola(v_saya, d.bidang);
  return jsonb_build_object(
    -- Anggota masuk tanpa kode, jadi catatan evaluasi kegiatan tidak dikirim.
    'data', case when v_saya.peran = 'anggota' then rahasia.ringkas_data(d, true) #- '{isi,evaluasi}' else rahasia.ringkas_data(d, true) end,
    'atur', rahasia.atur_data(v_saya, d),
    -- Pembicaraan di dalamnya tidak dikirim ke anggota.
    'catatan', case when v_saya.peran = 'anggota' then '[]'::jsonb else (
      select coalesce(jsonb_agg(to_jsonb(c) - 'tugas' - 'laporan' - 'data' order by c.id), '[]') from rahasia.catatan c where c.data = p_id) end,
    'hadir', case
      when d.jenis not in ('rapat', 'kegiatan') then '[]'::jsonb
      when v_urus then (select coalesce(jsonb_agg(to_jsonb(h) - 'data' order by h.nama), '[]') from rahasia.hadir h where h.data = p_id)
      when d.jenis = 'rapat' then (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'nama', h.nama, 'status', h.status) order by h.nama), '[]') from rahasia.hadir h where h.data = p_id)
      else '[]'::jsonb end,
    'survei', case when v_urus then (select coalesce(jsonb_agg(jsonb_build_object('nilai', s.nilai, 'pesan', s.pesan) order by s.id), '[]') from rahasia.survei s where s.data = p_id) else '[]'::jsonb end,
    'sertifikat', case when v_urus then (select coalesce(jsonb_agg(to_jsonb(s) order by s.nama), '[]') from rahasia.sertifikat s where s.data = p_id) else '[]'::jsonb end,
    -- Untuk peserta kaderisasi: kegiatan yang pernah diikuti.
    'perjalanan', case when d.jenis = 'peserta' and v_urus then (
      select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'judul', k.judul, 'tanggal', k.tanggal, 'status', h.status, 'nilai', h.nilai, 'catatan', h.catatan) order by k.tanggal desc nulls last), '[]')
      from rahasia.hadir h join rahasia.data k on k.id = h.data where h.peserta = p_id) else '[]'::jsonb end
  );
end;
$$;

create function public.simpan_data(p_token text, p_jenis text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  j rahasia.jenis;
  v_isi rahasia.data;
  v_lama rahasia.data;
  v_hasil rahasia.data;
  v_beda text;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into j from rahasia.jenis where id = p_jenis;
  if j.id is null or p_jenis = 'masukan' then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_id is not null then
    select * into v_lama from rahasia.data where id = p_id and jenis = p_jenis for update;
    if v_lama.id is null or not rahasia.lihat_data(v_saya, v_lama) then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
    if not rahasia.atur_data(v_saya, v_lama) then
      return jsonb_build_object('galat', case when v_lama.status = any (j.kunci) then 'terkunci' else 'tidak-boleh' end);
    end if;
  end if;

  v_isi := jsonb_populate_record(null::rahasia.data, p_isi);
  v_isi.jenis := p_jenis;
  v_isi.bidang := case when j.hanya is not null then j.hanya when j.tulis = 'kepala' then v_saya.asal else rahasia.isi_teks(v_isi.bidang) end;
  v_isi.status := null;
  if not rahasia.atur_data(v_saya, v_isi) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if j.perlu_bidang and v_isi.bidang is null then
    return jsonb_build_object('galat', 'isian-salah');
  end if;
  -- Kalau statusnya tidak lewat alur, ia ikut disimpan dari formulir. Pengajuan yang diperbaiki otomatis diajukan lagi.
  v_isi.status := case
    when j.alur then case when p_jenis = 'pengajuan' then 'diajukan' else coalesce(v_lama.status, j.status[1]) end
    else coalesce(rahasia.isi_teks(p_isi ->> 'status'), v_lama.status, j.status[1]) end;
  if v_isi.status <> all (j.status) then
    return jsonb_build_object('galat', 'isian-salah');
  end if;
  -- Isian kosong tidak disimpan, dan isian yang tidak dikenal ditolak.
  select coalesce(jsonb_object_agg(k, v), '{}') into v_isi.isi from jsonb_each(coalesce(p_isi -> 'isi', '{}')) e(k, v)
  where jsonb_typeof(v) <> 'null' and v not in ('""', '[]', 'false');
  if exists (select from jsonb_object_keys(v_isi.isi) k where k <> all (j.kolom)) then
    return jsonb_build_object('galat', 'isian-salah');
  end if;
  if exists (select from jsonb_each_text(v_isi.isi) e(k, v) where k like 'tautan%' and v !~ '^https?://[^\s]+$') then
    return jsonb_build_object('galat', 'tautan-salah');
  end if;
  v_isi.terlibat := array(select distinct t from unnest(coalesce(v_isi.terlibat, '{}')) t where t is distinct from v_isi.bidang and t ~ '^[a-z0-9-]{2,40}$' order by t);

  if p_id is null then
    if (select count(*) from rahasia.data where jenis = p_jenis) >= 3000 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into rahasia.data (jenis, nomor, bidang, terlibat, judul, status, tanggal, selesai, jumlah, orang, umum, isi, pembuat)
    values (p_jenis, case when j.bernomor then (select coalesce(max(d.nomor), 0) + 1 from rahasia.data d where d.jenis = p_jenis) end, v_isi.bidang, v_isi.terlibat,
      btrim(v_isi.judul), v_isi.status, v_isi.tanggal, v_isi.selesai, v_isi.jumlah, v_isi.orang, coalesce(v_isi.umum, false), v_isi.isi, rahasia.pelaku(v_saya))
    returning * into v_hasil;
    insert into rahasia.catatan (data, peran, asal, nama, jenis, isi) values (v_hasil.id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', v_hasil.status);
  else
    update rahasia.data set bidang = v_isi.bidang, terlibat = v_isi.terlibat, judul = btrim(v_isi.judul), status = v_isi.status, tanggal = v_isi.tanggal, selesai = v_isi.selesai,
      jumlah = v_isi.jumlah, orang = v_isi.orang, umum = coalesce(v_isi.umum, false), isi = v_isi.isi, diubah = now()
    where id = p_id returning * into v_hasil;
    select string_agg(k, ',' order by k) into v_beda from (
      select k from unnest(array['bidang', 'terlibat', 'judul', 'tanggal', 'selesai', 'jumlah', 'orang', 'umum']) k where to_jsonb(v_lama) -> k is distinct from to_jsonb(v_hasil) -> k
      union
      select k from unnest(j.kolom) k where v_lama.isi -> k is distinct from v_hasil.isi -> k) x;
    if v_beda is null and v_lama.status = v_hasil.status then
      return jsonb_build_object('data', rahasia.ringkas_data(v_hasil, true));
    end if;
    if v_beda is not null then
      insert into rahasia.catatan (data, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'ubah', v_beda);
    end if;
    if v_lama.status <> v_hasil.status then
      insert into rahasia.catatan (data, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', v_hasil.status);
    end if;
  end if;
  if p_jenis in ('rapat', 'kegiatan') then
    perform rahasia.ke_kalender(v_saya, v_hasil, true);
  end if;
  perform rahasia.kabari_data(v_saya, v_hasil, case when p_id is null then 'tambah' when v_lama.status <> v_hasil.status then v_hasil.status else 'ubah' end);
  return jsonb_build_object('data', rahasia.ringkas_data(v_hasil, true));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Mengganti status, menulis komentar, atau keduanya sekaligus.
create function public.jalankan_data(p_token text, p_id uuid, p_status text default null, p_isi text default null, p_tautan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_teks text := rahasia.isi_teks(p_isi);
  v_tautan text := rahasia.isi_teks(p_tautan);
  j rahasia.jenis;
  v_lama rahasia.data;
  v_hasil rahasia.data;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.data where id = p_id for update;
  if v_lama.id is null or not rahasia.lihat_data(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if v_saya.peran = 'anggota' then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  select * into j from rahasia.jenis where id = v_lama.jenis;
  v_hasil := v_lama;
  if p_status is distinct from v_lama.status and p_status is not null then
    if p_status <> all (j.status) then
      return jsonb_build_object('galat', 'isian-salah');
    end if;
    if v_saya.peran <> 'direktur' and (not rahasia.pengelola(v_saya, v_lama.bidang) or p_status <> all (coalesce(j.status_bidang, j.status)) or v_lama.status = any (j.kunci)) then
      return jsonb_build_object('galat', 'tidak-boleh');
    end if;
    if p_status in ('revisi', 'ditolak') and v_teks is null then
      return jsonb_build_object('galat', 'perlu-catatan');
    end if;
    update rahasia.data set status = p_status, diubah = now() where id = p_id returning * into v_hasil;
    insert into rahasia.catatan (data, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', p_status);
    if v_hasil.jenis in ('rapat', 'kegiatan') then
      perform rahasia.ke_kalender(v_saya, v_hasil, true);
    end if;
    -- Program kerja yang disetujui langsung masuk ke pantauan proker.
    if v_hasil.jenis = 'pengajuan' and p_status = 'disetujui' and v_hasil.isi ->> 'macam' = 'proker' then
      insert into rahasia.pantauan (proker, baru, nama, bidang, target, mulai, selesai)
      values (v_hasil.id::text, true, left(v_hasil.judul, 160), v_hasil.bidang, left(v_hasil.isi ->> 'tujuan', 600), v_hasil.tanggal, v_hasil.selesai)
      on conflict (proker) do nothing;
    end if;
  elsif v_teks is null and v_tautan is null then
    return jsonb_build_object('data', rahasia.ringkas_data(v_hasil, true));
  end if;
  if v_teks is not null or v_tautan is not null then
    if (select count(*) from rahasia.catatan where data = p_id) >= 500 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into rahasia.catatan (data, peran, asal, nama, jenis, isi, tautan) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'komentar', v_teks, v_tautan);
  end if;
  perform rahasia.kabari_data(v_saya, v_hasil, case when v_hasil.status <> v_lama.status then v_hasil.status else 'komentar' end, coalesce(v_teks, v_tautan));
  return jsonb_build_object('data', rahasia.ringkas_data(v_hasil, true));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_data(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.data;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.data where id = p_id for update;
  if v_lama.id is null or not rahasia.lihat_data(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if v_saya.peran <> 'direktur' and not rahasia.atur_data(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  delete from rahasia.data where id = p_id;
  if v_lama.jenis in ('rapat', 'kegiatan') then
    perform rahasia.ke_kalender(v_saya, v_lama, false);
  end if;
  perform rahasia.kabari_data(v_saya, v_lama, 'hapus');
  return '{}'::jsonb;
end;
$$;

-- Peserta, kehadiran, dan sertifikat ---------------------------------------------------

-- p_isi berisi beberapa orang sekaligus. Yang punya `id` diubah, yang lain ditambahkan. Nama yang sudah ada dilewati.
create function public.simpan_hadir(p_token text, p_data uuid, p_isi jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if not exists (select from rahasia.data d where d.id = p_data and d.jenis in ('rapat', 'kegiatan') and rahasia.pengelola(v_saya, d.bidang)) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if jsonb_array_length(p_isi) > 500 or (select count(*) from rahasia.hadir where data = p_data) + jsonb_array_length(p_isi) > 1500 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  perform rahasia.hitung('kerja');
  update rahasia.hadir h set nama = rahasia.rapikan_nama(x.nama), kontak = rahasia.isi_teks(x.kontak), asal = rahasia.isi_teks(x.asal), status = coalesce(x.status, h.status),
    nilai = x.nilai, catatan = rahasia.isi_teks(x.catatan)
  from jsonb_populate_recordset(null::rahasia.hadir, p_isi) x where x.id = h.id and h.data = p_data;
  insert into rahasia.hadir (data, peserta, anggota, nama, kontak, asal, status, nilai, catatan)
  select p_data, (select d.id from rahasia.data d where d.id = x.peserta and d.jenis = 'peserta'), x.anggota, rahasia.rapikan_nama(x.nama), rahasia.isi_teks(x.kontak), rahasia.isi_teks(x.asal),
    coalesce(x.status, 'terdaftar'), x.nilai, rahasia.isi_teks(x.catatan)
  from jsonb_populate_recordset(null::rahasia.hadir, p_isi) x where x.id is null
  on conflict do nothing;
  return '{}'::jsonb;
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_hadir(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  delete from rahasia.hadir h using rahasia.data d where h.id = p_id and d.id = h.data and rahasia.pengelola(v_saya, d.bidang);
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  perform rahasia.hitung('kerja');
  return '{}'::jsonb;
end;
$$;

-- Untuk semua yang hadir dan belum punya sertifikat dari kegiatan ini.
create function public.terbitkan_sertifikat(p_token text, p_data uuid, p_sebagai text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  d rahasia.data;
  v_n int;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into d from rahasia.data where id = p_data and jenis = 'kegiatan';
  if d.id is null or not rahasia.pengelola(v_saya, d.bidang) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if d.tanggal is null then
    return jsonb_build_object('galat', 'perlu-tanggal');
  end if;
  insert into rahasia.sertifikat (kode, data, hadir, nama, sebagai, kegiatan, bidang, mulai, selesai, penerbit)
  select rahasia.kode_acak(), d.id, h.id, h.nama, btrim(p_sebagai), d.judul, d.bidang, d.tanggal, d.selesai, case when v_saya.peran = 'direktur' then 'direktur' else 'kepala' end
  from rahasia.hadir h where h.data = d.id and h.status = 'hadir'
  on conflict (hadir) do nothing;
  get diagnostics v_n = row_count;
  if v_n > 0 then
    perform rahasia.kabari_data(v_saya, d, 'sertifikat', v_n || ' sertifikat');
  end if;
  return jsonb_build_object('n', v_n);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.cabut_sertifikat(p_token text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  delete from rahasia.sertifikat s where s.kode = p_kode and rahasia.pengelola(v_saya, s.bidang);
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  perform rahasia.hitung('kerja');
  return '{}'::jsonb;
end;
$$;

-- Lampiran berkas -------------------------------------------------------------------

create function rahasia.boleh_berkas(p_saya rahasia.sesi, b rahasia.berkas, p_ubah boolean) returns boolean
language sql stable set search_path = '' as $$
  select coalesce(case
    when p_ubah and p_saya.peran not in ('direktur', 'kepala', 'sekretaris') then false
    when b.data is not null then (select rahasia.lihat_data(p_saya, d) and (not p_ubah or rahasia.atur_data(p_saya, d) or (d.jenis = 'instruksi' and rahasia.pengelola(p_saya, d.bidang)))
      from rahasia.data d where d.id = b.data)
    when b.tugas is not null then (select rahasia.lihat_tugas(p_saya, t) from rahasia.tugas t where t.id = b.tugas)
    else (select rahasia.lihat_laporan(p_saya, l) and (not p_ubah or (p_saya.asal = l.bidang and l.status in ('draf', 'revisi'))) from rahasia.laporan l where l.id = b.laporan) end, false);
$$;

create function public.daftar_berkas(p_token text, p_ke jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_ke rahasia.berkas := jsonb_populate_record(null::rahasia.berkas, p_ke);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if not rahasia.boleh_berkas(v_saya, v_ke, false) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return jsonb_build_object('ubah', rahasia.boleh_berkas(v_saya, v_ke, true), 'berkas', (
    select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'nama', b.nama, 'ukuran', b.ukuran, 'dibuat', b.dibuat, 'pembuat', b.pembuat) order by b.dibuat), '[]')
    from rahasia.berkas b where b.lengkap and (b.data = v_ke.data or b.tugas = v_ke.tugas or b.laporan = v_ke.laporan)));
end;
$$;

-- Database gratisnya 500 MB, jadi seluruh lampiran dibatasi 200 MB.
create function public.mulai_berkas(p_token text, p_ke jsonb, p_nama text, p_ukuran int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_ke rahasia.berkas;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_ke := jsonb_populate_record(null::rahasia.berkas, p_ke);
  if not rahasia.boleh_berkas(v_saya, v_ke, true) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  delete from rahasia.berkas where not lengkap and dibuat < now() - interval '1 day';
  if (select coalesce(sum(ukuran), 0) from rahasia.berkas) + p_ukuran > 209715200
    or (select count(*) from rahasia.berkas b where b.data = v_ke.data or b.tugas = v_ke.tugas or b.laporan = v_ke.laporan) >= 20 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  perform rahasia.hitung('kerja');
  insert into rahasia.berkas (data, tugas, laporan, nama, ukuran, pembuat) values (v_ke.data, v_ke.tugas, v_ke.laporan, btrim(p_nama), p_ukuran, rahasia.pelaku(v_saya)) returning * into v_ke;
  return jsonb_build_object('id', v_ke.id);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'berkas-salah');
end;
$$;

create function public.kirim_berkas(p_token text, p_id uuid, p_urut int, p_isi text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  b rahasia.berkas;
  v_ada bigint;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into b from rahasia.berkas where id = p_id and not lengkap for update;
  if b.id is null or b.pembuat <> rahasia.pelaku(v_saya) or not rahasia.boleh_berkas(v_saya, b, true) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  insert into rahasia.potongan (berkas, urut, isi) values (p_id, p_urut, decode(p_isi, 'base64')) on conflict (berkas, urut) do update set isi = excluded.isi;
  select sum(octet_length(isi)) into v_ada from rahasia.potongan where berkas = p_id;
  if v_ada > b.ukuran then
    delete from rahasia.berkas where id = p_id;
    return jsonb_build_object('galat', 'berkas-salah');
  end if;
  if v_ada = b.ukuran then
    update rahasia.berkas set lengkap = true where id = p_id;
    insert into rahasia.catatan (data, tugas, laporan, peran, asal, nama, jenis, isi) values (b.data, b.tugas, b.laporan, v_saya.peran, v_saya.asal, v_saya.nama, 'ubah', 'lampiran ' || b.nama);
  end if;
  return jsonb_build_object('lengkap', v_ada = b.ukuran);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'berkas-salah');
end;
$$;

create function public.ambil_berkas(p_token text, p_id uuid, p_urut int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  b rahasia.berkas;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into b from rahasia.berkas where id = p_id and lengkap;
  if b.id is null or not rahasia.boleh_berkas(v_saya, b, false) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return jsonb_build_object(
    'isi', (select translate(encode(p.isi, 'base64'), E'\n', '') from rahasia.potongan p where p.berkas = p_id and p.urut = p_urut),
    'lanjut', exists (select from rahasia.potongan p where p.berkas = p_id and p.urut > p_urut));
end;
$$;

create function public.hapus_berkas(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  b rahasia.berkas;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into b from rahasia.berkas where id = p_id;
  if b.id is null or not rahasia.boleh_berkas(v_saya, b, true) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  delete from rahasia.berkas where id = p_id;
  perform rahasia.hitung('kerja');
  insert into rahasia.catatan (data, tugas, laporan, peran, asal, nama, jenis, isi) values (b.data, b.tugas, b.laporan, v_saya.peran, v_saya.asal, v_saya.nama, 'ubah', 'lampiran ' || b.nama || ' (dihapus)');
  return '{}'::jsonb;
end;
$$;

-- Kinerja dan kompetensi ------------------------------------------------------------------

-- Angka enam bulan terakhir per bidang, ditambah beban kerja dan kehadiran rapat setiap anggota.
create function public.kinerja(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_hari date := (now() at time zone 'Africa/Cairo')::date;
  v_awal date := (date_trunc('month', v_hari) - interval '5 months')::date;
  v_semua boolean := v_saya.peran in ('direktur', 'bph');
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran in ('anggota', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object(
    'bulanan', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
      select y.bidang, to_char(y.pada, 'YYYY-MM') bulan, y.apa, sum(y.n) n from (
        select t.bidang, (t.selesai_pada at time zone 'Africa/Cairo')::date pada, 'selesai' apa, 1 n from rahasia.tugas t where t.selesai_pada is not null
        union all
        select t.bidang, (t.selesai_pada at time zone 'Africa/Cairo')::date, 'tepat', 1 from rahasia.tugas t where t.selesai_pada is not null and (t.tenggat is null or (t.selesai_pada at time zone 'Africa/Cairo')::date <= t.tenggat)
        union all
        select t.bidang, t.tenggat, 'telat', 1 from rahasia.tugas t where t.tenggat < v_hari and (t.selesai_pada is null or (t.selesai_pada at time zone 'Africa/Cairo')::date > t.tenggat)
        union all
        select l.bidang, (l.diajukan_pada at time zone 'Africa/Cairo')::date, 'laporan', 1 from rahasia.laporan l where l.status <> 'draf' and l.diajukan_pada is not null
        union all
        select d.bidang, d.tanggal, 'kegiatan', 1 from rahasia.data d where d.jenis = 'kegiatan' and d.status = 'selesai' and d.bidang is not null
        union all
        select d.bidang, d.tanggal, 'peserta', 1 from rahasia.data d join rahasia.hadir h on h.data = d.id where d.jenis = 'kegiatan' and d.status = 'selesai' and d.bidang is not null
        union all
        select d.bidang, d.tanggal, 'hadir', 1 from rahasia.data d join rahasia.hadir h on h.data = d.id where d.jenis = 'kegiatan' and d.status = 'selesai' and d.bidang is not null and h.status = 'hadir'
        union all
        select d.bidang, d.tanggal, 'survei', s.nilai from rahasia.data d join rahasia.survei s on s.data = d.id where d.bidang is not null
        union all
        select d.bidang, d.tanggal, 'penilai', 1 from rahasia.data d join rahasia.survei s on s.data = d.id where d.bidang is not null
      ) y
      where y.pada >= v_awal and y.pada <= v_hari and (v_semua or y.bidang = v_saya.asal)
      group by 1, 2, 3) x),
    'terbuka', (select coalesce(jsonb_object_agg(x.bidang, x.n), '{}') from (
      select d.bidang, count(*) n from rahasia.data d where d.jenis = 'kendala' and d.status <> 'selesai' and (v_semua or d.bidang = v_saya.asal) group by d.bidang) x),
    'orang', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nama', a.nama, 'bidang', a.bidang, 'jabatan', a.jabatan,
        'aktif', (select count(*) from rahasia.tugas t where t.anggota = a.id and t.status <> 'selesai'),
        'telat', (select count(*) from rahasia.tugas t where t.anggota = a.id and t.status <> 'selesai' and t.tenggat < v_hari),
        'selesai', (select count(*) from rahasia.tugas t where t.anggota = a.id and t.status = 'selesai'),
        'rapat', (select count(*) from rahasia.hadir h join rahasia.data d on d.id = h.data where h.anggota = a.id and d.jenis = 'rapat' and h.status <> 'terdaftar'),
        'hadir', (select count(*) from rahasia.hadir h join rahasia.data d on d.id = h.data where h.anggota = a.id and d.jenis = 'rapat' and h.status = 'hadir')) order by a.nama), '[]')
      from rahasia.anggota a where a.status = 'aktif' and rahasia.pengelola(v_saya, a.bidang))
  );
end;
$$;

-- Bidang yang memegang modul sertifikasi melihat kompetensi semua anggota. Kepala bidang lain melihat bidangnya sendiri.
create function public.kompetensi(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran not in ('direktur', 'kepala', 'sekretaris') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object('anggota', (
    select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nama', a.nama, 'bidang', a.bidang, 'asal_ppi', a.asal_ppi, 'studi', a.studi, 'keahlian', a.keahlian,
      'sertifikasi', (select coalesce(jsonb_agg(d.judul order by d.tanggal desc nulls last), '[]') from rahasia.data d where d.orang = a.id and d.jenis = 'sertifikasi'),
      'prestasi', (select coalesce(jsonb_agg(jsonb_build_object('tanggal', r.tanggal, 'isi', r.isi) order by r.tanggal desc), '[]') from rahasia.riwayat_anggota r where r.anggota = a.id and r.jenis = 'pencapaian')) order by a.nama), '[]')
    from rahasia.anggota a where a.status = 'aktif' and (rahasia.pengelola(v_saya, a.bidang) or exists (select from rahasia.jenis j where j.id = 'sertifikasi' and j.hanya = v_saya.asal))));
end;
$$;

-- Administrator, akun, dan catatan aktivitas -----------------------------------------------------

create or replace function public.masuk(p_peran text, p_asal text default null, p_nama text default null, p_kode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_pusat boolean := p_peran in ('direktur', 'bph', 'admin');
  v_asal text := case when v_pusat then p_peran else p_asal end;
  v_nama text := case when p_peran in ('bph', 'admin', 'anggota') then rahasia.rapikan_nama(p_nama) end;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_sesi rahasia.sesi;
begin
  if coalesce(p_peran, '') not in ('direktur', 'bph', 'admin', 'kepala', 'sekretaris', 'anggota')
    or coalesce(v_asal, '') !~ '^[a-z0-9-]{2,40}$' or (not v_pusat and v_asal in ('direktur', 'bph', 'admin')) then
    return jsonb_build_object('galat', 'pilihan-salah');
  end if;
  if rahasia.kebanyakan('masuk', 40, '1 hour') or (p_peran <> 'anggota' and rahasia.kebanyakan('kode', 10, '15 minutes')) then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  if p_peran in ('bph', 'admin', 'anggota') and coalesce(char_length(v_nama), 0) not between 2 and 80 then
    return jsonb_build_object('galat', 'nama-salah');
  end if;
  if p_peran <> 'anggota' and not rahasia.kode_cocok(v_asal, p_kode) then
    perform rahasia.hitung('kode');
    return jsonb_build_object('galat', 'kode-salah');
  end if;

  perform rahasia.hitung('masuk');
  insert into rahasia.sesi (sidik, asal, peran, nama, sampai)
  values (sha256(convert_to(v_token, 'UTF8')), v_asal, p_peran, v_nama, now() + interval '30 days')
  returning * into v_sesi;
  insert into rahasia.aktivitas (peran, asal, nama, bagian, aksi, khusus, judul) values (p_peran, v_asal, v_nama, 'akun', 'masuk', true, 'Ruang Pengurus');
  return rahasia.profil(v_sesi) || jsonb_build_object('token', v_token);
end;
$$;

-- Administrator melihat dan mengganti kode bidang dan BPH. Kode Direktur dan kode Administrator hanya diatur Direktur.
create or replace function public.lihat_kode(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran not in ('direktur', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object('kode', (select coalesce(jsonb_object_agg(asal, kode), '{}') from rahasia.kode where kode is not null and (v_saya.peran = 'direktur' or asal <> 'admin')));
end;
$$;

create or replace function public.atur_kode(p_token text, p_asal text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_kode text := btrim(p_kode);
  v_rapi text := rahasia.rapikan(v_kode);
  v_direktur boolean := p_asal = 'direktur';
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran <> 'direktur' and (v_saya.peran <> 'admin' or p_asal in ('direktur', 'admin')) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  -- Kode Direktur membuka semua kode lain, jadi aturannya lebih ketat.
  if v_direktur and (char_length(v_rapi) < 8 or v_rapi !~ '[a-z]' or v_rapi !~ '[0-9]') then
    return jsonb_build_object('galat', 'kode-direktur-lemah');
  end if;
  if p_asal = 'admin' and char_length(v_rapi) < 8 then
    return jsonb_build_object('galat', 'kode-admin-lemah');
  end if;
  if v_kode is null or char_length(v_kode) > 60 or char_length(v_rapi) < 3 or v_rapi !~ '[a-z]' then
    return jsonb_build_object('galat', 'kode-lemah');
  end if;
  if v_direktur and exists (select from rahasia.kode where kode is not null and rahasia.rapikan(kode) = v_rapi)
    or not v_direktur and rahasia.kode_cocok('direktur', v_kode) then
    return jsonb_build_object('galat', 'kode-sama');
  end if;

  insert into rahasia.kode (asal, kode, sidik)
  values (p_asal, case when not v_direktur then v_kode end, case when v_direktur then extensions.crypt(v_rapi, extensions.gen_salt('bf', 10)) end)
  on conflict (asal) do update set kode = excluded.kode, sidik = excluded.sidik, diganti = now();
  delete from rahasia.sesi where asal = p_asal and peran <> 'anggota' and sidik <> v_saya.sidik;
  insert into rahasia.aktivitas (peran, asal, nama, bagian, aksi, khusus, judul) values (v_saya.peran, v_saya.asal, v_saya.nama, 'akun', 'kode', true, p_asal);
  return '{}'::jsonb;
exception
  when integrity_constraint_violation then
    return jsonb_build_object('galat', 'pilihan-salah');
end;
$$;

create function public.lihat_sistem(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran not in ('direktur', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object(
    'sesi', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'peran', s.peran, 'asal', s.asal, 'nama', s.nama, 'dibuat', s.dibuat, 'sampai', s.sampai, 'ini', s.id = v_saya.id) order by s.dibuat desc), '[]')
      from rahasia.sesi s where s.sampai > now()),
    'kode', (select coalesce(jsonb_agg(jsonb_build_object('asal', k.asal, 'diganti', k.diganti) order by k.asal), '[]') from rahasia.kode k),
    'ukuran', jsonb_build_object('database', pg_catalog.pg_database_size(pg_catalog.current_database()), 'berkas', (select coalesce(sum(b.ukuran), 0) from rahasia.berkas b), 'n_berkas', (select count(*) from rahasia.berkas)),
    'jumlah', (select jsonb_object_agg(x.apa, x.n) from (
      select 'anggota' apa, count(*) n from rahasia.anggota union all select 'tugas', count(*) from rahasia.tugas union all select 'laporan', count(*) from rahasia.laporan
      union all select 'jadwal', count(*) from public.jadwal union all select 'peserta kegiatan dan rapat', count(*) from rahasia.hadir union all select 'data modul', count(*) from rahasia.data) x)
  );
end;
$$;

create function public.akhiri_sesi(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_lama rahasia.sesi;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran not in ('direktur', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  delete from rahasia.sesi where id = p_id and (v_saya.peran = 'direktur' or peran <> 'direktur') returning * into v_lama;
  if v_lama.id is null then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  insert into rahasia.aktivitas (peran, asal, nama, bagian, aksi, khusus, judul) values (v_saya.peran, v_saya.asal, v_saya.nama, 'akun', 'akhiri', true, coalesce(v_lama.nama, v_lama.asal));
  return '{}'::jsonb;
end;
$$;

-- Administrator tidak melihat aktivitas yang khusus untuk Direktur, kecuali urusan akun, dan tidak melihat isinya.
create function public.log_aktivitas(p_token text, p_sebelum bigint default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_direktur boolean := v_saya.peran = 'direktur';
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran not in ('direktur', 'admin') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object('aktivitas', (select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc), '[]') from (
    select a.id, a.pada, a.peran, a.asal, a.nama, a.bagian, a.aksi, a.bidang, a.judul, case when v_direktur then a.isi end isi, case when v_direktur then a.rujukan end rujukan
    from rahasia.aktivitas a where (p_sebelum is null or a.id < p_sebelum) and (v_direktur or not a.khusus or a.bagian = 'akun') order by a.id desc limit 100) x));
end;
$$;

-- Yang dihapus bersama anggotanya: kehadiran, sertifikasi, mentoring, portofolio, dan data regenerasi (lewat relasi tabel).
create or replace function public.kabar(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_semua boolean := v_saya.peran in ('direktur', 'bph');
  v_hari date := (now() at time zone 'Africa/Cairo')::date;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'kabar', (select coalesce(jsonb_agg(to_jsonb(k) order by k.pada desc), '[]') from (
      select * from (
        select 'a' || a.id as id, a.pada, a.peran, a.asal, a.nama, a.bagian, a.aksi, a.bidang, a.rujukan, a.judul, a.isi
        from rahasia.aktivitas a left join rahasia.jenis j on j.id = a.bagian
        where a.bagian <> 'akun' and case v_saya.peran
          when 'direktur' then true
          when 'bph' then not a.khusus and a.bagian <> 'anggota' and coalesce(j.bph, true) and (a.bagian not in ('laporan', 'pengajuan') or a.aksi = 'disetujui')
          when 'anggota' then a.umum and not a.khusus and (a.bidang is null or a.bidang = v_saya.asal or v_saya.asal = any (a.untuk))
          when 'admin' then a.umum and not a.khusus and a.bidang is null
          else not a.khusus and (a.bidang is null or a.bidang = v_saya.asal or v_saya.asal = any (a.untuk)) end
        order by a.id desc limit 60) x
      union all
      select * from (
        select 'j' || r.id, r.pada, r.peran, r.asal, r.nama, 'jadwal', r.aksi, coalesce(r.sesudah, r.sebelum) ->> 'asal', null, coalesce(r.sesudah, r.sebelum) ->> 'nama', null
        from rahasia.riwayat r order by r.id desc limit 40) y
      order by pada desc limit 60) k),
    'pengumuman', (select coalesce(jsonb_agg(to_jsonb(p) order by p.penting desc, p.dibuat desc), '[]')
      from rahasia.pengumuman p where (p.sampai is null or p.sampai >= v_hari) and (v_semua or p.bidang is null or p.bidang = v_saya.asal)),
    'tenggat', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'judul', t.judul, 'bidang', t.bidang, 'tenggat', t.tenggat, 'penanggung', t.penanggung, 'untuk', t.untuk) order by t.tenggat), '[]')
      from rahasia.tugas t where t.status not in ('selesai', 'menunggu') and t.tenggat <= v_hari + 3 and rahasia.lihat_tugas(v_saya, t)),
    -- Rapat yang tampil di kalender sudah diingatkan dari sana.
    'rapat', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'judul', d.judul, 'bidang', d.bidang, 'tanggal', d.tanggal, 'jam', d.isi ->> 'jam', 'tempat', d.isi ->> 'tempat') order by d.tanggal, d.isi ->> 'jam'), '[]')
      from rahasia.data d where d.jenis = 'rapat' and d.status = 'terjadwal' and d.tanggal between v_hari and v_hari + 3 and not d.isi @> '{"kalender": true}' and rahasia.lihat_data(v_saya, d)),
    -- Yang menunggu keputusan orang yang bertanya.
    'menunggu', jsonb_build_object(
      'tugas', (select count(*) from rahasia.tugas t where t.status = 'menunggu' and rahasia.atur_tugas(v_saya, t) and (v_saya.peran <> 'direktur' or t.untuk = 'kepala')),
      'laporan', (select count(*) from rahasia.laporan l where case when v_saya.peran = 'direktur' then l.status = 'diajukan' else l.status = 'revisi' and rahasia.pengelola(v_saya, l.bidang) end),
      'pengajuan', (select count(*) from rahasia.data d where d.jenis = 'pengajuan' and case when v_saya.peran = 'direktur' then d.status = 'diajukan' else d.status = 'revisi' and rahasia.pengelola(v_saya, d.bidang) end),
      'instruksi', (select count(*) from rahasia.data d where d.jenis = 'instruksi' and d.status = 'terkirim' and v_saya.peran in ('kepala', 'sekretaris') and d.bidang = v_saya.asal),
      'kendala', (select count(*) from rahasia.data d where d.jenis = 'kendala' and d.status = 'terbuka' and v_saya.peran = 'direktur'),
      'masukan', (select count(*) from rahasia.data d where d.jenis = 'masukan' and d.status = 'baru' and v_saya.peran = 'direktur'))
  );
end;
$$;

-- Halaman umum, tanpa masuk --------------------------------------------------------------------

create function rahasia.sisa_kursi(d rahasia.data) returns int
language sql stable set search_path = '' as $$
  select case when d.isi ->> 'kuota' ~ '^[0-9]{1,5}$' then greatest(0, (d.isi ->> 'kuota')::int - (select count(*)::int from rahasia.hadir h where h.data = d.id)) end;
$$;

create function rahasia.buka_daftar(d rahasia.data) returns boolean
language sql stable set search_path = '' as $$
  select d.jenis = 'kegiatan' and d.umum and d.isi @> '{"daftar": true}' and d.status in ('rencana', 'berjalan')
    and coalesce(d.selesai, d.tanggal, 'infinity') >= (now() at time zone 'Africa/Cairo')::date;
$$;

create function public.kegiatan_publik() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'judul', d.judul, 'bidang', d.bidang, 'tanggal', d.tanggal, 'selesai', d.selesai, 'status', d.status,
    'jam', d.isi ->> 'jam', 'jam_selesai', d.isi ->> 'jam_selesai', 'tempat', d.isi ->> 'tempat', 'uraian', d.isi ->> 'uraian', 'pemateri', d.isi ->> 'pemateri',
    'sisa', rahasia.sisa_kursi(d), 'daftar', rahasia.buka_daftar(d), 'survei', d.isi @> '{"survei": true}') order by d.tanggal), '[]')
  from rahasia.data d where d.jenis = 'kegiatan' and d.umum and d.status <> 'batal' and (rahasia.buka_daftar(d) or d.isi @> '{"survei": true}');
$$;

-- p_jebakan adalah isian tersembunyi. Orang tidak melihatnya, jadi yang mengisinya hampir pasti robot.
create function public.daftar_kegiatan(p_id uuid, p_nama text, p_kontak text, p_asal text default null, p_jebakan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  d rahasia.data;
begin
  if rahasia.isi_teks(p_jebakan) is not null then
    return '{}'::jsonb;
  end if;
  if rahasia.kebanyakan('umum', 12, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  perform rahasia.hitung('umum');
  select * into d from rahasia.data where id = p_id for update;
  if d.id is null or not rahasia.buka_daftar(d) then
    return jsonb_build_object('galat', 'pendaftaran-tutup');
  end if;
  if rahasia.sisa_kursi(d) = 0 or (select count(*) from rahasia.hadir where data = p_id) >= 1000 then
    return jsonb_build_object('galat', 'kursi-habis');
  end if;
  if char_length(coalesce(btrim(p_kontak), '')) < 5 then
    return jsonb_build_object('galat', 'kontak-salah');
  end if;
  insert into rahasia.hadir (data, nama, kontak, asal, mandiri) values (p_id, rahasia.rapikan_nama(p_nama), btrim(p_kontak), rahasia.isi_teks(p_asal), true);
  return '{}'::jsonb;
exception
  when unique_violation then
    return jsonb_build_object('galat', 'sudah-daftar');
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'nama-salah');
end;
$$;

create function public.isi_survei(p_id uuid, p_nilai int, p_pesan text default null, p_jebakan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.isi_teks(p_jebakan) is not null then
    return '{}'::jsonb;
  end if;
  if rahasia.kebanyakan('umum', 12, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  perform rahasia.hitung('umum');
  if not exists (select from rahasia.data d where d.id = p_id and d.jenis = 'kegiatan' and d.umum and d.isi @> '{"survei": true}')
    or (select count(*) from rahasia.survei where data = p_id) >= 2000 then
    return jsonb_build_object('galat', 'survei-tutup');
  end if;
  insert into rahasia.survei (data, nilai, pesan) values (p_id, p_nilai, rahasia.isi_teks(p_pesan));
  return '{}'::jsonb;
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.peluang_publik() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'judul', d.judul, 'tenggat', d.selesai, 'kategori', d.isi ->> 'kategori', 'penyelenggara', d.isi ->> 'penyelenggara', 'lokasi', d.isi ->> 'lokasi',
    'uraian', d.isi ->> 'uraian', 'syarat', d.isi ->> 'syarat', 'tautan', d.isi ->> 'tautan') order by d.selesai nulls last, d.dibuat desc), '[]')
  from rahasia.data d where d.jenis = 'peluang' and d.umum and d.status = 'buka' and (d.selesai is null or d.selesai >= (now() at time zone 'Africa/Cairo')::date);
$$;

-- Tidak menyimpan siapa pengirimnya, dan jam kirimnya dibulatkan. Alamat jaringannya hanya dihitung selama satu jam untuk mencegah kiriman beruntun, dan tidak dihubungkan ke isinya.
create function public.kirim_masukan(p_kategori text, p_isi text, p_jebakan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_teks text := rahasia.isi_teks(p_isi);
  d rahasia.data;
begin
  if rahasia.isi_teks(p_jebakan) is not null then
    return '{}'::jsonb;
  end if;
  if rahasia.kebanyakan('masukan', 5, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  if coalesce(p_kategori, '') not in ('kritik', 'saran', 'apresiasi', 'pertanyaan') or coalesce(char_length(v_teks), 0) not between 10 and 3000 then
    return jsonb_build_object('galat', 'masukan-pendek');
  end if;
  if (select count(*) from rahasia.data where jenis = 'masukan') >= 3000 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  perform rahasia.hitung('masukan');
  insert into rahasia.data (jenis, dibuat, diubah, judul, status, tanggal, isi)
  values ('masukan', date_trunc('day', now()), date_trunc('day', now()), left(regexp_replace(v_teks, '\s+', ' ', 'g'), 80), 'baru', (now() at time zone 'Africa/Cairo')::date, jsonb_build_object('kategori', p_kategori, 'uraian', v_teks))
  returning * into d;
  insert into rahasia.aktivitas (pada, peran, asal, bagian, aksi, khusus, rujukan, judul) values (date_trunc('hour', now()), 'umum', 'umum', 'masukan', 'tambah', true, d.id::text, d.judul);
  return '{}'::jsonb;
end;
$$;

create function public.cek_sertifikat(p_kode text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('sertifikat', (
    select jsonb_build_object('kode', s.kode, 'nama', s.nama, 'sebagai', s.sebagai, 'kegiatan', s.kegiatan, 'bidang', s.bidang, 'mulai', s.mulai, 'selesai', s.selesai, 'dibuat', s.dibuat)
    from rahasia.sertifikat s where rahasia.rapikan(s.kode) = rahasia.rapikan(p_kode)));
$$;

revoke execute on all functions in schema rahasia from public, anon, authenticated;
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('daftar_data', 'buka_data', 'simpan_data', 'jalankan_data', 'hapus_data', 'simpan_hadir', 'hapus_hadir', 'terbitkan_sertifikat', 'cabut_sertifikat',
      'daftar_berkas', 'mulai_berkas', 'kirim_berkas', 'ambil_berkas', 'hapus_berkas', 'kinerja', 'kompetensi', 'masuk', 'lihat_kode', 'atur_kode', 'lihat_sistem', 'akhiri_sesi', 'log_aktivitas', 'kabar',
      'kegiatan_publik', 'daftar_kegiatan', 'isi_survei', 'peluang_publik', 'kirim_masukan', 'cek_sertifikat') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to anon', f);
  end loop;
end;
$$;
