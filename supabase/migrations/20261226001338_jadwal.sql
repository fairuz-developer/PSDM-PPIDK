-- Jadwal yang ditambahkan pengurus lewat tombol "Tambah jadwal" di kalender.
-- Siapa saja boleh membaca. Menulis hanya bisa lewat fungsi di bawah, yang memeriksa sesi pengurus.

create schema rahasia;
revoke all on schema rahasia from public, anon, authenticated;

-- Satu kode untuk Direktur dan satu untuk setiap bidang. `asal` sama dengan `slug` di content/bidang.json.
create table rahasia.kode (
  asal text primary key check (asal ~ '^[a-z0-9-]{2,40}$'),
  sidik text not null,
  diganti timestamptz not null default now()
);

create table rahasia.sesi (
  sidik bytea primary key,
  asal text not null references rahasia.kode (asal) on delete cascade,
  sampai timestamptz not null
);
create index on rahasia.sesi (asal);

create table rahasia.percobaan (
  id bigint generated always as identity primary key,
  ip text not null,
  pada timestamptz not null default now()
);
create index on rahasia.percobaan (ip, pada);

create table public.jadwal (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 3 and 120),
  asal text not null check (asal ~ '^[a-z0-9-]{2,40}$'),
  jenis text not null check (jenis ~ '^[a-z0-9-]{2,40}$'),
  tanggal_mulai date not null check (tanggal_mulai between '2026-01-01' and '2099-12-31'),
  tanggal_selesai date not null,
  -- Jam ditulis dalam waktu Kairo.
  jam_mulai time,
  jam_selesai time,
  tempat text check (char_length(tempat) <= 200),
  keterangan text check (char_length(keterangan) <= 1000),
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now(),
  check (tanggal_selesai between tanggal_mulai and tanggal_mulai + 366),
  check (jam_selesai is null or (jam_mulai is not null and jam_selesai <> jam_mulai))
);
create index on public.jadwal (tanggal_mulai);

alter table rahasia.kode enable row level security;
alter table rahasia.sesi enable row level security;
alter table rahasia.percobaan enable row level security;
alter table public.jadwal enable row level security;
revoke all on public.jadwal from public, anon, authenticated;
grant select on public.jadwal to anon;
create policy "Jadwal boleh dibaca siapa saja" on public.jadwal for select to anon using (true);

-- Huruf besar, spasi, dan tanda hubung di kode diabaikan.
create function rahasia.rapikan(p_kode text) returns text
language sql immutable set search_path = '' as $$
  select lower(regexp_replace(coalesce(left(p_kode, 100), ''), '[^a-zA-Z0-9]', '', 'g'));
$$;

-- Dua belas huruf dan angka yang tidak mudah tertukar, misalnya "k7mp-q3xv-t9wd".
create function rahasia.kode_acak() returns text
language sql volatile set search_path = '' as $$
  select string_agg(
    substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + get_byte(b.acak, n) % 31, 1) || case when n in (3, 7) then '-' else '' end,
    '' order by n
  )
  from (select extensions.gen_random_bytes(12) as acak) b, generate_series(0, 11) n;
$$;

-- Membuat kode baru. Kode lama dan semua sesi yang memakainya langsung tidak berlaku, kecuali sesi p_kecuali.
-- Kalau Direktur lupa kodenya, jalankan ini di SQL Editor Supabase: select rahasia.ganti_kode('direktur');
create function rahasia.ganti_kode(p_asal text, p_kecuali bytea default null) returns text
language plpgsql set search_path = '' as $$
declare
  v_kode text := rahasia.kode_acak();
begin
  insert into rahasia.kode (asal, sidik)
  values (p_asal, extensions.crypt(rahasia.rapikan(v_kode), extensions.gen_salt('bf', 10)))
  on conflict (asal) do update set sidik = excluded.sidik, diganti = now();
  delete from rahasia.sesi where asal = p_asal and sidik is distinct from p_kecuali;
  return v_kode;
end;
$$;

create function rahasia.asal_sesi(p_token text) returns text
language sql stable set search_path = '' as $$
  select asal from rahasia.sesi where sidik = sha256(convert_to(p_token, 'UTF8')) and sampai > now();
$$;

