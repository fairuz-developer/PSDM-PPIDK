import { Dialog } from "./Dialog";
import { PintuPengurus } from "./PintuPengurus";

export function MasukPengurus({ atas = "Kalender bersama", onMasuk, onTutup }: { atas?: string; onMasuk: () => void; onTutup: () => void }) {
  return (
    <Dialog atas={atas} judul="Masuk dulu" latar="bg-utama" lebar="max-w-[480px]" tutupDiLuar={false} onTutup={onTutup}>
      <PintuPengurus onMasuk={onMasuk} />
    </Dialog>
  );
}
