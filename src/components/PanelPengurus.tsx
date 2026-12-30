import { belumDiisi, gayaBidang } from "@/lib/tampilan";
import { tulisJadwal } from "@/lib/tanggal";
import type { Bidang, Orang, Proker } from "@/lib/tipe";
import { Dialog } from "./Dialog";
import { LabelStatus } from "./LabelStatus";
import { TombolWa } from "./TombolWa";

/** Tugas seorang pengurus dan proker yang dipegangnya. Dibuka dari bagan struktur dan dari peta. */
export function PanelPengurus({ orang, bidang, proker: semuaProker, onTutup }: { orang: Orang; bidang?: Bidang; proker: Proker[]; onTutup: () => void }) {
  const proker = semuaProker.filter((p) => p.pic.some((x) => x.id === orang.id || x.nama.toLowerCase().includes(orang.nama.toLowerCase())));
  const tanda = orang.tugas.every(belumDiisi) ? "Belum diisi" : orang.tugasDraf ? "Draf" : null;
  return (
    <Dialog
      atas={bidang ? `${orang.jabatan}, ${bidang.nama}` : orang.jabatan}
      judul={orang.nama}
      bawah={orang.asalPPI}
      gaya={gayaBidang(bidang ?? { warna: "var(--utama)" })}
      onTutup={onTutup}
    >
      {bidang && <TombolWa orang={orang} bidang={bidang} tulisan="Kirim pesan" className="self-start" />}
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[1.1875rem] font-bold">Tugas dan tanggung jawab</h3>
          {tanda && (
            <span className="rounded-tombol border border-dashed border-putus px-3 py-0.5 text-[0.9375rem] font-semibold text-redup">{tanda}</span>
          )}
        </div>
        {orang.tugas.length ? (
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {orang.tugas.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : (
          <p className="text-redup">Rincian tugasnya belum ditulis.</p>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-[1.1875rem] font-bold">Proker yang dipegang</h3>
        {proker.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[10px] bg-aksen-muda px-3.5 py-2.5">
            <div className="flex-[1_1_260px]">
              <p className="font-bold">{p.nama}</p>
              <p className="text-base">{tulisJadwal(p)}</p>
            </div>
            <LabelStatus status={p.status} />
          </div>
        ))}
        {!proker.length && <p className="text-redup">Belum ada proker yang mencantumkan namanya sebagai PIC.</p>}
      </section>
    </Dialog>
  );
}
