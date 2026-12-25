import type { ReactNode } from "react";

/** Kartu judul di atas pemandangan. */
export function JudulPanggung({ judul, className, children }: { judul: string; className: string; children: ReactNode }) {
  return (
    <div id="isi" className={`kaca relative flex flex-col gap-2.5 rounded-kartu px-7 pt-6 pb-[26px] ${className}`}>
      <h1 className="font-judul text-[clamp(36px,4.6vw,58px)] leading-[1.08] tracking-[-0.015em]">{judul}</h1>
      <p className="text-pretty">{children}</p>
    </div>
  );
}
