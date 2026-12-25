"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Ikon } from "./Ikon";

/** Jendela detail. Escape, klik di luar, dan tombol silang menutupnya; fokus kembali ke tombol yang membukanya. */
export function Dialog({
  atas,
  judul,
  bawah,
  gaya,
  latar = "bg-aksen",
  onTutup,
  children,
}: {
  atas: string;
  judul: string;
  bawah?: string;
  gaya?: React.CSSProperties;
  latar?: string;
  onTutup: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="judul-dialog"
      style={gaya}
      onClose={(e) => {
        if (!e.currentTarget.open) onTutup();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[560px] overflow-y-auto overscroll-contain rounded-kartu bg-kertas text-tinta backdrop:bg-[rgb(30_20_10/0.68)]"
    >
      <div className={`di-gelap flex items-start gap-4 border-b-4 border-emas pt-5 pr-5 pb-6 pl-7 text-kertas ${latar}`}>
        <div className="min-w-0 flex-1 pt-2">
          <p className="text-base font-semibold">{atas}</p>
          <h2 id="judul-dialog" className="mt-1 judul text-[26px] leading-tight">
            {judul}
          </h2>
          {bawah && <p className="mt-1">{bawah}</p>}
        </div>
        <button
          type="button"
          aria-label="Tutup"
          onClick={() => ref.current?.close()}
          className="grid size-11 flex-none place-items-center rounded-tombol bg-kertas/20 hover:bg-kertas/30"
        >
          <Ikon nama="tutup" tebal={2.4} />
        </button>
      </div>
      <div className="flex flex-col gap-5 px-7 pt-6 pb-7">{children}</div>
    </dialog>
  );
}
