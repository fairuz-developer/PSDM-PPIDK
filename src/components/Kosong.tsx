import type { ReactNode } from "react";
import { Ikon } from "./Ikon";

/** Pengganti daftar yang belum ada isinya. */
export const Kosong = ({ ikon = "bintang", children }: { ikon?: string; children: ReactNode }) => (
  <div className="flex items-center gap-3.5 rounded-kartu border border-dashed border-putus bg-kertas/60 px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4">
    <span className="grid size-10 flex-none place-items-center rounded-tombol bg-lembut text-redup">
      <Ikon nama={ikon} ukuran={22} />
    </span>
    <div className="flex min-w-0 flex-1 flex-col items-start gap-2 text-pretty text-redup">{children}</div>
  </div>
);
