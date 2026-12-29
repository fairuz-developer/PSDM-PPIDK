import type { ReactNode } from "react";
import { Ikon } from "./Ikon";

/** Isian yang tidak terlihat orang. Yang mengisinya hampir pasti robot, dan database mengabaikan kirimannya. */
export function Jebakan({ nilai, onUbah }: { nilai: string; onUbah: (teks: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <input tabIndex={-1} name="situs_web" autoComplete="off" value={nilai} onChange={(e) => onUbah(e.target.value)} />
    </div>
  );
}

/** Tanda berhasil setelah formulir dikirim. */
export function Berhasil({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <div role="status" className="gerak-[naik] flex items-start gap-4 rounded-kartu border border-emas bg-lembut p-5 [--lama:0.4s]">
      <span className="grid size-11 flex-none place-items-center rounded-full bg-utama text-kertas">
        <Ikon nama="perisai" ukuran={24} />
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="judul text-2xl leading-tight">{judul}</p>
        <div className="text-pretty">{children}</div>
      </div>
    </div>
  );
}
