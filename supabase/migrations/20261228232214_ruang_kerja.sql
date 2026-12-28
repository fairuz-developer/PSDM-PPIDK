-- Ruang kerja pengurus: anggota, tugas, pantauan proker, laporan, pengumuman, dan catatan aktivitas.
-- Direktur mengatur semuanya. Kepala dan Sekretaris mengatur bidangnya sendiri. BPH hanya melihat.
-- Anggota masuk tanpa kode, jadi yang terlihat olehnya harus dianggap terlihat umum: tidak ada kontak dan laporan.

create table rahasia.anggota (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 2 and 80),
  bidang text not null check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  jabatan text not null default 'Anggota' check (char_length(jabatan) between 2 and 60),
  asal_ppi text check (char_length(asal_ppi) <= 80),
  studi text check (char_length(studi) <= 120),
  whatsapp text check (whatsapp ~ '^\+?[0-9 ()-]{8,20}$'),
  email text check (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  foto text check (char_length(foto) <= 60000 and foto ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/=]+$'),
  keahlian text[] not null default '{}' check (cardinality(keahlian) <= 20 and char_length(array_to_string(keahlian, '')) <= 800),
  bergabung date,
  status text not null default 'aktif' check (status in ('aktif', 'nonaktif', 'alumni')),
  catatan text check (char_length(catatan) <= 1000),
  -- Nama, jabatan, asal PPI, dan fotonya tampil di halaman Struktur yang terbuka untuk umum.
  tampil boolean not null default false,
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);

create table rahasia.riwayat_anggota (
  id bigint generated always as identity primary key,
  anggota uuid not null references rahasia.anggota on delete cascade,
  jenis text not null check (jenis in ('kegiatan', 'pencapaian', 'keanggotaan')),
  tanggal date not null,
  isi text not null check (char_length(isi) between 2 and 300)
);
create index on rahasia.riwayat_anggota (anggota);

-- Siapa memegang jabatan apa, dari kapan sampai kapan. `bidang` berisi 'direktur' untuk jabatan Direktur.
create table rahasia.riwayat_jabatan (
  id bigint generated always as identity primary key,
  anggota uuid references rahasia.anggota on delete set null,
  bidang text not null check (bidang ~ '^[a-z0-9-]{2,40}$'),
  jabatan text not null check (char_length(jabatan) between 2 and 60),
  nama text not null check (char_length(nama) between 2 and 80),
  mulai date not null,
  selesai date check (selesai >= mulai)
);

create table rahasia.tugas (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (char_length(judul) between 3 and 160),
  deskripsi text check (char_length(deskripsi) <= 4000),
  bidang text not null check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  -- 'kepala' untuk tugas dari Direktur, 'anggota' untuk tugas yang dibagikan di dalam bidang.
  untuk text not null check (untuk in ('kepala', 'anggota')),
  anggota uuid references rahasia.anggota on delete set null,
  penanggung text check (char_length(penanggung) <= 80),
  prioritas text not null default 'sedang' check (prioritas in ('rendah', 'sedang', 'tinggi')),
  tenggat date,
  status text not null default 'belum' check (status in ('belum', 'dikerjakan', 'menunggu', 'revisi', 'selesai')),
  progres int not null default 0 check (progres between 0 and 100),
  -- `id` proker, dan tugas Direktur yang dibagi menjadi tugas ini.
  proker text check (proker ~ '^[a-z0-9-]{2,60}$'),
  induk uuid references rahasia.tugas on delete set null,
  pemberi text not null default '' check (char_length(pemberi) <= 160),
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now(),
  selesai_pada timestamptz
);
create index on rahasia.tugas (bidang, status);
create index on rahasia.tugas (induk);

-- Pemantauan proker. `proker` berisi `id` di content/proker.json, atau id baru kalau prokernya ditambahkan di website.
create table rahasia.pantauan (
  proker text primary key check (proker ~ '^[a-z0-9-]{2,60}$'),
  baru boolean not null default false,
  nama text not null check (char_length(nama) between 2 and 160),
  bidang text not null check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  penanggung text check (char_length(penanggung) <= 160),
  target text check (char_length(target) <= 600),
  realisasi text check (char_length(realisasi) <= 600),
  persen int not null default 0 check (persen between 0 and 100),
  status text not null default 'rencana' check (status in ('rencana', 'berjalan', 'tertunda', 'selesai', 'batal')),
  mulai date,
  selesai date check (selesai >= mulai),
  kendala text check (char_length(kendala) <= 1500),
  tindak_lanjut text check (char_length(tindak_lanjut) <= 1500),
  diubah timestamptz not null default now()
);

create table rahasia.laporan (
  id uuid primary key default gen_random_uuid(),
  bidang text not null check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  jenis text not null check (jenis in ('mingguan', 'bulanan', 'proker', 'evaluasi')),
  judul text not null check (char_length(judul) between 3 and 160),
  mulai date not null,
  selesai date not null check (selesai >= mulai),
  proker text check (proker ~ '^[a-z0-9-]{2,60}$'),
  kegiatan text check (char_length(kegiatan) <= 8000),
  capaian text check (char_length(capaian) <= 8000),
  kendala text check (char_length(kendala) <= 8000),
  evaluasi text check (char_length(evaluasi) <= 8000),
  tindak_lanjut text check (char_length(tindak_lanjut) <= 8000),
  -- Tautan foto atau berkas hasil kegiatan.
  tautan text[] not null default '{}' check (cardinality(tautan) <= 10 and char_length(array_to_string(tautan, '')) <= 4000),
  status text not null default 'draf' check (status in ('draf', 'diajukan', 'revisi', 'disetujui')),
  penulis text not null default '' check (char_length(penulis) <= 160),
  diajukan_pada timestamptz,
  diperiksa_pada timestamptz,
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);

