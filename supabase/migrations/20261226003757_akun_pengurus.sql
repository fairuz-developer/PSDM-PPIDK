-- Setiap pengurus mendaftar sekali dengan kode bidang, lalu masuk dengan nama dan kode yang dibuatnya sendiri.
-- Kode bidang sejak ini hanya dipakai untuk mendaftar. Direktur tetap masuk dengan kode Direktur.

create table rahasia.pengurus (
  id uuid primary key default gen_random_uuid(),
  asal text not null check (asal ~ '^[a-z0-9-]{2,40}$' and asal <> 'direktur'),
  nama text not null check (char_length(nama) between 3 and 80),
  jabatan text not null check (jabatan in ('kepala', 'sekretaris', 'anggota')),
  sidik text not null,
  dibuat timestamptz not null default now()
);
create unique index pengurus_nama on rahasia.pengurus (asal, lower(nama));
create unique index pengurus_satu_kepala on rahasia.pengurus (asal) where jabatan = 'kepala';
alter table rahasia.pengurus enable row level security;
revoke all on rahasia.pengurus from public, anon, authenticated;

alter table rahasia.sesi add column pengurus uuid references rahasia.pengurus (id) on delete cascade;
create index on rahasia.sesi (pengurus);

-- Siapa yang menambahkan jadwal. Kolom ini ikut terbaca umum, tapi hanya berupa id tanpa nama.
-- Kosong untuk jadwal dari Direktur dan dari akun yang sudah dihapus.
alter table public.jadwal add column pembuat uuid references rahasia.pengurus (id) on delete set null;
create index on public.jadwal (pembuat);

create function rahasia.rapikan_nama(p_nama text) returns text
language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(left(p_nama, 200), '\s+', ' ', 'g'));
$$;

-- Kode pribadi: 8 sampai 60 karakter, ada huruf dan angka, tidak memuat nama, dan bukan kode bidang.
create function rahasia.kode_lemah(p_kode text, p_nama text, p_kode_bidang text) returns boolean
language sql immutable set search_path = '' as $$
  select p_kode is null or char_length(p_kode) not between 8 and 60 or octet_length(p_kode) > 72
    or p_kode !~ '[[:alpha:]]' or p_kode !~ '[0-9]'
    or rahasia.rapikan(p_kode) = rahasia.rapikan(p_kode_bidang)
    or exists (
      select from regexp_split_to_table(lower(p_nama), '[^[:alnum:]]+') as kata
      where char_length(kata) >= 4 and strpos(lower(p_kode), kata) > 0
    );
$$;

-- Alamat pengunjung untuk membatasi percobaan. Satu rumah bisa punya banyak alamat IPv6, jadi yang dihitung jaringannya.
create function rahasia.alamat() returns text
language plpgsql stable set search_path = '' as $$
declare
  v_kepala json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := btrim(coalesce(v_kepala ->> 'cf-connecting-ip', split_part(v_kepala ->> 'x-forwarded-for', ',', 1), '-'));
begin
  if family(v_ip::inet) = 6 then
    return host(network(set_masklen(v_ip::inet, 64)));
  end if;
  return host(v_ip::inet);
exception
  when data_exception then
    return left(v_ip, 60);
end;
$$;

create function rahasia.terlalu_sering() returns boolean
language plpgsql set search_path = '' as $$
begin
  delete from rahasia.percobaan where pada < now() - interval '15 minutes';
  delete from rahasia.sesi where sampai < now();
  return (select count(*) from rahasia.percobaan where ip = rahasia.alamat()) >= 10;
end;
$$;

create function rahasia.tolak_kode() returns jsonb
language plpgsql set search_path = '' as $$
begin
  insert into rahasia.percobaan (ip) values (rahasia.alamat());
  return jsonb_build_object('galat', 'kode-salah');
end;
$$;

create function rahasia.kode_cocok(p_asal text, p_kode text) returns boolean
language sql stable set search_path = '' as $$
  select exists (select from rahasia.kode where asal = p_asal and extensions.crypt(rahasia.rapikan(p_kode), sidik) = sidik);
$$;

-- Yang ditampilkan ke pemilik akun. Untuk Direktur, hanya asalnya.
create function rahasia.isi_profil(p_asal text, p_pengurus uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('asal', p_asal, 'id', p.id, 'nama', p.nama, 'jabatan', p.jabatan))
  from (select 1) satu left join rahasia.pengurus p on p.id = p_pengurus;
$$;

