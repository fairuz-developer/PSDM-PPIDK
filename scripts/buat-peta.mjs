// Membuat src/lib/peta.json dari peta dunia Natural Earth (paket world-atlas, TopoJSON).
// Hanya perlu dijalankan lagi kalau kawasan atau ketelitiannya diubah: npm run peta
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoArea, geoCentroid, geoMercator, geoPath } from "d3-geo";
import { merge, mesh } from "topojson-client";
import { presimplify, quantile, simplify } from "topojson-simplify";

const dunia = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("world-atlas/countries-50m.json"), "utf8"));

// Kawasan Timur Tengah dan Afrika, memakai kode angka ISO 3166. Namanya ada di src/lib/negara.ts.
const KAWASAN = new Set(
  ("012 024 048 072 108 120 132 140 148 174 178 180 204 226 231 232 262 266 270 288 324 364 368 384 400 404 414 422 426 430 434 450 454 466 478 480 504 508 512 516 562 566 " +
    "586 004 624 634 646 678 682 686 690 694 706 710 716 728 729 732 748 760 768 784 788 792 800 818 834 854 887 894 275 376").split(" "),
);
// Yang tidak punya kode sendiri digambar bersama negara di sekitarnya.
const GABUNG = { Somaliland: "706" };
// Titik penanda yang diatur sendiri [bujur, lintang], karena titik tengahnya jatuh di tepi atau di luar daratan.
const TITIK = { "504": [-6.6, 32.2], "706": [45.3, 3.4], "792": [34.5, 39], "682": [44.5, 24], "887": [47, 15.7], "788": [9.4, 34.4], "818": [29.8, 26.8], "012": [2.6, 28.2] };

const semua = dunia.objects.countries.geometries;
const idDari = (g) => GABUNG[g.properties.name] ?? g.id;
const proyeksi = geoMercator().scale(420).translate([0, 0]);
// Dipotong sedikit lebih luas dari kawasannya, supaya tepinya tidak terlihat saat peta digeser.
proyeksi.clipExtent([proyeksi([-30, 52]), proyeksi([92, -44])]);

const sederhana = (batas) => {
  const p = presimplify(dunia);
  return simplify(p, quantile(p, batas));
};
const halus = sederhana(Number(process.argv[2] ?? 0.08));
const jalur = geoPath(proyeksi).digits(1);
const geometri = halus.objects.countries.geometries;

const negara = {};
for (const id of KAWASAN) {
  const bagian = geometri.filter((g) => idDari(g) === id);
  const bentuk = merge(halus, bagian);
  const d = jalur(bentuk);
  if (!d) throw new Error(`Bentuk negara ${id} kosong.`);
  // Titik penandanya di tengah daratan terbesarnya.
  const asli = merge(dunia, semua.filter((g) => idDari(g) === id));
  const terbesar = asli.coordinates.map((coordinates) => ({ type: "Polygon", coordinates })).sort((a, b) => geoArea(b) - geoArea(a))[0];
  const [x, y] = proyeksi(TITIK[id] ?? geoCentroid(terbesar));
  negara[id] = { d, x: +x.toFixed(1), y: +y.toFixed(1) };
}
const luar = jalur(merge(halus, geometri.filter((g) => !KAWASAN.has(idDari(g)))));
const garis = jalur(mesh(halus, halus.objects.countries, (a, b) => idDari(a) !== idDari(b) && KAWASAN.has(idDari(a)) && KAWASAN.has(idDari(b))));
const [[kiri], [, atas], [kanan], [, bawah]] = [proyeksi([-20, 0]), proyeksi([0, 43]), proyeksi([79, 0]), proyeksi([0, -36.5])];
const bulat = (n) => Math.round(n);
const isi = { batas: [kiri, atas, kanan, bawah].map(bulat), luar, garis, negara };
writeFileSync(new URL("../src/lib/peta.json", import.meta.url), `${JSON.stringify(isi)}\n`);
console.log(`src/lib/peta.json: ${Object.keys(negara).length} negara, ${Math.round(JSON.stringify(isi).length / 1024)} KB, batas ${isi.batas}`);