-- Semua fungsi publik mengembalikan {"galat": "..."} kalau ditolak, bukan melempar kesalahan,
-- supaya percobaan masuk yang gagal tetap tercatat.
create function public.masuk(p_asal text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_kepala json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := left(coalesce(v_kepala ->> 'cf-connecting-ip', split_part(v_kepala ->> 'x-forwarded-for', ',', 1), '-'), 60);
  v_sidik text;
  v_token text;
begin
  delete from rahasia.percobaan where pada < now() - interval '15 minutes';
  delete from rahasia.sesi where sampai < now();
  if (select count(*) from rahasia.percobaan where ip = v_ip) >= 10 then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;

  select sidik into v_sidik from rahasia.kode where asal = p_asal;
  if v_sidik is null or extensions.crypt(rahasia.rapikan(p_kode), v_sidik) <> v_sidik then
    insert into rahasia.percobaan (ip) values (v_ip);
    return jsonb_build_object('galat', 'kode-salah');
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into rahasia.sesi (sidik, asal, sampai) values (sha256(convert_to(v_token, 'UTF8')), p_asal, now() + interval '30 days');
  return jsonb_build_object('token', v_token, 'asal', p_asal);
end;
$$;

create function public.keluar(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  delete from rahasia.sesi where sidik = sha256(convert_to(p_token, 'UTF8'));
  return '{}'::jsonb;
end;
$$;

-- Menambah jadwal, atau mengubah yang ber-id p_id. Bidang hanya bisa memegang jadwalnya sendiri; Direktur semuanya.
create function public.simpan_jadwal(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya text := rahasia.asal_sesi(p_token);
  v_isi public.jadwal;
  v_hasil public.jadwal;
begin
  if v_saya is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  v_isi := jsonb_populate_record(null::public.jadwal, p_isi);
  if v_saya <> 'direktur' and v_isi.asal is distinct from v_saya then
    return jsonb_build_object('galat', 'bukan-hak');
  end if;

  v_isi.nama := btrim(v_isi.nama);
  v_isi.tempat := nullif(btrim(v_isi.tempat), '');
  v_isi.keterangan := nullif(btrim(v_isi.keterangan), '');
  v_isi.tanggal_selesai := coalesce(v_isi.tanggal_selesai, v_isi.tanggal_mulai);

  if p_id is null then
    if (select count(*) from public.jadwal) >= 1000 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into public.jadwal (nama, asal, jenis, tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai, tempat, keterangan)
    values (v_isi.nama, v_isi.asal, v_isi.jenis, v_isi.tanggal_mulai, v_isi.tanggal_selesai, v_isi.jam_mulai, v_isi.jam_selesai, v_isi.tempat, v_isi.keterangan)
    returning * into v_hasil;
  else
    update public.jadwal set
      nama = v_isi.nama, asal = v_isi.asal, jenis = v_isi.jenis,
      tanggal_mulai = v_isi.tanggal_mulai, tanggal_selesai = v_isi.tanggal_selesai,
      jam_mulai = v_isi.jam_mulai, jam_selesai = v_isi.jam_selesai,
      tempat = v_isi.tempat, keterangan = v_isi.keterangan, diubah = now()
    where id = p_id and (v_saya = 'direktur' or asal = v_saya)
    returning * into v_hasil;
    if not found then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
  end if;
  return jsonb_build_object('jadwal', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.hapus_jadwal(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya text := rahasia.asal_sesi(p_token);
begin
  if v_saya is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  delete from public.jadwal where id = p_id and (v_saya = 'direktur' or asal = v_saya);
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return '{}'::jsonb;
end;
$$;

-- Khusus Direktur: melihat siapa yang sudah punya kode, dan membuat kode baru.
create function public.daftar_kode(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('kode', (select jsonb_object_agg(asal, diganti) from rahasia.kode));
end;
$$;

create function public.buat_kode(p_token text, p_asal text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('kode', rahasia.ganti_kode(p_asal, sha256(convert_to(p_token, 'UTF8'))));
end;
$$;

revoke execute on all functions in schema rahasia from public, anon, authenticated;
revoke execute on function
  public.masuk(text, text), public.keluar(text), public.simpan_jadwal(text, jsonb, uuid),
  public.hapus_jadwal(text, uuid), public.daftar_kode(text), public.buat_kode(text, text)
from public, anon, authenticated;
grant execute on function
  public.masuk(text, text), public.keluar(text), public.simpan_jadwal(text, jsonb, uuid),
  public.hapus_jadwal(text, uuid), public.daftar_kode(text), public.buat_kode(text, text)
to anon;
