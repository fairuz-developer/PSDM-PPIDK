-- Struktur, proker, dan dokumentasi bisa diisi langsung di website oleh Direktur, Kepala, Sekretaris, dan Anggota.
-- Setiap perubahan mencatat siapa yang melakukannya, dan proker yang dihapus bisa dikembalikan.

-- Direktur, atau siapa pun di bidang itu.
create function rahasia.sebidang(p_saya rahasia.sesi, p_bidang text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(p_saya.peran = 'direktur' or (p_saya.peran in ('kepala', 'sekretaris', 'anggota') and p_saya.asal = p_bidang), false);
$$;

-- Struktur ------------------------------------------------------------------

do $$
declare v_nama text;
begin
  select conname into v_nama from pg_constraint where conrelid = 'rahasia.anggota'::regclass and pg_get_constraintdef(oid) like '%direktur%';
  execute format('alter table rahasia.anggota drop constraint %I', v_nama);
end;
$$;
alter table rahasia.anggota
  add constraint anggota_bidang check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang <> 'bph'),
  alter column tampil set default true,
  -- `id` di content/struktur.json, untuk Direktur dan Kepala Bidang yang juga ditulis di sana.
  add column kunci text unique check (kunci ~ '^[a-z0-9-]{2,40}$'),
  -- Yang terakhir mengubah.
  add column oleh jsonb not null default '{}',
  -- Nama, foto, dan asal PPI terakhir yang disimpan orang yang masuk memakai kode. Anggota masuk tanpa kode,
  -- jadi kalau ubahannya keliru, datanya bisa dikembalikan ke sini.
  add column resmi jsonb;

insert into rahasia.anggota (kunci, nama, bidang, jabatan, asal_ppi, whatsapp, dibuat)
select d.kunci, d.nama, d.bidang, d.jabatan, d.asal_ppi, d.whatsapp, now() + d.urut * interval '1 millisecond'
from (values
  (1, 'fairuz', 'Fairuz Azri Afif Arsyadi', 'direktur', 'Direktur', 'PPMI Mesir', null),
  (2, 'fathan', 'Muhammad Fathan Ravandi', 'kaderisasi', 'Kepala Bidang', 'PPI Maroko', '+62 852-1001-4840'),
  (3, 'najwa', 'Najwa', 'kompetensi-karir', 'Kepala Bidang', 'PPI Yaman', '+62 859-5279-1079'),
  (4, null, 'Said Ibnu Sina', 'kompetensi-karir', 'Anggota', 'PPI Yaman', null),
  (5, null, 'Wirandi Nabila Rizky', 'kompetensi-karir', 'Anggota', 'PPI Yaman', null),
  (6, null, 'Ummul Quro', 'kompetensi-karir', 'Anggota', 'PPI Yaman', null),
  (7, null, 'Dzul Ikram', 'kompetensi-karir', 'Anggota', 'PPMI Mesir', null),
  (8, null, 'Widya Maharani', 'kompetensi-karir', 'Anggota', 'PPI Tunisia', null),
  (9, null, 'Aina Salsabila', 'kompetensi-karir', 'Anggota', 'HPMI Yordania', null),
  (10, null, 'Muhammad Fakhri', 'kompetensi-karir', 'Anggota', 'PPI Maroko', null),
  (11, null, 'Syarif Nurullah', 'kompetensi-karir', 'Anggota', 'PPI Maroko', null),
  (12, null, 'Afif Bintang Widiandanu', 'kompetensi-karir', 'Anggota', 'PPI Yaman', null),
  (13, 'sabryan', 'Sabryan Hanif Firdaus', 'event-komunitas', 'Kepala Bidang', 'KKMI Libya', '+62 858-8209-0414'),
  (14, null, 'Fajar Nafiul Haqqi', 'event-komunitas', 'Sekretaris Bidang', 'HPMI Yordania', null),
  (15, null, 'Muhammad Fathur Rahman Arrazi', 'event-komunitas', 'Anggota', 'PPI Yaman', null),
  (16, null, 'Aslam Naufal Al Faruq', 'event-komunitas', 'Anggota', 'KKMI Libya', null),
  (17, null, 'Wirdatul Hilwa', 'event-komunitas', 'Anggota', 'HPMI Yordania', null),
  (18, null, 'Muhammad Ismail Syukmana', 'event-komunitas', 'Anggota', 'HPMI Yordania', null),
  (19, null, 'Thoriq Ahmadnedijad', 'event-komunitas', 'Anggota', 'HPMI Yordania', null),
  (20, null, 'Abdurrahman Rijalul Faruqi', 'event-komunitas', 'Anggota', 'HPMI Yordania', null),
  (21, null, 'Muhammad Fayyadh Zada', 'event-komunitas', 'Anggota', 'PPMI Mesir', null)
) d(urut, kunci, nama, bidang, jabatan, asal_ppi, whatsapp);
update rahasia.anggota set resmi = jsonb_build_object('nama', nama, 'asal_ppi', asal_ppi, 'foto', foto);
insert into rahasia.riwayat_jabatan (anggota, bidang, jabatan, nama, mulai)
select id, bidang, jabatan, nama, current_date from rahasia.anggota a
where status = 'aktif' and not exists (select from rahasia.riwayat_jabatan j where j.anggota = a.id);

