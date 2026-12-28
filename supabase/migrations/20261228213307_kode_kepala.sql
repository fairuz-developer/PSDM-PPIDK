-- Direktur menentukan sendiri kode setiap Kepala Bidang. Kepala Bidang masuk cukup dengan memilih bidangnya dan menulis kode itu.

-- Kepala Bidang bisa masuk walaupun kode untuk mendaftar di bidangnya belum dibuat.
-- Sesi pengurus sudah terikat ke akunnya, jadi tidak perlu terikat ke kode bidang juga.
alter table rahasia.sesi drop constraint sesi_asal_fkey;

-- Tanpa nama, yang dicocokkan adalah akun Kepala Bidang di bidang itu.
create or replace function public.masuk_pengurus(p_asal text, p_nama text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if rahasia.terlalu_sering() then
    return jsonb_build_object('galat', 'terlalu-sering');
  end if;
  select id into v_id from rahasia.pengurus
  where asal = p_asal
    and case when p_nama is null then jabatan = 'kepala' else lower(nama) = lower(rahasia.rapikan_nama(p_nama)) end
    and extensions.crypt(left(btrim(p_kode), 100), sidik) = sidik;
  if v_id is null then
    return rahasia.tolak_kode() || jsonb_build_object('galat', case when p_nama is null then 'kode-salah' else 'akun-salah' end);
  end if;
  return rahasia.buka_sesi(p_asal, v_id);
end;
$$;

-- Membuat akun Kepala Bidang, atau mengganti nama dan kodenya kalau sudah ada. Kode lama dan sesinya langsung tidak berlaku.
create function public.atur_kepala(p_token text, p_asal text, p_nama text, p_kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_nama text := rahasia.rapikan_nama(p_nama);
  v_kode text := btrim(p_kode);
  v_sidik text;
  v_akun rahasia.pengurus;
begin
  if rahasia.asal_sesi(p_token) is distinct from 'direktur' then
    return jsonb_build_object('galat', 'sesi-habis');
  end if;
  -- Kode tanpa huruf ditolak karena mudah berupa nomor telepon atau tanggal lahir.
  if v_kode is null or char_length(v_kode) not between 8 and 60 or octet_length(v_kode) > 72
    or v_kode !~ '[[:alpha:]]' or rahasia.kode_cocok(p_asal, v_kode) then
    return jsonb_build_object('galat', 'kode-kepala-lemah');
  end if;
  v_sidik := extensions.crypt(v_kode, extensions.gen_salt('bf', 10));

  select * into v_akun from rahasia.pengurus
  where asal = p_asal and (jabatan = 'kepala' or lower(nama) = lower(v_nama))
  order by jabatan = 'kepala' desc limit 1;
  if found then
    update rahasia.pengurus set nama = v_nama, jabatan = 'kepala', sidik = v_sidik where id = v_akun.id returning * into v_akun;
    delete from rahasia.sesi where pengurus = v_akun.id;
  else
    insert into rahasia.pengurus (asal, nama, jabatan, sidik) values (p_asal, v_nama, 'kepala', v_sidik) returning * into v_akun;
  end if;
  return jsonb_build_object('akun', to_jsonb(v_akun) - 'sidik');
exception
  when unique_violation then
    return jsonb_build_object('galat', 'nama-dipakai');
  when data_exception or integrity_constraint_violation then
    return jsonb_build_object('galat', 'akun-tidak-lengkap');
end;
$$;

revoke execute on function public.atur_kepala(text, text, text, text) from public, anon, authenticated;
grant execute on function public.atur_kepala(text, text, text, text) to anon;