create function rahasia.buka_sesi(p_asal text, p_pengurus uuid default null) returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into rahasia.sesi (sidik, asal, pengurus, sampai)
  values (sha256(convert_to(v_token, 'UTF8')), p_asal, p_pengurus, now() + interval '30 days');
  return rahasia.isi_profil(p_asal, p_pengurus) || jsonb_build_object('token', v_token);
end;
$$;

-- Sesi yang masih berlaku. Sesi bidang dari sebelum ada akun tidak berlaku lagi.
create function rahasia.siapa(p_token text, out asal text, out pengurus uuid, out jabatan text)
language sql stable set search_path = '' as $$
  select s.asal, s.pengurus, p.jabatan
  from rahasia.sesi s left join rahasia.pengurus p on p.id = s.pengurus
  where s.sidik = sha256(convert_to(p_token, 'UTF8')) and s.sampai > now() and (s.asal = 'direktur' or p.id is not null);
$$;

create or replace function rahasia.asal_sesi(p_token text) returns text
language sql stable set search_path = '' as $$
  select asal from rahasia.siapa(p_token);
$$;

-- Mengganti kode bidang tidak mengeluarkan pengurus yang sudah punya akun.
create or replace function rahasia.ganti_kode(p_asal text, p_kecuali bytea default null) returns text
language plpgsql set search_path = '' as $$
declare
  v_kode text := rahasia.kode_acak();
begin
  insert into rahasia.kode (asal, sidik)
  values (p_asal, extensions.crypt(rahasia.rapikan(v_kode), extensions.gen_salt('bf', 10)))
  on conflict (asal) do update set sidik = excluded.sidik, diganti = now();
  delete from rahasia.sesi where asal = p_asal and pengurus is null and sidik is distinct from p_kecuali;
  return v_kode;
end;
$$;

