import panduan from "@content/panduan.json";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Arah } from "@/components/Arah";
import { Gerak } from "@/components/Gerak";
import { Kaki } from "@/components/Kaki";
import { KabarMuncul } from "@/components/kerja/KabarMuncul";
import { Kepala } from "@/components/Kepala";
import { Tur } from "@/components/Tur";
import { semuaBidang, situs } from "@/lib/konten";
import "./globals.css";

// Huruf yang sama dengan booklet.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-jakarta" });

const judul = `${situs.namaPendek} ${situs.organisasi}`;

export const metadata: Metadata = {
  title: { default: judul, template: `%s | ${judul}` },
  description: `${situs.nama}, ${situs.organisasi} ${situs.periode}. ${situs.tagline}`,
  icons: { icon: situs.logo },
};

export const viewport: Viewport = { themeColor: situs.warnaUtama };

const warna = {
  "--utama": situs.warnaUtama,
  "--sorotan": situs.warnaSorotan,
  "--latar": situs.warnaLatar,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} antialiased`} style={warna}>
      <body className="font-sans">
        <a
          href="#isi"
          className="sr-only rounded-tombol bg-utama px-5 py-3 font-semibold text-kertas focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20"
        >
          Langsung ke isi
        </a>
        <Gerak>
          <div className="flex min-h-dvh flex-col">
            <Kepala />
            {children}
            <Kaki />
          </div>
          <KabarMuncul />
          <Tur ajakan={panduan.ajakan} tur={panduan.tur} bidang={semuaBidang[0].slug} />
        </Gerak>
        <Arah />
      </body>
    </html>
  );
}