-- Riwayat jabatan ikut tercatat sendiri saat jabatan, bidang, atau statusnya berubah. Begitu juga nama di riwayat dan tugasnya.
create function rahasia.ikuti_anggota() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' or (old.jabatan, old.bidang, old.status = 'aktif') is distinct from (new.jabatan, new.bidang, new.status = 'aktif') then
    update rahasia.riwayat_jabatan set selesai = greatest(mulai, current_date) where anggota = new.id and selesai is null;
    if new.status = 'aktif' then
      insert into rahasia.riwayat_jabatan (anggota, bidang, jabatan, nama, mulai)
      values (new.id, new.bidang, new.jabatan, new.nama, case when tg_op = 'INSERT' then coalesce(new.bergabung, current_date) else current_date end);
    end if;
  end if;
  update rahasia.riwayat_jabatan set nama = new.nama where anggota = new.id and nama <> new.nama;
  update rahasia.tugas set penanggung = new.nama where anggota = new.id and penanggung <> new.nama;
  return null;
end;
$$;
create trigger ikuti_anggota after insert or update on rahasia.anggota for each row execute function rahasia.ikuti_anggota();

create or replace function public.simpan_anggota(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.anggota;
  v_lama rahasia.anggota;
  v_hasil rahasia.anggota;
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
  v_isi.nama := rahasia.rapikan_nama(v_isi.nama);
  v_isi.jabatan := coalesce(rahasia.isi_teks(v_isi.jabatan), 'Anggota');
  v_isi.asal_ppi := rahasia.isi_teks(v_isi.asal_ppi);
  v_isi.foto := case when p_isi ? 'foto' then v_isi.foto else v_lama.foto end;
  v_isi.keahlian := array(select btrim(k) from unnest(coalesce(v_isi.keahlian, '{}')) k where btrim(k) <> '');
  v_isi.status := coalesce(v_isi.status, 'aktif');
  if p_id is null then
    insert into rahasia.anggota (nama, bidang, jabatan, bergabung, status) values (v_isi.nama, v_isi.bidang, v_isi.jabatan, v_isi.bergabung, v_isi.status) returning id into p_id;
  end if;
  update rahasia.anggota set
    nama = v_isi.nama, bidang = v_isi.bidang, jabatan = v_isi.jabatan, asal_ppi = v_isi.asal_ppi, studi = rahasia.isi_teks(v_isi.studi),
    whatsapp = rahasia.isi_teks(v_isi.whatsapp), email = rahasia.isi_teks(v_isi.email), foto = v_isi.foto, keahlian = v_isi.keahlian,
    bergabung = v_isi.bergabung, status = v_isi.status, catatan = rahasia.isi_teks(v_isi.catatan), tampil = coalesce(v_isi.tampil, false),
    oleh = rahasia.pelaku(v_saya), resmi = jsonb_build_object('nama', v_isi.nama, 'asal_ppi', v_isi.asal_ppi, 'foto', v_isi.foto), diubah = now()
  where id = p_id
  returning * into v_hasil;
  perform rahasia.kabari(v_saya, 'anggota', case when v_lama.id is null then 'tambah' else 'ubah' end, v_hasil.bidang, false, p_id::text, v_hasil.nama,
    case when (v_lama.jabatan, v_lama.bidang, v_lama.status = 'aktif') is distinct from (v_hasil.jabatan, v_hasil.bidang, v_hasil.status = 'aktif')
      then case when v_hasil.status = 'aktif' then v_hasil.jabatan else v_hasil.status end end);
  return jsonb_build_object('anggota', (to_jsonb(v_hasil) - 'foto' - 'resmi') || jsonb_build_object('berfoto', v_hasil.foto is not null));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create or replace function public.daftar_anggota(p_token text) returns jsonb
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
  return jsonb_build_object(
    'anggota', (select coalesce(jsonb_agg((to_jsonb(a) - 'foto' - 'resmi') || jsonb_build_object('berfoto', a.foto is not null) order by a.nama), '[]')
      from rahasia.anggota a where rahasia.pengelola(v_saya, a.bidang)),
    'jabatan', (select coalesce(jsonb_agg(to_jsonb(j) order by j.mulai desc, j.id desc), '[]')
      from rahasia.riwayat_jabatan j where rahasia.pengelola(v_saya, j.bidang)),
    'beban', (select coalesce(jsonb_object_agg(x.anggota, x.n), '{}') from (
      select t.anggota, count(*) n from rahasia.tugas t where t.anggota is not null and t.status <> 'selesai' group by t.anggota) x)
  );
end;
$$;

-- Anggota mengurus sesama anggota di bidangnya. Data Direktur, Kepala, dan Sekretaris hanya diubah lewat kode.
create function rahasia.atur_orang(p_saya rahasia.sesi, p_bidang text, p_jabatan text) returns boolean
language sql immutable set search_path = '' as $$
  select rahasia.pengelola(p_saya, p_bidang) or (rahasia.sebidang(p_saya, p_bidang) and p_jabatan = 'Anggota');
$$;

-- Dipakai langsung dari halaman Struktur: nama, foto, asal PPI, dan jabatan. Kolom lain tidak berubah.
create function public.simpan_struktur(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.anggota;
  v_lama rahasia.anggota;
  v_kode boolean := v_saya.peran <> 'anggota';
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.anggota, p_isi);
  if p_id is not null then
    select * into v_lama from rahasia.anggota where id = p_id and tampil and status = 'aktif' for update;
    if v_lama.id is null then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
    if not rahasia.atur_orang(v_saya, v_lama.bidang, v_lama.jabatan) then
      return jsonb_build_object('galat', 'tidak-boleh');
    end if;
    v_isi.bidang := v_lama.bidang;
  elsif (select count(*) from rahasia.anggota) >= 1000 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  v_isi.nama := rahasia.rapikan_nama(v_isi.nama);
  v_isi.asal_ppi := rahasia.isi_teks(v_isi.asal_ppi);
  v_isi.jabatan := coalesce(rahasia.isi_teks(v_isi.jabatan), v_lama.jabatan, 'Anggota');
  v_isi.foto := case when p_isi ? 'foto' then v_isi.foto else v_lama.foto end;
  -- Nomornya tampil untuk umum, jadi hanya milik Kepala Bidang.
  v_isi.whatsapp := case when v_isi.jabatan = 'Kepala Bidang' and p_isi ? 'whatsapp' then rahasia.isi_teks(v_isi.whatsapp) else v_lama.whatsapp end;
  if not rahasia.atur_orang(v_saya, v_isi.bidang, v_isi.jabatan) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_id is null then
    insert into rahasia.anggota (nama, bidang, jabatan, asal_ppi, foto, whatsapp, tampil, oleh)
    values (v_isi.nama, v_isi.bidang, v_isi.jabatan, v_isi.asal_ppi, v_isi.foto, v_isi.whatsapp, true, rahasia.pelaku(v_saya)) returning id into p_id;
  else
    update rahasia.anggota set nama = v_isi.nama, jabatan = v_isi.jabatan, asal_ppi = v_isi.asal_ppi, foto = v_isi.foto, whatsapp = v_isi.whatsapp,
      oleh = rahasia.pelaku(v_saya), diubah = now() where id = p_id;
  end if;
  if v_kode then
    update rahasia.anggota set resmi = jsonb_build_object('nama', nama, 'asal_ppi', asal_ppi, 'foto', foto) where id = p_id;
  end if;
  perform rahasia.kabari(v_saya, 'struktur', case when v_lama.id is null then 'tambah' else 'ubah' end, nullif(v_isi.bidang, 'direktur'), true, p_id::text, v_isi.nama,
    case when v_lama.nama <> v_isi.nama then 'Sebelumnya ' || v_lama.nama end);
  return jsonb_build_object('id', p_id);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Yang boleh diubah orang yang bertanya, dan siapa yang terakhir mengubahnya.
create function public.daftar_struktur(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('orang', (
    select coalesce(jsonb_object_agg(a.id, jsonb_build_object('oleh', a.oleh, 'diubah', a.diubah, 'hapus', rahasia.pengelola(v_saya, a.bidang),
      'kembali', rahasia.pengelola(v_saya, a.bidang) and a.resmi is not null and a.resmi <> jsonb_build_object('nama', a.nama, 'asal_ppi', a.asal_ppi, 'foto', a.foto))), '{}')
    from rahasia.anggota a where a.tampil and a.status = 'aktif' and v_saya.peran not in ('bph', 'admin') and rahasia.atur_orang(v_saya, a.bidang, a.jabatan)));
end;
$$;

create function public.kembalikan_struktur(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.anggota;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.anggota where id = p_id for update;
  if v_lama.id is null or v_lama.resmi is null or not rahasia.pengelola(v_saya, v_lama.bidang) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  update rahasia.anggota set nama = resmi ->> 'nama', asal_ppi = resmi ->> 'asal_ppi', foto = resmi ->> 'foto', oleh = rahasia.pelaku(v_saya), diubah = now() where id = p_id;
  perform rahasia.kabari(v_saya, 'struktur', 'kembalikan', nullif(v_lama.bidang, 'direktur'), true, p_id::text, v_lama.resmi ->> 'nama');
  return '{}'::jsonb;
end;
$$;

create or replace function public.anggota_publik() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'kunci', kunci, 'nama', nama, 'bidang', bidang, 'jabatan', jabatan, 'asal_ppi', asal_ppi,
    'whatsapp', case when jabatan = 'Kepala Bidang' then whatsapp end,
    'foto', case when foto is not null then extract(epoch from diubah)::bigint end)
    order by array_position(array['Direktur', 'Kepala Bidang', 'Sekretaris Bidang'], jabatan) nulls last, jabatan = 'Anggota', dibuat), '[]')
  from rahasia.anggota where tampil and status = 'aktif';
