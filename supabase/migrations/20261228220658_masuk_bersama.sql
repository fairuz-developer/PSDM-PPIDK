-- Kalender milik bersama: Direktur, BPH, Kepala Bidang, Sekretaris, dan Anggota sama-sama boleh mengubahnya.
-- Tidak ada lagi akun dan pendaftaran. Orang memilih perannya, lalu menulis kode atau namanya.
-- Karena siapa pun boleh mengubah, setiap perubahan dicatat dan bisa dikembalikan.

drop function public.masuk(text, text), public.masuk_pengurus(text, text, text), public.daftar(text, text, text, text, text),
  public.profil(text), public.daftar_pengurus(text), public.ubah_jabatan(text, uuid, text), public.ganti_kode_pengurus(text, uuid),
  public.hapus_pengurus(text, uuid), public.atur_kepala(text, text, text, text), public.daftar_kode(text), public.buat_kode(text, text),
  public.simpan_jadwal(text, jsonb, uuid), public.hapus_jadwal(text, uuid),
  rahasia.boleh_kelola(text, uuid), rahasia.asal_sesi(text), rahasia.siapa(text), rahasia.isi_profil(text, uuid),
  rahasia.buka_sesi(text, uuid), rahasia.kode_lemah(text, text, text), rahasia.kode_cocok(text, text), rahasia.tolak_kode(),
  rahasia.terlalu_sering(), rahasia.ganti_kode(text, bytea);

-- Kode bidang (dipakai Kepala dan Sekretaris) dan kode BPH bisa dilihat Direktur, jadi disimpan apa adanya di skema tertutup ini.
-- Kode Direktur tetap hanya disimpan sidiknya, jadi tidak bisa dibaca siapa pun.
delete from rahasia.kode where asal <> 'direktur';
alter table rahasia.kode
  alter column sidik drop not null,
  add column kode text,
  add check (case when asal = 'direktur' then sidik is not null and kode is null else kode is not null and sidik is null end);

delete from rahasia.sesi;
alter table rahasia.sesi
  drop column pengurus,
  add column peran text not null check (peran in ('direktur', 'bph', 'kepala', 'sekretaris', 'anggota')),
  add column nama text;

alter table public.jadwal
  drop column pembuat,
  -- Diisi `id` di content/proker.json kalau baris ini menggantikan proker yang ditulis di sana.
  add column proker text unique check (proker ~ '^[a-z0-9-]{2,60}$'),
  -- Tanggal setiap pertemuan, untuk acara yang tidak berturut-turut.
  add column pertemuan date[],
  -- Hanya untuk proker dari berkas, karena barisnya di sana tidak bisa ikut dihapus.
  add column dihapus boolean not null default false,
  alter column jenis drop not null,
  alter column tanggal_mulai drop not null,
  alter column tanggal_selesai drop not null,
  add check (dihapus or (jenis is not null and tanggal_mulai is not null and tanggal_selesai is not null)),
  add check (proker is not null or not dihapus),
  add check (pertemuan is null or (cardinality(pertemuan) between 2 and 40
    and pertemuan[1] = tanggal_mulai and pertemuan[cardinality(pertemuan)] = tanggal_selesai));
drop table rahasia.pengurus;

-- `sebelum` kosong berarti jadwalnya baru. `sesudah` kosong berarti jadwalnya dihapus.
create table rahasia.riwayat (
  id bigint generated always as identity primary key,
  pada timestamptz not null default now(),
  peran text not null,
  asal text not null,
  nama text,
  aksi text not null check (aksi in ('tambah', 'ubah', 'hapus', 'kembalikan')),
  sebelum jsonb,
  sesudah jsonb
);
create index on rahasia.riwayat (pada);
alter table rahasia.riwayat enable row level security;
revoke all on rahasia.riwayat from public, anon, authenticated;

-- 'kode' untuk kode yang salah, 'masuk' untuk sesi baru, 'ubah' untuk perubahan jadwal.
alter table rahasia.percobaan add column jenis text not null default 'kode';

