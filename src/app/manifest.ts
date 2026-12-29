import type { MetadataRoute } from "next";
import { situs } from "@/lib/konten";

/** Supaya website ini bisa dipasang di layar utama HP dan terbuka seperti aplikasi. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: situs.nama,
    short_name: "PSDM Timtengka",
    description: situs.tagline,
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#ddd6c5",
    theme_color: situs.warnaUtama,
    icons: [192, 512].flatMap((n) => (["any", "maskable"] as const).map((purpose) => ({ src: `/ikon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose }))),
  };
}
