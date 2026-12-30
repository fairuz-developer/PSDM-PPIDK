"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Ikon } from "./Ikon";

/** Jendela detail. Escape, tombol silang, dan (kecuali di formulir) klik di luar menutupnya; fokus kembali ke tombol yang membukanya. */
export function Dialog({
  atas,
  judul,
  bawah,
  gaya,
  latar = "bg-aksen",
  lebar = "max-w-[560px]",
  tutupDiLuar = true,
  lembar = false,
  onTutup,
  children,
}: {
  atas: string;
  judul: string;
  bawah?: string;
  gaya?: React.CSSProperties;
  latar?: string;
  lebar?: string;
  /** Matikan di formulir, supaya isian tidak hilang karena salah sentuh. */
  tutupDiLuar?: boolean;
  /** Di HP dan tablet, muncul dari bawah layar. */
  lembar?: boolean;
  onTutup: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idJudul = useId();

  // Layout effect, supaya jendela ditutup sebelum dilepas dan fokusnya sempat kembali.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // Tunggu gerak tutupnya selesai. Tanpa animasi, daftarnya kosong dan jendelanya langsung tertutup.
  async function tutup() {
    const dialog = ref.current;
    if (!dialog || "tutup" in dialog.dataset) return;
    dialog.dataset.tutup = "";
    await Promise.allSettled(dialog.getAnimations().map((a) => a.finished));
    dialog.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={idJudul}
      style={gaya}
      onClose={(e) => {
        if (!e.currentTarget.open) onTutup();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        tutup();
      }}
      onClick={(e) => {
        if (tutupDiLuar && e.target === e.currentTarget) tutup();
      }}
      className={`m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-20px)] sm:w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-kartu bg-kertas text-tinta backdrop:bg-[rgb(30_20_10/0.68)] ${lebar} ${lembar ? "lembar" : ""}`}
    >
      <div className={`di-gelap flex items-start gap-4 border-b-4 border-emas pt-3 pr-3 pb-4 pl-4 text-kertas sm:pt-5 sm:pr-5 sm:pb-6 sm:pl-7 ${latar}`}>
        <div className="min-w-0 flex-1 pt-1 sm:pt-2">
          <p className="text-base font-semibold">{atas}</p>
          <h2 id={idJudul} className="mt-1 judul text-[1.375rem] leading-tight sm:text-[1.625rem]">
            {judul}
          </h2>
          {bawah && <p className="mt-1">{bawah}</p>}
        </div>
        <button
          type="button"
          aria-label="Tutup"
          onClick={tutup}
          className="grid size-11 flex-none place-items-center rounded-tombol bg-kertas/20 hover:bg-kertas/30"
        >
          <Ikon nama="tutup" tebal={2.4} />
        </button>
      </div>
      <div className="flex flex-col gap-4 px-4 pt-4 pb-5 sm:gap-5 sm:px-7 sm:pt-6 sm:pb-7">{children}</div>
    </dialog>
  );
}