create function rahasia.kebanyakan(p_jenis text, p_batas int, p_selama interval) returns boolean
language plpgsql set search_path = '' as $$
begin
  delete from rahasia.percobaan where pada < now() - interval '1 hour';
  delete from rahasia.sesi where sampai < now();
  return (select count(*) from rahasia.percobaan where ip = rahasia.alamat() and jenis = p_jenis and pada > now() - p_selama) >= p_batas;
end;
$$;

create function rahasia.hitung(p_jenis text) returns void
language sql set search_path = '' as $$
  insert into rahasia.percobaan (ip, jenis) values (rahasia.alamat(), p_jenis);
$$;

create function rahasia.kode_cocok(p_asal text, p_kode text) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select from rahasia.kode
    where asal = p_asal
      and case when kode is null then extensions.crypt(rahasia.rapikan(p_kode), sidik) = sidik else rahasia.rapikan(kode) = rahasia.rapikan(p_kode) end
  );
$$;

create function rahasia.siapa(p_token text) returns rahasia.sesi
language sql stable set search_path = '' as $$
  select s from rahasia.sesi s where s.sidik = sha256(convert_to(p_token, 'UTF8')) and s.sampai > now();
$$;

create function rahasia.profil(p_sesi rahasia.sesi) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('peran', p_sesi.peran, 'asal', p_sesi.asal, 'nama', p_sesi.nama));
$$;