$$;

-- Proker --------------------------------------------------------------------

do $$
declare c record;
begin
  for c in select conname from pg_constraint where conrelid = 'public.jadwal'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%jenis IS NOT NULL%' loop
    execute format('alter table public.jadwal drop constraint %I', c.conname);
  end loop;
end;
$$;
alter table public.jadwal
  add column penanggung text check (char_length(penanggung) <= 160),
  -- Proker boleh belum punya tanggal. Jadwal lain harus lengkap.
  add constraint jadwal_lengkap check (proker is not null or (jenis is not null and tanggal_mulai is not null and tanggal_selesai is not null)),
  add constraint jadwal_sepasang check (num_nonnulls(tanggal_mulai, tanggal_selesai) <> 1);

-- Proker yang ditambahkan di Ruang Pengurus sekarang ikut tampil di kalender dan halaman bidang.
insert into public.jadwal (nama, asal, tanggal_mulai, tanggal_selesai, proker, penanggung)
select left(p.nama, 120), p.bidang, p.mulai, coalesce(p.selesai, p.mulai), p.proker, p.penanggung from rahasia.pantauan p
where p.baru and char_length(p.nama) >= 3 on conflict (proker) do nothing;

-- Tanda terakhir di setiap proker: siapa yang menambah, mengubah, menghapus, atau mengembalikannya.
create table rahasia.jejak_proker (
  proker text primary key check (proker ~ '^[a-z0-9-]{2,60}$'),
  aksi text not null check (aksi in ('tambah', 'ubah', 'hapus', 'kembalikan')),
  peran text not null,
  asal text not null,
  nama text,
  pada timestamptz not null default now()
);
alter table rahasia.jejak_proker enable row level security;
revoke all on rahasia.jejak_proker from public, anon, authenticated;

