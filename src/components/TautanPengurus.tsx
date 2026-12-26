"use client";

import Link from "next/link";
import { useSesi } from "@/lib/useSesi";
import { Ikon } from "./Ikon";

/** Pintu masuk pengurus di Beranda. */
export function TautanPengurus() {
  const sesi = useSesi();
  return (
    <Link href="/pengurus" className="gerak-[naik] flex min-h-11 [--tunda:380ms] items-center gap-2.5 font-semibold underline underline-offset-4 hover:decoration-2">
      <Ikon nama="orang" />
      {sesi ? "Buka akun pengurusmu" : "Masuk sebagai pengurus"}
    </Link>
  );
}
