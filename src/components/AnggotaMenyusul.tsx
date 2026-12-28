/** Tempat untuk anggota yang namanya belum ditulis di struktur.json. */
export function AnggotaMenyusul({ jumlah }: { jumlah: number }) {
  if (jumlah <= 0) return null;
  return (
    <p className="rounded-tombol border border-dashed border-putus px-4 py-3 text-base text-redup">
      {jumlah} anggota, namanya menyusul
    </p>
  );
}