-- Komentar, lampiran, dan riwayat satu tugas atau satu laporan.
create table rahasia.catatan (
  id bigint generated always as identity primary key,
  tugas uuid references rahasia.tugas on delete cascade,
  laporan uuid references rahasia.laporan on delete cascade,
  pada timestamptz not null default now(),
  peran text not null,
  asal text not null,
  nama text,
  jenis text not null check (jenis in ('komentar', 'status', 'ubah')),
  isi text check (char_length(isi) <= 2000),
  tautan text check (char_length(tautan) <= 500 and tautan ~ '^https?://[^\s]+$'),
  check (num_nonnulls(tugas, laporan) = 1)
);
create index on rahasia.catatan (tugas);
create index on rahasia.catatan (laporan);

create table rahasia.pengumuman (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (char_length(judul) between 3 and 160),
  isi text not null check (char_length(isi) between 3 and 4000),
  -- Kosong berarti untuk seluruh direktorat.
  bidang text check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  penting boolean not null default false,
  sampai date,
  penulis text not null default '' check (char_length(penulis) <= 160),
  dibuat timestamptz not null default now()
);

-- Siapa melakukan apa. Dipakai untuk kabar, notifikasi, dan catatan aktivitas. Disimpan satu tahun.
create table rahasia.aktivitas (
  id bigint generated always as identity primary key,
  pada timestamptz not null default now(),
  peran text not null,
  asal text not null,
  nama text,
  bagian text not null check (bagian in ('tugas', 'proker', 'laporan', 'anggota', 'pengumuman')),
  aksi text not null,
  -- Kosong berarti untuk seluruh direktorat.
  bidang text,
  -- Boleh dilihat anggota.
  umum boolean not null default false,
  rujukan text,
  judul text not null,
  isi text
);
create index on rahasia.aktivitas (pada);
create index on rahasia.aktivitas (bagian, rujukan);

do $$
declare t text;
begin
  foreach t in array array['anggota', 'riwayat_anggota', 'riwayat_jabatan', 'tugas', 'pantauan', 'laporan', 'catatan', 'pengumuman', 'aktivitas'] loop
    execute format('alter table rahasia.%I enable row level security', t);
    execute format('revoke all on rahasia.%I from public, anon, authenticated', t);
  end loop;
end;
$$;

-- Aturan bersama ------------------------------------------------------------

create function rahasia.isi_teks(p text) returns text language sql immutable set search_path = '' as $$ select nullif(btrim(p), '') $$;

create function rahasia.pengelola(p_saya rahasia.sesi, p_bidang text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_saya.peran = 'direktur' or (p_saya.peran in ('kepala', 'sekretaris') and p_saya.asal = p_bidang), false);
$$;

-- Tugas dari Direktur hanya bisa diatur Direktur. Kepala dan Sekretaris mengatur tugas yang mereka bagikan.
create function rahasia.atur_tugas(p_saya rahasia.sesi, p_tugas rahasia.tugas) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_saya.peran = 'direktur' or (p_tugas.untuk = 'anggota' and rahasia.pengelola(p_saya, p_tugas.bidang)), false);
$$;

create function rahasia.lihat_tugas(p_saya rahasia.sesi, p_tugas rahasia.tugas) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_saya.peran in ('direktur', 'bph')
    or (p_saya.asal = p_tugas.bidang and (p_saya.peran in ('kepala', 'sekretaris') or p_tugas.untuk = 'anggota')), false);
$$;

create function rahasia.lihat_laporan(p_saya rahasia.sesi, p_laporan rahasia.laporan) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(case p_saya.peran
    when 'direktur' then p_laporan.status <> 'draf'
    when 'bph' then p_laporan.status = 'disetujui'
    when 'anggota' then false
    else p_saya.asal = p_laporan.bidang end, false);
$$;

-- Penolakan yang sama untuk semua fungsi yang menulis. Kosong berarti boleh lanjut.
create function rahasia.tolak_kerja(p_saya rahasia.sesi) returns jsonb
language plpgsql set search_path = '' as $$
begin
  if p_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if p_saya.peran = 'bph' then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if rahasia.kebanyakan('kerja', case when p_saya.peran = 'anggota' then 60 else 400 end, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  return null;
end;
$$;

create function rahasia.kabari(p_saya rahasia.sesi, p_bagian text, p_aksi text, p_bidang text, p_umum boolean, p_rujukan text, p_judul text, p_isi text default null)
returns void language plpgsql set search_path = '' as $$
begin
  perform rahasia.hitung('kerja');
  delete from rahasia.aktivitas where pada < now() - interval '1 year';
  insert into rahasia.aktivitas (peran, asal, nama, bagian, aksi, bidang, umum, rujukan, judul, isi)
  values (p_saya.peran, p_saya.asal, p_saya.nama, p_bagian, p_aksi, p_bidang, p_umum, p_rujukan, p_judul, left(p_isi, 300));
end;
$$;

create function rahasia.ringkas_tugas(t rahasia.tugas) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(t) || jsonb_build_object('komentar', (select count(*) from rahasia.catatan c where c.tugas = t.id and c.jenis = 'komentar'));
$$;

-- Tugas -----------------------------------------------------------------------

create function public.daftar_tugas(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'tugas', (select coalesce(jsonb_agg(rahasia.ringkas_tugas(t) order by t.tenggat nulls last, t.dibuat desc), '[]')
      from rahasia.tugas t where rahasia.lihat_tugas(v_saya, t)),
    -- Pilihan penanggung jawab, untuk yang boleh membagi tugas.
    'anggota', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'nama', a.nama, 'bidang', a.bidang, 'jabatan', a.jabatan) order by a.nama), '[]')
      from rahasia.anggota a where a.status = 'aktif' and rahasia.pengelola(v_saya, a.bidang))
  );
