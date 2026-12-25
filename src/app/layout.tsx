import type { Metadata, Viewport } from "next";
import { Figtree, Tenor_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Kaki } from "@/components/Kaki";
import { situs } from "@/lib/konten";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const tenor = Tenor_Sans({ subsets: ["latin"], weight: "400", variable: "--font-tenor" });

const judul = `${situs.namaPendek} ${situs.organisasi}`;

export const metadata: Metadata = {
  title: { default: judul, template: `%s | ${judul}` },
  description: `${situs.nama}, ${situs.organisasi} ${situs.periode}. ${situs.tagline}`,
  icons: { icon: situs.logo },
};

export const viewport: Viewport = { themeColor: situs.warnaLatar };

const warna = {
  "--utama": situs.warnaUtama,
  "--sorotan": situs.warnaSorotan,
  "--latar": situs.warnaLatar,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${figtree.variable} ${tenor.variable} antialiased`} style={warna}>
      <body className="font-sans">
        <a
          href="#isi"
          className="sr-only rounded-full bg-utama px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20"
        >
          Langsung ke isi
        </a>
        <div className="flex flex-col gap-tepi p-tepi">
          {children}
          <Kaki />
        </div>
      </body>
    </html>
  );
}
