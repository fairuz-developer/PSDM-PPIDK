// Tur panduan dijalankan dari ajakan pertama kali dan dari halaman /panduan. Lihat src/components/Tur.tsx.

const TEMPAT = "psdm-tur";
const pendengar = new Set<() => void>();
// Dipakai kalau browser tidak mengizinkan localStorage.
let ingatan = false;
let berjalan = false;

const kabari = () => pendengar.forEach((berubah) => berubah());

export function pantauTur(berubah: () => void) {
  pendengar.add(berubah);
  return () => {
    pendengar.delete(berubah);
  };
}

export function sudahLihatTur() {
  try {
    return ingatan || localStorage.getItem(TEMPAT) !== null;
  } catch {
    return ingatan;
  }
}

export function tandaiTur() {
  ingatan = true;
  try {
    localStorage.setItem(TEMPAT, "sudah");
  } catch {}
  kabari();
}

export const turBerjalan = () => berjalan;

export function mulaiTur() {
  berjalan = true;
  tandaiTur();
}

export function hentikanTur() {
  berjalan = false;
  kabari();
}