-- Direktur, Kepala, dan Sekretaris cukup memakai kode. BPH memakai kode dan nama. Anggota cukup menulis nama.
create function public.masuk(p_peran text, p_asal text default null, p_nama text default null, p_kode text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_pusat boolean := p_peran in ('direktur', 'bph');
  v_asal text := case when v_pusat then p_peran else p_asal end;
  v_nama text := case when p_peran in ('bph', 'anggota') then rahasia.rapikan_nama(p_nama) end;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_sesi rahasia.sesi;
begin
  if coalesce(p_peran, '') not in ('direktur', 'bph', 'kepala', 'sekretaris', 'anggota')
    or coalesce(v_asal, '') !~ '^[a-z0-9-]{2,40}$' or (not v_pusat and v_asal in ('direktur', 'bph')) then
    return jsonb_build_object('galat', 'pilihan-salah');
  end if;
  if rahasia.kebanyakan('masuk', 40, '1 hour') or (p_peran <> 'anggota' and rahasia.kebanyakan('kode', 10, '15 minutes')) then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  if p_peran in ('bph', 'anggota') and coalesce(char_length(v_nama), 0) not between 2 and 80 then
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
  return rahasia.profil(v_sesi) || jsonb_build_object('token', v_token);
end;
$$;

-- Dipanggil saat website dibuka, supaya sesi dengan kode lama langsung berakhir.
create function public.profil(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return rahasia.profil(v_saya);
end;
$$;

-- Khusus Direktur: melihat dan mengganti kode.
create function public.lihat_kode(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if (rahasia.siapa(p_token)).peran is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('kode', (select coalesce(jsonb_object_agg(asal, kode), '{}') from rahasia.kode where kode is not null));
end;
$$;

-- Siapa pun yang masuk dengan kode lama langsung keluar, kecuali Direktur yang sedang menggantinya. Anggota tidak memakai kode.
create function public.atur_kode(p_token text, p_asal text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_kode text := btrim(p_kode);
  v_rapi text := rahasia.rapikan(v_kode);
  v_direktur boolean := p_asal = 'direktur';
begin
  if v_saya.peran is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  -- Kode Direktur membuka semua kode lain, jadi aturannya lebih ketat.
  if v_direktur and (char_length(v_rapi) < 8 or v_rapi !~ '[a-z]' or v_rapi !~ '[0-9]') then
    return jsonb_build_object('galat', 'kode-direktur-lemah');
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
  return '{}'::jsonb;
exception
  when integrity_constraint_violation then
    return jsonb_build_object('galat', 'pilihan-salah');
end;
$$;

-- Kalau Direktur lupa kodenya, jalankan ini di SQL Editor Supabase: select rahasia.ganti_kode('direktur');
create function rahasia.ganti_kode(p_asal text) returns text
language plpgsql set search_path = '' as $$
declare
  v_kode text := rahasia.kode_acak();
begin
  insert into rahasia.kode (asal, kode, sidik)
  values (p_asal, case when p_asal <> 'direktur' then v_kode end,
    case when p_asal = 'direktur' then extensions.crypt(rahasia.rapikan(v_kode), extensions.gen_salt('bf', 10)) end)
  on conflict (asal) do update set kode = excluded.kode, sidik = excluded.sidik, diganti = now();
  delete from rahasia.sesi where asal = p_asal and peran <> 'anggota';
  return v_kode;
end;
$$;

-- Catatan disimpan 90 hari.
create function rahasia.catat(p_saya rahasia.sesi, p_aksi text, p_sebelum public.jadwal, p_sesudah public.jadwal) returns void
language plpgsql set search_path = '' as $$
begin
  perform rahasia.hitung('ubah');
  delete from rahasia.riwayat where pada < now() - interval '90 days';
  insert into rahasia.riwayat (peran, asal, nama, aksi, sebelum, sesudah)
  values (p_saya.peran, p_saya.asal, p_saya.nama, p_aksi,
    case when p_sebelum.id is not null then to_jsonb(p_sebelum) end, case when p_sesudah.id is not null then to_jsonb(p_sesudah) end);
end;
$$;

-- Menambah jadwal kalau p_id dan p_proker kosong. Selain itu mengubah jadwal ber-id p_id, atau proker p_proker dari berkas.
create function public.simpan_jadwal(p_token text, p_isi jsonb, p_id uuid default null, p_proker text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_isi public.jadwal;
  v_lama public.jadwal;
  v_hasil public.jadwal;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if rahasia.kebanyakan('ubah', 100, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;

  v_isi := jsonb_populate_record(null::public.jadwal, p_isi);
  v_isi.nama := btrim(v_isi.nama);
  v_isi.tempat := nullif(btrim(v_isi.tempat), '');
  v_isi.keterangan := nullif(btrim(v_isi.keterangan), '');
  if v_isi.pertemuan is not null then
    select array_agg(distinct t order by t) into v_isi.pertemuan from unnest(v_isi.pertemuan) t where t is not null;
    v_isi.tanggal_mulai := v_isi.pertemuan[1];
    v_isi.tanggal_selesai := v_isi.pertemuan[cardinality(v_isi.pertemuan)];
    if cardinality(v_isi.pertemuan) = 1 then
      v_isi.pertemuan := null;
    end if;
  end if;
  v_isi.tanggal_selesai := coalesce(v_isi.tanggal_selesai, v_isi.tanggal_mulai);

  if p_id is not null or p_proker is not null then
    select * into v_lama from public.jadwal where case when p_id is not null then id = p_id and proker is null else proker = p_proker end for update;
    if not found and p_id is not null then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
  end if;
  if v_lama.id is null then
    if (select count(*) from public.jadwal) >= 1000 then
      return jsonb_build_object('galat', 'penuh');
    end if;
    insert into public.jadwal (nama, asal, jenis, tanggal_mulai, tanggal_selesai, pertemuan, jam_mulai, jam_selesai, tempat, keterangan, proker)
    values (v_isi.nama, v_isi.asal, v_isi.jenis, v_isi.tanggal_mulai, v_isi.tanggal_selesai, v_isi.pertemuan, v_isi.jam_mulai, v_isi.jam_selesai,
      v_isi.tempat, v_isi.keterangan, p_proker)
    returning * into v_hasil;
  else
    update public.jadwal set
      nama = v_isi.nama, asal = v_isi.asal, jenis = v_isi.jenis,
      tanggal_mulai = v_isi.tanggal_mulai, tanggal_selesai = v_isi.tanggal_selesai, pertemuan = v_isi.pertemuan,
      jam_mulai = v_isi.jam_mulai, jam_selesai = v_isi.jam_selesai,
      tempat = v_isi.tempat, keterangan = v_isi.keterangan, dihapus = false, diubah = now()
    where id = v_lama.id
    returning * into v_hasil;
  end if;
  perform rahasia.catat(v_saya, case when p_id is null and p_proker is null then 'tambah' else 'ubah' end, v_lama, v_hasil);
  return jsonb_build_object('jadwal', to_jsonb(v_hasil));
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

-- p_isi berisi nama dan asal proker, untuk proker dari berkas yang belum pernah diubah.
create function public.hapus_jadwal(p_token text, p_id uuid default null, p_proker text default null, p_isi jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_lama public.jadwal;
  v_hasil public.jadwal;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if rahasia.kebanyakan('ubah', 100, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;

  if p_proker is null then
    delete from public.jadwal where id = p_id and proker is null returning * into v_lama;
    if not found then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
  else
    select * into v_lama from public.jadwal where proker = p_proker for update;
    if v_lama.dihapus then
      return jsonb_build_object('galat', 'tidak-ada');
    end if;
    insert into public.jadwal (nama, asal, proker, dihapus)
    values (coalesce(v_lama.nama, p_isi ->> 'nama'), coalesce(v_lama.asal, p_isi ->> 'asal'), p_proker, true)
    on conflict (proker) do update set dihapus = true, diubah = now()
    returning * into v_hasil;
  end if;
  perform rahasia.catat(v_saya, 'hapus', v_lama, v_hasil);
  return jsonb_build_object('jadwal', case when v_hasil.id is not null then to_jsonb(v_hasil) end);
exception
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'isian-salah');
end;
$$;

create function public.lihat_riwayat(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if (rahasia.siapa(p_token)).peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  return jsonb_build_object('riwayat', (
    select coalesce(jsonb_agg(to_jsonb(r) order by r.id desc), '[]')
    from (select * from rahasia.riwayat order by id desc limit 40) r
  ));
end;
$$;

-- Mengembalikan jadwalnya seperti sebelum satu perubahan. Pengembaliannya ikut dicatat, jadi bisa dibatalkan juga.
create function public.kembalikan(p_token text, p_riwayat bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_saya rahasia.sesi := rahasia.siapa(p_token);
  v_catatan rahasia.riwayat;
  v_kini public.jadwal;
  v_hasil public.jadwal;
begin
  if v_saya.peran is null then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  if rahasia.kebanyakan('ubah', 100, '1 hour') then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  select * into v_catatan from rahasia.riwayat where id = p_riwayat;
  if not found then
    return jsonb_build_object('galat', 'tidak-ada');
  end if;

  delete from public.jadwal
  where id = (coalesce(v_catatan.sebelum, v_catatan.sesudah) ->> 'id')::uuid
    or proker = coalesce(v_catatan.sebelum, v_catatan.sesudah) ->> 'proker'
  returning * into v_kini;
  if v_catatan.sebelum is not null then
    insert into public.jadwal select (jsonb_populate_record(null::public.jadwal, v_catatan.sebelum)).* returning * into v_hasil;
  end if;
  -- Keadaannya sudah sama, jadi tidak ada yang perlu dikembalikan.
  if to_jsonb(v_kini) - 'diubah' is not distinct from to_jsonb(v_hasil) - 'diubah' then
    return jsonb_build_object('galat', 'sudah-sama');
  end if;
  perform rahasia.catat(v_saya, 'kembalikan', v_kini, v_hasil);
  return '{}'::jsonb;
end;
$$;

revoke execute on all functions in schema rahasia from public, anon, authenticated;
revoke execute on function
  public.masuk(text, text, text, text), public.profil(text), public.lihat_kode(text), public.atur_kode(text, text, text),
  public.simpan_jadwal(text, jsonb, uuid, text), public.hapus_jadwal(text, uuid, text, jsonb),
  public.lihat_riwayat(text), public.kembalikan(text, bigint)
from public, anon, authenticated;
grant execute on function
  public.masuk(text, text, text, text), public.profil(text), public.lihat_kode(text), public.atur_kode(text, text, text),
  public.simpan_jadwal(text, jsonb, uuid, text), public.hapus_jadwal(text, uuid, text, jsonb),
  public.lihat_riwayat(text), public.kembalikan(text, bigint)
to anon;