create function rahasia.tandai_proker(p_saya rahasia.sesi, p_proker text, p_aksi text) returns void
language sql set search_path = '' as $$
  insert into rahasia.jejak_proker (proker, aksi, peran, asal, nama) values (p_proker, p_aksi, p_saya.peran, p_saya.asal, p_saya.nama)
  on conflict (proker) do update set aksi = excluded.aksi, peran = excluded.peran, asal = excluded.asal, nama = excluded.nama, pada = now();
$$;

-- `pantauan` untuk perubahan dari halaman Proker, yang kabarnya sudah ditulis sendiri.
alter table rahasia.riwayat add column pantauan boolean not null default false;
drop function rahasia.catat(rahasia.sesi, text, public.jadwal, public.jadwal);
create function rahasia.catat(p_saya rahasia.sesi, p_aksi text, p_sebelum public.jadwal, p_sesudah public.jadwal, p_pantauan boolean default false) returns void
language plpgsql set search_path = '' as $$
declare
  v_proker text := coalesce(p_sesudah.proker, p_sebelum.proker);
begin
  perform rahasia.hitung('ubah');
  delete from rahasia.riwayat where pada < now() - interval '90 days';
  insert into rahasia.riwayat (peran, asal, nama, aksi, sebelum, sesudah, pantauan)
  values (p_saya.peran, p_saya.asal, p_saya.nama, p_aksi,
    case when p_sebelum.id is not null then to_jsonb(p_sebelum) end, case when p_sesudah.id is not null then to_jsonb(p_sesudah) end, p_pantauan);
  if v_proker is not null then
    perform rahasia.tandai_proker(p_saya, v_proker, case when p_sesudah.dihapus then 'hapus' else p_aksi end);
    update rahasia.pantauan set bidang = p_sesudah.asal where proker = v_proker and p_sesudah.asal not in (bidang, 'direktur', 'bph');
  end if;
