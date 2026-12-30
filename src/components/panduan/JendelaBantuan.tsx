"use client";

import panduan from "@content/panduan.json";
import Link from "next/link";
import { Dialog } from "../Dialog";
import { Ikon } from "../Ikon";
import { Demo } from "./Demo";

export function JendelaBantuan({ id, onTutup }: { id: string; onTutup: () => void }) {
  const f = panduan.fitur.find((x) => x.id === id)!;
  return (
    <Dialog lembar atas="Cara pakai" judul={f.nama} latar="bg-utama" lebar="max-w-[460px]" onTutup={onTutup}>
      <Demo id={id} nama={f.nama} />
      <p className="text-pretty">{f.penjelasan}</p>
      <Link href="/panduan" className="flex min-h-11 items-center gap-2 self-start font-semibold underline underline-offset-4 hover:decoration-2">
        Lihat semua panduan
        <Ikon nama="panah" ukuran={18} />
      </Link>
    </Dialog>
  );
}
