import { RuangKerja } from "@/components/kerja/RuangKerja";
import { jadwalServer } from "@/lib/jadwal";
import { prokerServer, strukturServer } from "@/lib/konten";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

export default async function TataPengurus({ children }: LayoutProps<"/pengurus">) {
  const [struktur, proker, jadwal] = await Promise.all([strukturServer(), prokerServer(), jadwalServer()]);
  const kepala = struktur.bidang.map(({ bidang, kabid }) => ({ asal: bidang.slug, bidang: bidang.nama, nama: kabid.nama, whatsapp: kabid.whatsapp }));
  return (
    <RuangKerja namaDirektur={struktur.direktur.nama} kepala={kepala} proker={proker} jadwal={jadwal} hariIni={hariIniKairo()}>
      {children}
    </RuangKerja>
  );
}
