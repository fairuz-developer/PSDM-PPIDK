"use client";

import { tulisPeran } from "@/lib/asal";
import { STATUS_LAPORAN, STATUS_TUGAS, tulisSiapa, type CatatanKerja } from "@/lib/kerja";
import { Lalu, TautanLuar, Teks } from "./Bagian";

const STATUS: Record<string, string> = { ...STATUS_TUGAS, ...STATUS_LAPORAN };

function tulis(c: CatatanKerja) {
  if (c.jenis === "ubah") return `mengubah ${c.isi}`;
  if (c.jenis === "komentar") return c.isi ? "menulis" : "menambah lampiran";
  return c.isi?.endsWith("%") ? `mengubah progres menjadi ${c.isi}` : `mengubah status menjadi ${STATUS[c.isi!] ?? c.isi}`;
}

/** Komentar, lampiran, dan perubahan, urut dari yang pertama. */
export function Catatan({ judul, catatan }: { judul: string; catatan: CatatanKerja[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[19px] font-bold">{judul}</h3>
      {!catatan.length && <p className="text-redup">Belum ada catatan.</p>}
      <ol className="flex flex-col gap-3 border-l-2 border-garis pl-4">
        {catatan.map((c) => (
          <li key={c.id} className={c.jenis === "komentar" ? "rounded-kartu bg-lembut px-4 py-3" : "text-base"}>
            <p className="text-base leading-snug text-pretty">
              <strong>{tulisSiapa(c)}</strong> {tulis(c)}
              <span className="text-redup">
                , {c.nama && `${tulisPeran(c)}, `}
                <Lalu pada={c.pada} />
              </span>
            </p>
            {c.jenis === "komentar" && c.isi && (
              <div className="mt-1.5">
                <Teks>{c.isi}</Teks>
              </div>
            )}
            {c.tautan && <TautanLuar alamat={c.tautan} />}
          </li>
        ))}
      </ol>
    </section>
  );
}
