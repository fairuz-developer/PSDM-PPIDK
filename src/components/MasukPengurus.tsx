import { Dialog } from "./Dialog";
import { PintuPengurus } from "./PintuPengurus";

export function MasukPengurus({ onMasuk, onTutup }: { onMasuk: () => void; onTutup: () => void }) {
  return (
    <Dialog atas="Khusus pengurus" judul="Masuk dulu" latar="bg-utama" lebar="max-w-[480px]" tutupDiLuar={false} onTutup={onTutup}>
      <PintuPengurus onMasuk={onMasuk} />
    </Dialog>
  );
}