end;
$$;
do $$
begin
  execute replace(pg_get_functiondef('public.kabar(text)'::regprocedure), 'from rahasia.riwayat r order by', 'from rahasia.riwayat r where not r.pantauan order by');
end;
$$;

create or replace function public.daftar_pantauan(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_semua boolean := v_saya.peran in ('direktur', 'bph');
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object(
    'pantauan', (select coalesce(jsonb_agg(case when v_saya.peran = 'anggota' then to_jsonb(p) - 'kendala' - 'tindak_lanjut' else to_jsonb(p) end order by p.nama), '[]')
      from rahasia.pantauan p where v_semua or p.bidang = v_saya.asal),
    'jejak', (select coalesce(jsonb_object_agg(j.proker, to_jsonb(j) - 'proker'), '{}') from rahasia.jejak_proker j where v_saya.peran <> 'admin'),
    'dihapus', (select coalesce(jsonb_agg(jsonb_build_object('proker', j.proker, 'nama', j.nama, 'bidang', j.asal) order by j.diubah desc), '[]')
      from public.jadwal j where j.proker is not null and j.dihapus and (v_semua or j.asal = v_saya.asal)),
    'tugas', (select coalesce(jsonb_object_agg(x.proker, x.n), '{}') from (
      select t.proker, jsonb_build_object('semua', count(*), 'selesai', count(*) filter (where t.status = 'selesai')) n
      from rahasia.tugas t where t.proker is not null and rahasia.lihat_tugas(v_saya, t) group by t.proker) x),
    'riwayat', (select coalesce(jsonb_agg(to_jsonb(r) - 'umum' order by r.id desc), '[]') from (
      select * from rahasia.aktivitas where bagian = 'proker' and (v_semua or bidang = v_saya.asal) order by id desc limit 200) r)
  );
end;
$$;

-- p_isi berisi pemantauannya. p_jadwal berisi nama, tanggal, tempat, dan keterangannya, dan hanya dikirim kalau ada yang berubah.
drop function public.simpan_pantauan(text, text, jsonb);
create function public.simpan_pantauan(p_token text, p_proker text, p_isi jsonb, p_jadwal jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_id text := coalesce(p_proker, gen_random_uuid()::text);
  v_isi rahasia.pantauan;
  v_lama rahasia.pantauan;
  v_hasil rahasia.pantauan;
  j public.jadwal;
  j_lama public.jadwal;
  j_hasil public.jadwal;
  v_beda text;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.pantauan, p_isi);
  select * into v_lama from rahasia.pantauan where proker = v_id for update;
  select * into j_lama from public.jadwal where proker = v_id for update;
  if not rahasia.sebidang(v_saya, v_isi.bidang) or (v_lama.proker is not null and not rahasia.sebidang(v_saya, v_lama.bidang))
    or (j_lama.id is not null and not rahasia.sebidang(v_saya, j_lama.asal)) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if j_lama.dihapus then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if (v_lama.proker is null and (select count(*) from rahasia.pantauan) >= 500) or (j_lama.id is null and (select count(*) from public.jadwal) >= 1000) then
    return jsonb_build_object('galat', 'penuh');
  end if;
  v_isi.nama := btrim(v_isi.nama);
  -- Anggota tidak melihat kendala dan tindak lanjut, jadi isinya dibiarkan.
  if v_saya.peran = 'anggota' then
    v_isi.kendala := v_lama.kendala;
    v_isi.tindak_lanjut := v_lama.tindak_lanjut;
  end if;
  insert into rahasia.pantauan (proker, baru, nama, bidang, penanggung, target, realisasi, persen, status, mulai, selesai, kendala, tindak_lanjut)
  values (v_id, p_proker is null, v_isi.nama, v_isi.bidang, rahasia.isi_teks(v_isi.penanggung), rahasia.isi_teks(v_isi.target),
    rahasia.isi_teks(v_isi.realisasi), case when v_isi.status = 'selesai' then 100 else coalesce(v_isi.persen, 0) end, coalesce(v_isi.status, 'rencana'),
    null, null, rahasia.isi_teks(v_isi.kendala), rahasia.isi_teks(v_isi.tindak_lanjut))
  on conflict (proker) do update set
    nama = excluded.nama, bidang = excluded.bidang, penanggung = excluded.penanggung, target = excluded.target, realisasi = excluded.realisasi, persen = excluded.persen,
    status = excluded.status, kendala = excluded.kendala, tindak_lanjut = excluded.tindak_lanjut, diubah = now()
  returning * into v_hasil;

  if p_jadwal is not null or p_proker is null then
    j := jsonb_populate_record(null::public.jadwal, coalesce(p_jadwal, '{}'));
    insert into public.jadwal (nama, asal, jenis, tanggal_mulai, tanggal_selesai, pertemuan, jam_mulai, jam_selesai, tempat, keterangan, penanggung, proker)
    values (v_hasil.nama, v_hasil.bidang, rahasia.isi_teks(j.jenis), j.tanggal_mulai, coalesce(j.tanggal_selesai, j.tanggal_mulai), j.pertemuan, j.jam_mulai, j.jam_selesai,
      rahasia.isi_teks(j.tempat), rahasia.isi_teks(j.keterangan), v_hasil.penanggung, v_id)
    on conflict (proker) do update set
      nama = excluded.nama, asal = excluded.asal, jenis = excluded.jenis, tanggal_mulai = excluded.tanggal_mulai, tanggal_selesai = excluded.tanggal_selesai,
      pertemuan = excluded.pertemuan, jam_mulai = excluded.jam_mulai, jam_selesai = excluded.jam_selesai, tempat = excluded.tempat, keterangan = excluded.keterangan,
      penanggung = excluded.penanggung, diubah = now()
    returning * into j_hasil;
    perform rahasia.catat(v_saya, case when p_proker is null then 'tambah' else 'ubah' end, j_lama, j_hasil, true);
  else
    perform rahasia.tandai_proker(v_saya, v_id, 'ubah');
  end if;

  -- Isi kendala tidak ditulis di sini, karena catatan proker bisa dilihat anggota.
  select string_agg(b, ', ') into v_beda from (values
    (case when v_hasil.persen is distinct from coalesce(v_lama.persen, 0) then v_hasil.persen || '%' end),
    (case when v_hasil.status is distinct from coalesce(v_lama.status, 'rencana') then 'status ' || v_hasil.status end),
    (case when p_proker is not null and v_hasil.nama is distinct from coalesce(j_lama.nama, v_lama.nama, v_hasil.nama) then 'nama' end),
    (case when v_hasil.target is distinct from v_lama.target then 'target' end),
    (case when v_hasil.realisasi is distinct from v_lama.realisasi then 'realisasi' end),
    (case when v_hasil.kendala is distinct from v_lama.kendala then 'kendala' end),
    (case when v_hasil.tindak_lanjut is distinct from v_lama.tindak_lanjut then 'tindak lanjut' end),
    (case when v_lama.proker is not null and v_hasil.penanggung is distinct from v_lama.penanggung then 'penanggung jawab' end),
    (case when p_proker is not null and j_hasil.id is not null then 'keterangan atau jadwal' end)) x(b);
  if v_beda is not null or p_proker is null then
    perform rahasia.kabari(v_saya, 'proker', case when p_proker is null then 'tambah' else 'ubah' end, v_hasil.bidang, true, v_hasil.proker, v_hasil.nama, v_beda);
  end if;
  return jsonb_build_object('pantauan', case when v_saya.peran = 'anggota' then to_jsonb(v_hasil) - 'kendala' - 'tindak_lanjut' else to_jsonb(v_hasil) end, 'jadwal', case when j_hasil.id is not null then to_jsonb(j_hasil) end);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- Menyembunyikan proker di semua halaman. Isinya tetap disimpan, jadi bisa dikembalikan.
-- p_isi berisi nama dan bidangnya, untuk proker dari berkas yang belum pernah diubah.
drop function public.hapus_pantauan(text, text);
create function public.hapus_pantauan(p_token text, p_proker text, p_isi jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  j_lama public.jadwal;
  j_hasil public.jadwal;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into j_lama from public.jadwal where proker = p_proker for update;
  if j_lama.dihapus or (j_lama.id is null and p_isi is null) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if not rahasia.sebidang(v_saya, coalesce(j_lama.asal, p_isi ->> 'bidang')) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  insert into public.jadwal (nama, asal, proker, dihapus) values (coalesce(j_lama.nama, btrim(p_isi ->> 'nama')), coalesce(j_lama.asal, p_isi ->> 'bidang'), p_proker, true)
  on conflict (proker) do update set dihapus = true, diubah = now()
  returning * into j_hasil;
  perform rahasia.catat(v_saya, 'hapus', j_lama, j_hasil, true);
  perform rahasia.kabari(v_saya, 'proker', 'hapus', nullif(j_hasil.asal, 'direktur'), true, null, j_hasil.nama);
  return jsonb_build_object('jadwal', to_jsonb(j_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.pulihkan_proker(p_token text, p_proker text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  j_lama public.jadwal;
  j_hasil public.jadwal;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into j_lama from public.jadwal where proker = p_proker and dihapus for update;
  if j_lama.id is null or not rahasia.sebidang(v_saya, j_lama.asal) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  -- Baris tanpa isi berarti prokernya masih seperti di berkas, jadi cukup dibuang.
  if num_nonnulls(j_lama.jenis, j_lama.tanggal_mulai, j_lama.keterangan, j_lama.tempat, j_lama.penanggung) = 0
    and not exists (select from rahasia.pantauan where proker = p_proker and baru) then
    delete from public.jadwal where id = j_lama.id;
  else
    update public.jadwal set dihapus = false, diubah = now() where id = j_lama.id returning * into j_hasil;
  end if;
  perform rahasia.catat(v_saya, 'kembalikan', j_lama, j_hasil, true);
  perform rahasia.kabari(v_saya, 'proker', 'kembalikan', nullif(j_lama.asal, 'direktur'), true, p_proker, j_lama.nama);
  return jsonb_build_object('jadwal', case when j_hasil.id is not null then to_jsonb(j_hasil) end, 'buang', j_lama.id);
end;
$$;

-- Dokumentasi ---------------------------------------------------------------

create table rahasia.dokumentasi (
  id uuid primary key default gen_random_uuid(),
  judul text not null check (char_length(judul) between 3 and 160),
  -- Kosong berarti kegiatan seluruh direktorat.
  bidang text check (bidang ~ '^[a-z0-9-]{2,40}$' and bidang not in ('direktur', 'bph')),
  tanggal date not null check (tanggal between '2020-01-01' and '2099-12-31'),
  cerita text check (char_length(cerita) <= 4000),
  tautan text check (char_length(tautan) <= 500 and tautan ~ '^https?://[^\s]+$'),
  pembuat jsonb not null,
  dibuat timestamptz not null default now()
);
create table rahasia.foto_dokumentasi (
  id uuid primary key default gen_random_uuid(),
  dokumentasi uuid not null references rahasia.dokumentasi on delete cascade,
  -- Selalu JPEG, yang sudah dikecilkan di HP atau laptop pengirimnya.
  isi bytea not null check (octet_length(isi) between 100 and 600000 and substring(isi from 1 for 3) = '\xffd8ff'),
  lebar int not null check (lebar between 1 and 4000),
  tinggi int not null check (tinggi between 1 and 4000),
  dibuat timestamptz not null default clock_timestamp()
);
create index on rahasia.foto_dokumentasi (dokumentasi);
alter table rahasia.dokumentasi enable row level security;
alter table rahasia.foto_dokumentasi enable row level security;
revoke all on rahasia.dokumentasi, rahasia.foto_dokumentasi from public, anon, authenticated;

-- Yang mengunggah bisa mengubah unggahannya sendiri. Direktur, Kepala, dan Sekretaris bisa mengubah semua yang ada di bidangnya.
create function rahasia.atur_dokumentasi(p_saya rahasia.sesi, d rahasia.dokumentasi) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(d.id is not null and p_saya.peran in ('direktur', 'kepala', 'sekretaris', 'anggota') and (rahasia.pengelola(p_saya, d.bidang) or d.pembuat = rahasia.pelaku(p_saya)), false);
$$;

create function public.dokumentasi_publik() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(d) - 'pembuat' - 'dibuat' || jsonb_build_object('foto', (
      select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'lebar', f.lebar, 'tinggi', f.tinggi) order by f.dibuat), '[]') from rahasia.foto_dokumentasi f where f.dokumentasi = d.id))
    order by d.tanggal desc, d.dibuat desc), '[]')
  from rahasia.dokumentasi d;
