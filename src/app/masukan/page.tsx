import type { Metadata } from "next";
import { FormMasukan } from "@/components/FormMasukan";
import { Panggung } from "@/components/Panggung";

export const metadata: Metadata = {
  title: "Masukan",
  description: "Kirim kritik dan saran untuk Direktorat PSDM tanpa nama.",
};

const JAMINAN = [
  ["Tanpa nama", "Formulir ini tidak menanyakan siapa kamu, dan nama atau alamat jaringanmu tidak disimpan bersama isinya."],
  ["Hanya dibaca Direktur", "Kepala Bidang, BPH, anggota, dan Administrator tidak bisa membukanya."],
  ["Ditindaklanjuti", "Setiap masukan ditandai sudah dibaca dan sudah ditindaklanjuti atau belum."],
];

export default function HalamanMasukan() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Kritik dan saran" ikon="surat">
        Sampaikan apa adanya. Masukanmu langsung ke Direktur, tanpa nama.
      </Panggung>
      <div className="gerak-[naik] panel flex flex-wrap items-start gap-x-14 gap-y-10 p-[clamp(1.125rem,3vw,2.75rem)] [--tunda:200ms]">
        <section aria-label="Formulir masukan" className="min-w-0 flex-[2_1_440px] rounded-kartu border border-garis bg-kertas p-[clamp(1rem,2vw,1.75rem)]">
          <FormMasukan />
        </section>
        <section aria-labelledby="jaminan" className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
          <h2 id="jaminan" className="judul text-2xl leading-tight">
            Bagaimana masukanmu dijaga
          </h2>
          <dl className="flex flex-col gap-3.5">
            {JAMINAN.map(([judul, isi]) => (
              <div key={judul} className="border-t border-garis pt-3">
                <dt className="font-bold">{judul}</dt>
                <dd className="text-pretty text-redup">{isi}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
