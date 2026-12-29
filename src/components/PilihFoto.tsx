import { kecilkanFoto } from "@/lib/foto";
import { FotoData } from "./FotoData";

/** Memilih foto profil. Fotonya langsung dipotong dan dikecilkan di sini, sebelum dikirim. */
export function PilihFoto({ isi, nama, onPilih, onGalat }: { isi?: string | null; nama: string; onPilih: (foto: string | null) => void; onGalat: (pesan: string) => void }) {
  async function pilih(berkas?: File) {
    if (!berkas) return;
    onGalat("");
    try {
      onPilih(await kecilkanFoto(berkas));
    } catch {
      onGalat("Fotonya tidak bisa dibuka. Coba berkas JPG atau PNG.");
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <FotoData isi={isi} nama={nama || "?"} ukuran="h-[6.75rem] w-[5.625rem] text-xl" className="bg-aksen-muda text-aksen-tua" />
      <div className="flex flex-[1_1_180px] flex-col items-start gap-2">
        <label className="flex w-full flex-col gap-1.5">
          <span className="font-semibold">Foto</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => pilih(e.target.files?.[0])}
            className="w-full min-w-0 text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-tombol file:border file:border-putus file:bg-kertas file:px-4 file:font-semibold"
          />
        </label>
        {isi && (
          <button type="button" onClick={() => onPilih(null)} className="min-h-11 font-semibold underline underline-offset-4">
            Hapus foto
          </button>
        )}
      </div>
    </div>
  );
}