$$;

create function public.foto_dokumentasi(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('foto', (select translate(encode(isi, 'base64'), E'\n', '') from rahasia.foto_dokumentasi where id = p_id));
$$;

-- Siapa yang mengunggah, dan mana yang boleh diubah orang yang bertanya.
create function public.daftar_dokumentasi(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('dokumentasi', (
    select coalesce(jsonb_object_agg(d.id, jsonb_build_object('pembuat', d.pembuat, 'dibuat', d.dibuat, 'atur', rahasia.atur_dokumentasi(v_saya, d))), '{}') from rahasia.dokumentasi d));
end;
$$;

create function public.simpan_dokumentasi(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_isi rahasia.dokumentasi;
  v_lama rahasia.dokumentasi;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  v_isi := jsonb_populate_record(null::rahasia.dokumentasi, p_isi);
  if p_id is not null then
    select * into v_lama from rahasia.dokumentasi where id = p_id for update;
    if not rahasia.atur_dokumentasi(v_saya, v_lama) then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
  elsif (select count(*) from rahasia.dokumentasi) >= 1000 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  if not rahasia.sebidang(v_saya, v_isi.bidang) then
    return jsonb_build_object('galat', 'tidak-boleh');
  end if;
  if p_id is null then
    insert into rahasia.dokumentasi (judul, bidang, tanggal, cerita, tautan, pembuat)
    values (btrim(v_isi.judul), v_isi.bidang, v_isi.tanggal, rahasia.isi_teks(v_isi.cerita), rahasia.isi_teks(v_isi.tautan), rahasia.pelaku(v_saya)) returning id into p_id;
  else
    update rahasia.dokumentasi set judul = btrim(v_isi.judul), bidang = v_isi.bidang, tanggal = v_isi.tanggal, cerita = rahasia.isi_teks(v_isi.cerita), tautan = rahasia.isi_teks(v_isi.tautan) where id = p_id;
  end if;
  perform rahasia.kabari(v_saya, 'dokumentasi', case when v_lama.id is null then 'tambah' else 'ubah' end, v_isi.bidang, true, p_id::text, btrim(v_isi.judul));
  return jsonb_build_object('id', p_id);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.kirim_foto(p_token text, p_dokumentasi uuid, p_isi text, p_lebar int, p_tinggi int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_milik rahasia.dokumentasi;
  v_id uuid;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  if rahasia.kebanyakan('foto', 120, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  select * into v_milik from rahasia.dokumentasi where id = p_dokumentasi for update;
  if not rahasia.atur_dokumentasi(v_saya, v_milik) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if (select count(*) from rahasia.foto_dokumentasi where dokumentasi = p_dokumentasi) >= 20
    or (select coalesce(sum(octet_length(isi)), 0) from rahasia.foto_dokumentasi) > 157286400 then
    return jsonb_build_object('galat', 'penuh');
  end if;
  perform rahasia.hitung('foto');
  insert into rahasia.foto_dokumentasi (dokumentasi, isi, lebar, tinggi) values (p_dokumentasi, decode(p_isi, 'base64'), p_lebar, p_tinggi) returning id into v_id;
  return jsonb_build_object('id', v_id);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'foto-salah');
end;
$$;

-- Menghapus satu foto kalau p_foto diisi, atau seluruh dokumentasinya.
create function public.hapus_dokumentasi(p_token text, p_id uuid, p_foto uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_tolak jsonb := rahasia.tolak_kerja(v_saya);
  v_lama rahasia.dokumentasi;
begin
  if v_tolak is not null then
    return v_tolak;
  end if;
  select * into v_lama from rahasia.dokumentasi where id = p_id;
  if not rahasia.atur_dokumentasi(v_saya, v_lama) then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  if p_foto is not null then
    perform rahasia.hitung('kerja');
    delete from rahasia.foto_dokumentasi where id = p_foto and dokumentasi = p_id;
  else
    delete from rahasia.dokumentasi where id = p_id;
    perform rahasia.kabari(v_saya, 'dokumentasi', 'hapus', v_lama.bidang, true, null, v_lama.judul);
  end if;
  return '{}'::jsonb;
end;
$$;

-- Berkas di arsip boleh sampai 10 MB.
do $$
declare c record;
begin
  for c in select conrelid::regclass as tabel, conname from pg_constraint
    where contype = 'c' and ((conrelid = 'rahasia.berkas'::regclass and pg_get_constraintdef(oid) like '%4194304%') or (conrelid = 'rahasia.potongan'::regclass and pg_get_constraintdef(oid) like '%40%' and pg_get_constraintdef(oid) like '%urut%')) loop
    execute format('alter table %s drop constraint %I', c.tabel, c.conname);
  end loop;
end;
$$;
alter table rahasia.berkas add constraint berkas_ukuran check (ukuran between 1 and 10485760);
alter table rahasia.potongan add constraint potongan_urut check (urut between 0 and 60);

revoke execute on all functions in schema rahasia from public, anon, authenticated;
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('simpan_struktur', 'daftar_struktur', 'kembalikan_struktur', 'simpan_pantauan', 'hapus_pantauan', 'pulihkan_proker',
      'dokumentasi_publik', 'foto_dokumentasi', 'daftar_dokumentasi', 'simpan_dokumentasi', 'kirim_foto', 'hapus_dokumentasi') loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to anon', f);
  end loop;
end;
$$;
