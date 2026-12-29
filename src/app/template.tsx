import { ViewTransition, type ReactNode } from "react";

/** Isi halaman berganti dengan halus, sementara kepala dan kaki situs tetap di tempatnya. Lihat `halaman` di globals.css. */
export default function Templat({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="halaman" exit="halaman" default="none">
      {children}
    </ViewTransition>
  );
}