-- Masuk sebagai Direktur. Pengurus bidang memakai masuk_pengurus.
create or replace function public.masuk(p_asal text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.terlalu_sering() then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  if p_asal is distinct from 'direktur' or not rahasia.kode_cocok(p_asal, p_kode) then
    return rahasia.tolak_kode();
  end if;
  return rahasia.buka_sesi(p_asal);
end;
$$;

create function public.masuk_pengurus(p_asal text, p_nama text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if rahasia.terlalu_sering() then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  select id into v_id from rahasia.pengurus
  where asal = p_asal and lower(nama) = lower(rahasia.rapikan_nama(p_nama))
    and extensions.crypt(left(btrim(p_kode), 100), sidik) = sidik;
  if v_id is null then
    return rahasia.tolak_kode() || jsonb_build_object('galat', 'akun-salah');
  end if;
  return rahasia.buka_sesi(p_asal, v_id);
end;
$$;

create function public.daftar(p_asal text, p_kode_bidang text, p_nama text, p_jabatan text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_nama text := rahasia.rapikan_nama(p_nama);
  v_kode text := btrim(p_kode);
  v_id uuid;
  v_aturan text;
begin
  if rahasia.terlalu_sering() then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  if p_asal is not distinct from 'direktur' or not rahasia.kode_cocok(p_asal, p_kode_bidang) then
    return rahasia.tolak_kode() || jsonb_build_object('galat', 'kode-bidang-salah');
  end if;
  if rahasia.kode_lemah(v_kode, v_nama, p_kode_bidang) then
    return jsonb_build_object('galat', 'kode-lemah');
  end if;
  if (select count(*) from rahasia.pengurus where asal = p_asal) >= 60 then
    return jsonb_build_object('galat', 'bidang-penuh');
  end if;
  insert into rahasia.pengurus (asal, nama, jabatan, sidik)
  values (p_asal, v_nama, p_jabatan, extensions.crypt(v_kode, extensions.gen_salt('bf', 10)))
  returning id into v_id;
  return rahasia.buka_sesi(p_asal, v_id);
exception
  when unique_violation then
    get stacked diagnostics v_aturan = constraint_name;
    return jsonb_build_object('galat', case v_aturan when 'pengurus_satu_kepala' then 'kepala-ada' else 'nama-ada' end);
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'akun-tidak-lengkap');
end;
$$;

-- Dipanggil saat website dibuka, supaya perubahan jabatan atau penghapusan akun langsung terasa.
create function public.profil(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya record;
begin
  select * into v_saya from rahasia.siapa(p_token);
  if v_saya.asal is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return rahasia.isi_profil(v_saya.asal, v_saya.pengurus);
end;
$$;

-- Direktur memegang semua jadwal. Kepala dan sekretaris memegang jadwal bidangnya. Anggota hanya buatannya sendiri.
create function rahasia.boleh_kelola(p_token text, p_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select from public.jadwal j, rahasia.siapa(p_token) s
    where j.id = p_id
      and (s.asal = 'direktur' or (j.asal = s.asal and (s.jabatan in ('kepala', 'sekretaris') or j.pembuat = s.pengurus)))
  );
$$;

create or replace function public.simpan_jadwal(p_token text, p_isi jsonb, p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya record;
  v_isi public.jadwal;
  v_hasil public.jadwal;
begin
  select * into v_saya from rahasia.siapa(p_token);
  if v_saya.asal is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  v_isi := jsonb_populate_record(null::public.jadwal, p_isi);
  if v_saya.asal <> 'direktur' and v_isi.asal is distinct from v_saya.asal then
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
    insert into public.jadwal (nama, asal, jenis, tanggal_mulai, tanggal_selesai, jam_mulai, jam_selesai, tempat, keterangan, pembuat)
    values (v_isi.nama, v_isi.asal, v_isi.jenis, v_isi.tanggal_mulai, v_isi.tanggal_selesai, v_isi.jam_mulai, v_isi.jam_selesai, v_isi.tempat, v_isi.keterangan, v_saya.pengurus)
    returning * into v_hasil;
  else
    update public.jadwal set
      nama = v_isi.nama, asal = v_isi.asal, jenis = v_isi.jenis,
      tanggal_mulai = v_isi.tanggal_mulai, tanggal_selesai = v_isi.tanggal_selesai,
      jam_mulai = v_isi.jam_mulai, jam_selesai = v_isi.jam_selesai,
      tempat = v_isi.tempat, keterangan = v_isi.keterangan, diubah = now()
    where id = p_id and rahasia.boleh_kelola(p_token, p_id)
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

create or replace function public.hapus_jadwal(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  delete from public.jadwal where id = p_id and rahasia.boleh_kelola(p_token, p_id);
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;
  return '{}'::jsonb;
end;
$$;

-- Khusus Direktur: melihat dan mengatur akun pengurus.
create function public.daftar_pengurus(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('pengurus', coalesce(
    (select jsonb_agg(jsonb_build_object('id', id, 'asal', asal, 'nama', nama, 'jabatan', jabatan, 'dibuat', dibuat)
                      order by array_position(array['kepala', 'sekretaris', 'anggota'], jabatan), lower(nama))
     from rahasia.pengurus), '[]'::jsonb));
end;
$$;

create function public.ubah_jabatan(p_token text, p_id uuid, p_jabatan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  update rahasia.pengurus set jabatan = p_jabatan where id = p_id;
  if not found then
    return jsonb_build_object('galat', 'akun-tidak-ada');
  end if;
  return '{}'::jsonb;
exception
  when unique_violation then
    return jsonb_build_object('galat', 'kepala-ada');
  when integrity_constraint_violation then
    return jsonb_build_object('galat', 'akun-tidak-lengkap');
end;
$$;

-- Untuk pengurus yang lupa kodenya. Kode lama dan semua sesinya langsung tidak berlaku.
create function public.ganti_kode_pengurus(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_kode text := rahasia.kode_acak();
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  update rahasia.pengurus set sidik = extensions.crypt(v_kode, extensions.gen_salt('bf', 10)) where id = p_id;
  if not found then
    return jsonb_build_object('galat', 'akun-tidak-ada');
  end if;
  delete from rahasia.sesi where pengurus = p_id;
  return jsonb_build_object('kode', v_kode);
end;
$$;

-- Jadwal yang pernah ditambahkan akun ini tetap ada.
create function public.hapus_pengurus(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  delete from rahasia.pengurus where id = p_id;
  if not found then
    return jsonb_build_object('galat', 'akun-tidak-ada');
  end if;
  return '{}'::jsonb;
end;
$$;

revoke execute on all functions in schema rahasia from public, anon, authenticated;
revoke execute on function
  public.masuk_pengurus(text, text, text), public.daftar(text, text, text, text, text), public.profil(text),
  public.daftar_pengurus(text), public.ubah_jabatan(text, uuid, text), public.ganti_kode_pengurus(text, uuid), public.hapus_pengurus(text, uuid)
from public, anon, authenticated;
grant execute on function
  public.masuk_pengurus(text, text, text), public.daftar(text, text, text, text, text), public.profil(text),
  public.daftar_pengurus(text), public.ubah_jabatan(text, uuid, text), public.ganti_kode_pengurus(text, uuid), public.hapus_pengurus(text, uuid)
to anon;