end;
$$;

create function public.buka_tugas(p_token text, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tugas rahasia.tugas;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into v_tugas from rahasia.tugas where id = p_id;
  if v_tugas.id is null or not rahasia.lihat_tugas(v_saya, v_tugas) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return jsonb_build_object(
    'tugas', rahasia.ringkas_tugas(v_tugas),
    'catatan', (select coalesce(jsonb_agg(to_jsonb(c) - 'tugas' - 'laporan' order by c.id), '[]') from rahasia.catatan c where c.tugas = p_id)
  );
end;
$$;

create function public.simpan_tugas(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.tugas;
  v_lama rahasia.tugas;
  v_hasil rahasia.tugas;
  v_beda text;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.tugas, p_isi);
  if p_id is not null then
    select * into v_lama from rahasia.tugas where id = p_id for update;
    if not found then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
    if not rahasia.atur_tugas(v_saya, v_lama) then
      return jsonb_build_object('galat', 'tidak-boleh');
    end if;
  end if;
  if not rahasia.atur_tugas(v_saya, v_isi) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;

  v_isi.judul := btrim(v_isi.judul);
  v_isi.deskripsi := rahasia.isi_teks(v_isi.deskripsi);
  v_isi.proker := rahasia.isi_teks(v_isi.proker);
  v_isi.penanggung := case when v_isi.untuk = 'anggota' then rahasia.isi_teks(v_isi.penanggung) end;
  if v_isi.untuk = 'kepala' then
    v_isi.anggota := null;
  elsif v_isi.anggota is not null then
    select nama into v_isi.penanggung from rahasia.anggota where id = v_isi.anggota and bidang = v_isi.bidang;
    if not found then
      return jsonb_build_object('galat', 'isian-salah');
    end if;
  end if;
  -- Tugas dari Direktur dipecah satu tingkat saja, di bidang yang sama.
  if v_isi.induk is not null and not exists (select from rahasia.tugas where id = v_isi.induk and untuk = 'kepala' and bidang = v_isi.bidang and v_isi.untuk = 'anggota') then
    return jsonb_build_object('galat', 'isian-salah');
  end if;

  if v_lama.id is null then
    if (select count(*) from rahasia.tugas) >= 5000 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into rahasia.tugas (judul, deskripsi, bidang, untuk, anggota, penanggung, prioritas, tenggat, proker, induk, pemberi)
    values (v_isi.judul, v_isi.deskripsi, v_isi.bidang, v_isi.untuk, v_isi.anggota, v_isi.penanggung, coalesce(v_isi.prioritas, 'sedang'), v_isi.tenggat,
      v_isi.proker, v_isi.induk, left(btrim(coalesce(p_isi ->> 'pemberi', '')), 160))
    returning * into v_hasil;
    insert into rahasia.catatan (tugas, peran, asal, nama, jenis, isi) values (v_hasil.id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', 'belum');
  else
    update rahasia.tugas set
      judul = v_isi.judul, deskripsi = v_isi.deskripsi, bidang = v_isi.bidang, untuk = v_isi.untuk, anggota = v_isi.anggota, penanggung = v_isi.penanggung,
      prioritas = coalesce(v_isi.prioritas, 'sedang'), tenggat = v_isi.tenggat, proker = v_isi.proker, induk = v_isi.induk, diubah = now()
    where id = p_id
    returning * into v_hasil;
    select string_agg(k.nama, ', ' order by k.urut) into v_beda
    from (values (1, 'judul', 'judul'), (2, 'deskripsi', 'deskripsi'), (3, 'bidang', 'bidang'), (4, 'untuk', 'penerima'), (5, 'penanggung', 'penanggung jawab'),
      (6, 'prioritas', 'prioritas'), (7, 'tenggat', 'tenggat'), (8, 'proker', 'proker'), (9, 'induk', 'tugas induk')) k(urut, kolom, nama)
    where to_jsonb(v_lama) -> k.kolom is distinct from to_jsonb(v_hasil) -> k.kolom;
    if v_beda is null then
      return jsonb_build_object('tugas', rahasia.ringkas_tugas(v_hasil));
    end if;
    insert into rahasia.catatan (tugas, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'ubah', v_beda);
  end if;
  perform rahasia.kabari(v_saya, 'tugas', case when p_id is null then 'tambah' else 'ubah' end, v_hasil.bidang, v_hasil.untuk = 'anggota',
    v_hasil.id::text, v_hasil.judul, coalesce(v_beda, v_hasil.penanggung));
  return jsonb_build_object('tugas', rahasia.ringkas_tugas(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Yang mengerjakan bisa memulai, menulis progres, dan mengajukan. Yang memberi tugas menyetujui atau meminta revisi.
create function public.jalankan_tugas(p_token text, p_id uuid, p_status text default null, p_progres int default null, p_isi text default null, p_tautan text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_teks text := rahasia.isi_teks(p_isi);
  v_tautan text := rahasia.isi_teks(p_tautan);
  v_lama rahasia.tugas;
  v_hasil rahasia.tugas;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.tugas where id = p_id for update;
  if v_lama.id is null or not rahasia.lihat_tugas(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if (p_status is not null or p_progres is not null) and not rahasia.atur_tugas(v_saya, v_lama)
    and (v_lama.status = 'selesai' or coalesce(p_status, 'belum') not in ('belum', 'dikerjakan', 'menunggu')) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_status = 'revisi' and v_teks is null then
    return jsonb_build_object('galat', 'perlu-catatan');
  end if;
  if (select count(*) from rahasia.catatan where tugas = p_id) >= 500 then
    return jsonb_build_object('galat', 'penuh');
  end if;

  update rahasia.tugas set
    status = coalesce(p_status, status),
    progres = case when p_status = 'selesai' then 100 else coalesce(p_progres, progres) end,
    selesai_pada = case when coalesce(p_status, status) = 'selesai' then coalesce(selesai_pada, now()) end,
    diubah = now()
  where id = p_id
  returning * into v_hasil;
  if v_hasil.status <> v_lama.status or v_hasil.progres <> v_lama.progres then
    insert into rahasia.catatan (tugas, peran, asal, nama, jenis, isi)
    values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', case when v_hasil.status <> v_lama.status then v_hasil.status else v_hasil.progres || '%' end);
  end if;
  if v_teks is not null or v_tautan is not null then
    insert into rahasia.catatan (tugas, peran, asal, nama, jenis, isi, tautan)
    values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'komentar', v_teks, v_tautan);
  end if;
  perform rahasia.kabari(v_saya, 'tugas',
    case when v_hasil.status <> v_lama.status then v_hasil.status when v_hasil.progres <> v_lama.progres then 'progres' else 'komentar' end,
    v_hasil.bidang, v_hasil.untuk = 'anggota', p_id::text, v_hasil.judul,
    coalesce(v_teks, case when v_hasil.progres <> v_lama.progres then v_hasil.progres || '%' end, v_tautan));
  return jsonb_build_object('tugas', rahasia.ringkas_tugas(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_tugas(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.tugas;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.tugas where id = p_id;
  if v_lama.id is null then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if not rahasia.atur_tugas(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  delete from rahasia.tugas where id = p_id;
  perform rahasia.kabari(v_saya, 'tugas', 'hapus', v_lama.bidang, v_lama.untuk = 'anggota', null, v_lama.judul);
  return '{}'::jsonb;
end;
$$;

-- Pantauan proker -----------------------------------------------------------------

create function public.daftar_pantauan(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'pantauan', (select coalesce(jsonb_agg(case when v_saya.peran = 'anggota' then to_jsonb(p) - 'kendala' - 'tindak_lanjut' else to_jsonb(p) end order by p.nama), '[]')
      from rahasia.pantauan p where v_saya.peran in ('direktur', 'bph') or p.bidang = v_saya.asal),
    'tugas', (select coalesce(jsonb_object_agg(x.proker, x.n), '{}') from (
      select t.proker, jsonb_build_object('semua', count(*), 'selesai', count(*) filter (where t.status = 'selesai')) n
      from rahasia.tugas t where t.proker is not null and rahasia.lihat_tugas(v_saya, t) group by t.proker) x),
    'riwayat', (select coalesce(jsonb_agg(to_jsonb(r) - 'umum' order by r.id desc), '[]') from (
      select * from rahasia.aktivitas where bagian = 'proker' and (v_saya.peran in ('direktur', 'bph') or bidang = v_saya.asal) order by id desc limit 200) r)
  );
end;
$$;

create function public.simpan_pantauan(p_token text, p_proker text, p_isi jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.pantauan;
  v_lama rahasia.pantauan;
  v_hasil rahasia.pantauan;
  v_beda text;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.pantauan, p_isi);
  select * into v_lama from rahasia.pantauan where proker = p_proker for update;
  if not rahasia.pengelola(v_saya, v_isi.bidang) or (v_lama.proker is not null and not rahasia.pengelola(v_saya, v_lama.bidang)) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if v_lama.proker is null and (select count(*) from rahasia.pantauan) >= 500 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  insert into rahasia.pantauan (proker, baru, nama, bidang, penanggung, target, realisasi, persen, status, mulai, selesai, kendala, tindak_lanjut)
  values (coalesce(p_proker, gen_random_uuid()::text), p_proker is null, btrim(v_isi.nama), v_isi.bidang, rahasia.isi_teks(v_isi.penanggung), rahasia.isi_teks(v_isi.target),
    rahasia.isi_teks(v_isi.realisasi), case when v_isi.status = 'selesai' then 100 else coalesce(v_isi.persen, 0) end, coalesce(v_isi.status, 'rencana'),
    v_isi.mulai, v_isi.selesai, rahasia.isi_teks(v_isi.kendala), rahasia.isi_teks(v_isi.tindak_lanjut))
  on conflict (proker) do update set
    nama = excluded.nama, bidang = excluded.bidang, penanggung = excluded.penanggung, target = excluded.target, realisasi = excluded.realisasi, persen = excluded.persen,
    status = excluded.status, mulai = excluded.mulai, selesai = excluded.selesai, kendala = excluded.kendala, tindak_lanjut = excluded.tindak_lanjut, diubah = now()
  returning * into v_hasil;

  -- Isi kendala tidak ditulis di sini, karena catatan proker bisa dilihat anggota.
  select string_agg(b, ', ') into v_beda from (values
    (case when v_hasil.persen is distinct from coalesce(v_lama.persen, 0) then v_hasil.persen || '%' end),
    (case when v_hasil.status is distinct from coalesce(v_lama.status, 'rencana') then 'status ' || v_hasil.status end),
    (case when v_hasil.target is distinct from v_lama.target then 'target' end),
    (case when v_hasil.realisasi is distinct from v_lama.realisasi then 'realisasi' end),
    (case when v_hasil.kendala is distinct from v_lama.kendala then 'kendala' end),
    (case when v_hasil.tindak_lanjut is distinct from v_lama.tindak_lanjut then 'tindak lanjut' end),
    (case when v_lama.proker is not null and v_hasil.penanggung is distinct from v_lama.penanggung then 'penanggung jawab' end),
    (case when v_lama.proker is not null and (v_hasil.mulai, v_hasil.selesai) is distinct from (v_lama.mulai, v_lama.selesai) then 'jadwal' end)) x(b);
  if v_beda is not null or p_proker is null then
    perform rahasia.kabari(v_saya, 'proker', case when p_proker is null then 'tambah' else 'ubah' end, v_hasil.bidang, true, v_hasil.proker, v_hasil.nama, v_beda);
  end if;
  return jsonb_build_object('pantauan', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Hanya untuk proker yang ditambahkan di website.
create function public.hapus_pantauan(p_token text, p_proker text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.pantauan;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.pantauan where proker = p_proker and baru;
  if v_lama.proker is null then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if not rahasia.pengelola(v_saya, v_lama.bidang) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  delete from rahasia.pantauan where proker = p_proker;
  perform rahasia.kabari(v_saya, 'proker', 'hapus', v_lama.bidang, true, null, v_lama.nama);
  return '{}'::jsonb;
end;
$$;

-- Laporan ------------------------------------------------------------------------

create function public.daftar_laporan(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('laporan', (
    select coalesce(jsonb_agg(to_jsonb(l) order by l.selesai desc, l.dibuat desc), '[]') from rahasia.laporan l where rahasia.lihat_laporan(v_saya, l)));
end;
$$;

create function public.buka_laporan(p_token text, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_laporan rahasia.laporan;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into v_laporan from rahasia.laporan where id = p_id;
  if v_laporan.id is null or not rahasia.lihat_laporan(v_saya, v_laporan) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return jsonb_build_object('laporan', to_jsonb(v_laporan), 'catatan', (
    select coalesce(jsonb_agg(to_jsonb(c) - 'tugas' - 'laporan' order by c.id), '[]') from rahasia.catatan c where c.laporan = p_id));
end;
$$;

-- Ditulis Kepala atau Sekretaris Bidang. Setelah diajukan, isinya terkunci sampai Direktur meminta revisi.
create function public.simpan_laporan(p_token text, p_isi jsonb, p_id uuid default null, p_ajukan boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.laporan;
  v_lama rahasia.laporan;
  v_hasil rahasia.laporan;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if v_saya.peran not in ('kepala', 'sekretaris') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  v_isi := jsonb_populate_record(null::rahasia.laporan, p_isi);
  if p_id is not null then
    select * into v_lama from rahasia.laporan where id = p_id and bidang = v_saya.asal for update;
    if not found then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
    if v_lama.status not in ('draf', 'revisi') then
      return jsonb_build_object('galat', 'terkunci');
    end if;
  elsif (select count(*) from rahasia.laporan) >= 3000 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  if p_ajukan and coalesce(rahasia.isi_teks(v_isi.kegiatan), rahasia.isi_teks(v_isi.capaian)) is null then
    return jsonb_build_object('galat', 'laporan-kosong');
  end if;
  v_isi.tautan := array(select btrim(t) from unnest(coalesce(v_isi.tautan, '{}')) t where btrim(t) <> '');
  if exists (select from unnest(v_isi.tautan) t where t !~ '^https?://[^\s]+$') then
    return jsonb_build_object('galat', 'tautan-salah');
  end if;

  if p_id is null then
    insert into rahasia.laporan (bidang, jenis, judul, mulai, selesai) values (v_saya.asal, v_isi.jenis, btrim(v_isi.judul), v_isi.mulai, v_isi.selesai)
    returning id into p_id;
  end if;
  update rahasia.laporan set
    jenis = v_isi.jenis, judul = btrim(v_isi.judul), mulai = v_isi.mulai, selesai = v_isi.selesai, proker = rahasia.isi_teks(v_isi.proker),
    kegiatan = rahasia.isi_teks(v_isi.kegiatan), capaian = rahasia.isi_teks(v_isi.capaian), kendala = rahasia.isi_teks(v_isi.kendala),
    evaluasi = rahasia.isi_teks(v_isi.evaluasi), tindak_lanjut = rahasia.isi_teks(v_isi.tindak_lanjut), tautan = v_isi.tautan,
    penulis = left(btrim(coalesce(p_isi ->> 'penulis', '')), 160),
    status = case when p_ajukan then 'diajukan' else status end, diajukan_pada = case when p_ajukan then now() else diajukan_pada end, diubah = now()
  where id = p_id
  returning * into v_hasil;
  if p_ajukan then
    insert into rahasia.catatan (laporan, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', 'diajukan');
    perform rahasia.kabari(v_saya, 'laporan', 'diajukan', v_hasil.bidang, false, p_id::text, v_hasil.judul);
  else
    perform rahasia.hitung('kerja');
  end if;
  return jsonb_build_object('laporan', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.periksa_laporan(p_token text, p_id uuid, p_setuju boolean, p_isi text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_teks text := rahasia.isi_teks(p_isi);
  v_hasil rahasia.laporan;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if v_saya.peran <> 'direktur' then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if not p_setuju and v_teks is null then
    return jsonb_build_object('galat', 'perlu-catatan');
  end if;
  update rahasia.laporan set status = case when p_setuju then 'disetujui' else 'revisi' end, diperiksa_pada = now(), diubah = now()
  where id = p_id and status = 'diajukan'
  returning * into v_hasil;
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  insert into rahasia.catatan (laporan, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'status', v_hasil.status);
  if v_teks is not null then
    insert into rahasia.catatan (laporan, peran, asal, nama, jenis, isi) values (p_id, v_saya.peran, v_saya.asal, v_saya.nama, 'komentar', v_teks);
  end if;
  perform rahasia.kabari(v_saya, 'laporan', v_hasil.status, v_hasil.bidang, false, p_id::text, v_hasil.judul, v_teks);
  return jsonb_build_object('laporan', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Bidang hanya bisa menghapus laporannya yang belum disetujui.
create function public.hapus_laporan(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.laporan;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.laporan where id = p_id;
  if v_lama.id is null or not rahasia.lihat_laporan(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if v_saya.peran <> 'direktur' and v_lama.status = 'disetujui' then
    return jsonb_build_object('galat', 'terkunci');
  end if;
  delete from rahasia.laporan where id = p_id;
  if v_lama.status <> 'draf' then
    perform rahasia.kabari(v_saya, 'laporan', 'hapus', v_lama.bidang, false, null, v_lama.judul);
  end if;
  return '{}'::jsonb;
end;
$$;

-- Anggota ------------------------------------------------------------------------

create function public.daftar_anggota(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if v_saya.peran in ('bph', 'anggota') then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  return jsonb_build_object(
    'anggota', (select coalesce(jsonb_agg((to_jsonb(a) - 'foto') || jsonb_build_object('berfoto', a.foto is not null) order by a.nama), '[]')
      from rahasia.anggota a where rahasia.pengelola(v_saya, a.bidang)),
    'jabatan', (select coalesce(jsonb_agg(to_jsonb(j) order by j.mulai desc, j.id desc), '[]')
      from rahasia.riwayat_jabatan j where rahasia.pengelola(v_saya, j.bidang)),
    'beban', (select coalesce(jsonb_object_agg(x.anggota, x.n), '{}') from (
      select t.anggota, count(*) n from rahasia.tugas t where t.anggota is not null and t.status <> 'selesai' group by t.anggota) x)
  );
end;
$$;

create function public.buka_anggota(p_token text, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_orang rahasia.anggota;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  select * into v_orang from rahasia.anggota where id = p_id;
  if v_orang.id is null or not rahasia.pengelola(v_saya, v_orang.bidang) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return jsonb_build_object(
    'anggota', to_jsonb(v_orang) || jsonb_build_object('berfoto', v_orang.foto is not null),
    'riwayat', (select coalesce(jsonb_agg(to_jsonb(r) order by r.tanggal desc, r.id desc), '[]') from rahasia.riwayat_anggota r where r.anggota = p_id),
    'jabatan', (select coalesce(jsonb_agg(to_jsonb(j) order by j.mulai desc, j.id desc), '[]') from rahasia.riwayat_jabatan j where j.anggota = p_id),
    'tugas', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'judul', t.judul, 'status', t.status, 'tenggat', t.tenggat) order by t.dibuat desc), '[]')
      from rahasia.tugas t where t.anggota = p_id)
  );
end;
$$;

-- Kolom `foto` hanya berubah kalau ikut dikirim.
create function public.simpan_anggota(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.anggota;
  v_lama rahasia.anggota;
  v_hasil rahasia.anggota;
  v_pindah boolean;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.anggota, p_isi);
  if p_id is not null then
    select * into v_lama from rahasia.anggota where id = p_id for update;
    if v_lama.id is null or not rahasia.pengelola(v_saya, v_lama.bidang) then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
  elsif (select count(*) from rahasia.anggota) >= 1000 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  if not rahasia.pengelola(v_saya, v_isi.bidang) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_id is null then
    insert into rahasia.anggota (nama, bidang) values (rahasia.rapikan_nama(v_isi.nama), v_isi.bidang) returning id into p_id;
  end if;
  update rahasia.anggota set
    nama = rahasia.rapikan_nama(v_isi.nama), bidang = v_isi.bidang, jabatan = coalesce(rahasia.isi_teks(v_isi.jabatan), 'Anggota'),
    asal_ppi = rahasia.isi_teks(v_isi.asal_ppi), studi = rahasia.isi_teks(v_isi.studi), whatsapp = rahasia.isi_teks(v_isi.whatsapp), email = rahasia.isi_teks(v_isi.email),
    foto = case when p_isi ? 'foto' then v_isi.foto else foto end,
    keahlian = array(select btrim(k) from unnest(coalesce(v_isi.keahlian, '{}')) k where btrim(k) <> ''),
    bergabung = v_isi.bergabung, status = coalesce(v_isi.status, 'aktif'), catatan = rahasia.isi_teks(v_isi.catatan), tampil = coalesce(v_isi.tampil, false), diubah = now()
  where id = p_id
  returning * into v_hasil;

  -- Riwayat jabatan ikut tercatat sendiri saat jabatan, bidang, atau statusnya berubah.
  v_pindah := (v_lama.jabatan, v_lama.bidang, v_lama.status = 'aktif') is distinct from (v_hasil.jabatan, v_hasil.bidang, v_hasil.status = 'aktif');
  if v_pindah then
    update rahasia.riwayat_jabatan set selesai = greatest(mulai, current_date) where anggota = p_id and selesai is null;
    if v_hasil.status = 'aktif' then
      insert into rahasia.riwayat_jabatan (anggota, bidang, jabatan, nama, mulai)
      values (p_id, v_hasil.bidang, v_hasil.jabatan, v_hasil.nama, case when v_lama.id is null then coalesce(v_hasil.bergabung, current_date) else current_date end);
    end if;
  end if;
  update rahasia.riwayat_jabatan set nama = v_hasil.nama where anggota = p_id and nama <> v_hasil.nama;
  update rahasia.tugas set penanggung = v_hasil.nama where anggota = p_id and penanggung <> v_hasil.nama;
  perform rahasia.kabari(v_saya, 'anggota', case when v_lama.id is null then 'tambah' else 'ubah' end, v_hasil.bidang, false, p_id::text, v_hasil.nama,
    case when v_pindah then case when v_hasil.status = 'aktif' then v_hasil.jabatan else v_hasil.status end end);
  return jsonb_build_object('anggota', (to_jsonb(v_hasil) - 'foto') || jsonb_build_object('berfoto', v_hasil.foto is not null));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_anggota(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.anggota;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.anggota where id = p_id;
  if v_lama.id is null or not rahasia.pengelola(v_saya, v_lama.bidang) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  -- Datanya hilang seluruhnya, termasuk namanya di riwayat jabatan.
  delete from rahasia.riwayat_jabatan where anggota = p_id;
  delete from rahasia.anggota where id = p_id;
  perform rahasia.kabari(v_saya, 'anggota', 'hapus', v_lama.bidang, false, null, v_lama.nama);
  return '{}'::jsonb;
end;
$$;

-- Menambah kegiatan atau pencapaian. Dengan p_id, menghapusnya.
create function public.catat_anggota(p_token text, p_anggota uuid, p_isi jsonb default null, p_id bigint default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if not exists (select from rahasia.anggota where id = p_anggota and rahasia.pengelola(v_saya, bidang)) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  perform rahasia.hitung('kerja');
  if p_id is not null then
    delete from rahasia.riwayat_anggota where id = p_id and anggota = p_anggota;
  elsif (select count(*) from rahasia.riwayat_anggota where anggota = p_anggota) >= 200 then
    return jsonb_build_object('galat', 'penuh');
  else
    insert into rahasia.riwayat_anggota (anggota, jenis, tanggal, isi) values (p_anggota, p_isi ->> 'jenis', (p_isi ->> 'tanggal')::date, btrim(p_isi ->> 'isi'));
  end if;
  return '{}'::jsonb;
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Riwayat jabatan yang ditulis tangan, misalnya Direktur dan Kepala Bidang periode lalu. Dengan p_id, menghapusnya.
create function public.catat_jabatan(p_token text, p_isi jsonb default null, p_id bigint default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if not rahasia.pengelola(v_saya, coalesce((select bidang from rahasia.riwayat_jabatan where id = p_id), p_isi ->> 'bidang')) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  perform rahasia.hitung('kerja');
  if p_id is not null then
    delete from rahasia.riwayat_jabatan where id = p_id;
  elsif (select count(*) from rahasia.riwayat_jabatan) >= 3000 then
    return jsonb_build_object('galat', 'penuh');
  else
    insert into rahasia.riwayat_jabatan (bidang, jabatan, nama, mulai, selesai)
    values (p_isi ->> 'bidang', btrim(p_isi ->> 'jabatan'), rahasia.rapikan_nama(p_isi ->> 'nama'), (p_isi ->> 'mulai')::date, rahasia.isi_teks(p_isi ->> 'selesai')::date);
  end if;
  return '{}'::jsonb;
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Untuk halaman Struktur yang terbuka untuk umum. Hanya yang dicentang untuk tampil, tanpa kontak dan catatan.
create function public.anggota_publik() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'nama', nama, 'bidang', bidang, 'jabatan', jabatan, 'asal_ppi', asal_ppi,
    'foto', case when foto is not null then extract(epoch from diubah)::bigint end) order by jabatan = 'Anggota', dibuat), '[]')
  from rahasia.anggota where tampil and status = 'aktif';
$$;

create function public.foto_publik(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('foto', (select foto from rahasia.anggota where id = p_id and tampil and status = 'aktif'));
$$;

-- Pengumuman, kabar, dan ringkasan ------------------------------------------------------

create function public.simpan_pengumuman(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.pengumuman;
  v_hasil rahasia.pengumuman;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.pengumuman, p_isi);
  v_isi.bidang := rahasia.isi_teks(v_isi.bidang);
  if not rahasia.pengelola(v_saya, v_isi.bidang) or (p_id is not null and not exists (select from rahasia.pengumuman where id = p_id and rahasia.pengelola(v_saya, bidang))) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_id is null then
    if (select count(*) from rahasia.pengumuman) >= 1000 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into rahasia.pengumuman (judul, isi, bidang, penting, sampai, penulis)
    values (btrim(v_isi.judul), btrim(v_isi.isi), v_isi.bidang, coalesce(v_isi.penting, false), v_isi.sampai, left(btrim(coalesce(p_isi ->> 'penulis', '')), 160))
    returning * into v_hasil;
  else
    update rahasia.pengumuman set judul = btrim(v_isi.judul), isi = btrim(v_isi.isi), bidang = v_isi.bidang, penting = coalesce(v_isi.penting, false), sampai = v_isi.sampai
    where id = p_id returning * into v_hasil;
  end if;
  perform rahasia.kabari(v_saya, 'pengumuman', case when p_id is null then 'tambah' else 'ubah' end, v_hasil.bidang, true, v_hasil.id::text, v_hasil.judul);
  return jsonb_build_object('pengumuman', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_pengumuman(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  delete from rahasia.pengumuman where id = p_id and rahasia.pengelola(v_saya, bidang);
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  perform rahasia.hitung('kerja');
  return '{}'::jsonb;
end;
$$;

-- Dipanggil berkala selama Ruang Pengurus terbuka: kejadian terbaru, pengumuman, dan tugas yang tenggatnya dekat atau lewat.
create function public.kabar(p_token text) returns jsonb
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
        from rahasia.aktivitas a
        where case v_saya.peran
          when 'direktur' then true
          when 'bph' then a.bagian <> 'anggota' and (a.bagian <> 'laporan' or a.aksi = 'disetujui')
          when 'anggota' then a.umum and (a.bidang is null or a.bidang = v_saya.asal)
          else a.bidang is null or a.bidang = v_saya.asal end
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
    -- Yang menunggu keputusan orang yang bertanya.
    'menunggu', jsonb_build_object(
      'tugas', (select count(*) from rahasia.tugas t where t.status = 'menunggu' and rahasia.atur_tugas(v_saya, t) and (v_saya.peran <> 'direktur' or t.untuk = 'kepala')),
      'laporan', (select count(*) from rahasia.laporan l where case when v_saya.peran = 'direktur' then l.status = 'diajukan' else l.status = 'revisi' and rahasia.pengelola(v_saya, l.bidang) end))
  );
end;
$$;

create function public.ringkasan(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_hari date := (now() at time zone 'Africa/Cairo')::date;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'anggota', (select coalesce(jsonb_object_agg(x.bidang, x.n), '{}') from (
      select a.bidang, count(*) n from rahasia.anggota a where a.status = 'aktif' group by a.bidang) x),
    'tugas', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
      select t.bidang, t.status, count(*) n, count(*) filter (where t.tenggat < v_hari and t.status <> 'selesai') telat
      from rahasia.tugas t where rahasia.lihat_tugas(v_saya, t) group by t.bidang, t.status) x),
    'berjalan', (select coalesce(jsonb_agg(rahasia.ringkas_tugas(x.t)), '[]') from (
      select t from rahasia.tugas t where t.status <> 'selesai' and rahasia.lihat_tugas(v_saya, t) order by t.tenggat nulls last, t.dibuat desc limit 6) x),
    'pantauan', (select coalesce(jsonb_agg(jsonb_build_object('proker', p.proker, 'baru', p.baru, 'nama', p.nama, 'bidang', p.bidang, 'persen', p.persen, 'status', p.status)), '[]')
      from rahasia.pantauan p where v_saya.peran in ('direktur', 'bph') or p.bidang = v_saya.asal),
    'laporan', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (
      select l.id, l.judul, l.bidang, l.jenis, l.status, l.diubah from rahasia.laporan l where rahasia.lihat_laporan(v_saya, l) order by l.diubah desc limit 4) x)
  );
end;
$$;

revoke execute on all functions in schema rahasia from public, anon, authenticated;
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('daftar_tugas', 'buka_tugas', 'simpan_tugas', 'jalankan_tugas', 'hapus_tugas', 'daftar_pantauan', 'simpan_pantauan', 'hapus_pantauan',
      'daftar_laporan', 'buka_laporan', 'simpan_laporan', 'periksa_laporan', 'hapus_laporan', 'daftar_anggota', 'buka_anggota', 'simpan_anggota', 'hapus_anggota', 'catat_anggota',
      'catat_jabatan', 'anggota_publik', 'foto_publik', 'simpan_pengumuman', 'hapus_pengumuman', 'kabar', 'ringkasan') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to anon', f);
  end loop;
end;
$$;
