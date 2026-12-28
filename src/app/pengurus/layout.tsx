import { RuangKerja } from "@/components/kerja/RuangKerja";
import { jadwalServer } from "@/lib/jadwal";
import { direktur, kepalaBidang, semuaBidang, semuaProker } from "@/lib/konten";
import { belumDiisi } from "@/lib/tampilan";
import { hariIniKairo } from "@/lib/tanggal";

export const revalidate = 3600;

const kepala = semuaBidang.flatMap(({ slug, nama: bidang }) => {
  const { nama, whatsapp } = kepalaBidang(slug);
  return belumDiisi(nama) ? [] : [{ asal: slug, bidang, nama, whatsapp }];
});

export default async function TataPengurus({ children }: LayoutProps<"/pengurus">) {
  return (
    <RuangKerja namaDirektur={direktur.nama} kepala={kepala} proker={semuaProker} jadwal={await jadwalServer()} hariIni={hariIniKairo()}>
      {children}
    </RuangKerja>
  );
}
