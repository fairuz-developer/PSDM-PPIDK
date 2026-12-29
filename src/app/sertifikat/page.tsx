import type { Metadata } from "next";
import { CekSertifikat } from "@/components/CekSertifikat";
import { Panggung } from "@/components/Panggung";

export const metadata: Metadata = {
  title: "Cek sertifikat",
  description: "Periksa keaslian sertifikat kegiatan Direktorat PSDM dengan nomornya.",
};

export default function HalamanSertifikat() {
  return (
    <main className="flex flex-col gap-6 pb-10">
      <Panggung judul="Cek sertifikat" ikon="perisai">
        Tulis nomornya untuk memastikan sertifikat itu diterbitkan Direktorat PSDM.
      </Panggung>
      <section aria-label="Periksa nomor" className="gerak-[naik] panel p-[clamp(20px,3vw,44px)] [--tunda:200ms]">
        <div className="max-w-[640px]">
          <CekSertifikat />
        </div>
      </section>
    </main>
  );
}
