import peta from "./peta.json";
import type { Bidang, Orang, Struktur } from "./tipe";

/**
 * Negara di kawasan Timur Tengah dan Afrika: kode angka ISO 3166, lalu namanya. Nama sesudah yang pertama adalah
 * tulisan lain yang juga dikenali di kolom asal PPI. Bentuk dan letaknya ada di peta.json.
 */
const NAMA: Record<string, string[]> = {
  "012": ["Aljazair"], "024": ["Angola"], "048": ["Bahrain"], "072": ["Botswana"], "108": ["Burundi"], "120": ["Kamerun"],
  "132": ["Tanjung Verde"], "140": ["Afrika Tengah"], "148": ["Chad"], "174": ["Komoro"], "178": ["Kongo"],
  "180": ["Republik Demokratik Kongo", "RD Kongo"], "204": ["Benin"], "226": ["Guinea Khatulistiwa"], "231": ["Ethiopia", "Etiopia"],
  "232": ["Eritrea"], "262": ["Djibouti", "Jibuti"], "266": ["Gabon"], "270": ["Gambia"], "275": ["Palestina"], "288": ["Ghana"],
  "324": ["Guinea"], "364": ["Iran"], "368": ["Irak"], "384": ["Pantai Gading"], "400": ["Yordania", "Jordania"], "404": ["Kenya"],
  "414": ["Kuwait"], "422": ["Lebanon", "Libanon"], "426": ["Lesotho"], "430": ["Liberia"], "434": ["Libya"], "450": ["Madagaskar"],
  "454": ["Malawi"], "466": ["Mali"], "478": ["Mauritania"], "480": ["Mauritius"], "504": ["Maroko"], "508": ["Mozambik"],
  "512": ["Oman"], "516": ["Namibia"], "562": ["Niger"], "566": ["Nigeria"], "586": ["Pakistan"], "004": ["Afganistan", "Afghanistan"],
  "624": ["Guinea-Bissau", "Guinea Bissau"], "634": ["Qatar"], "646": ["Rwanda"], "678": ["Sao Tome dan Principe"],
  "682": ["Arab Saudi", "Saudi Arabia", "Saudi"], "686": ["Senegal"], "690": ["Seychelles"], "694": ["Sierra Leone"], "706": ["Somalia"],
  "710": ["Afrika Selatan"], "716": ["Zimbabwe"], "728": ["Sudan Selatan"], "729": ["Sudan"], "748": ["Eswatini"],
  "760": ["Suriah", "Syria"], "768": ["Togo"], "784": ["Uni Emirat Arab", "UEA"], "788": ["Tunisia"], "792": ["Turki", "Turkiye"],
  "800": ["Uganda"], "818": ["Mesir"], "834": ["Tanzania"], "854": ["Burkina Faso"], "887": ["Yaman"], "894": ["Zambia"],
};

// Nama yang panjang dicocokkan lebih dulu, supaya "Sudan Selatan" tidak terbaca sebagai "Sudan".
const COCOK = Object.entries(NAMA)
  .flatMap(([id, nama]) => nama.map((n) => ({ id, panjang: n.length, pola: new RegExp(`(^|[^a-z])${n}([^a-z]|$)`, "i") })))
  .sort((a, b) => b.panjang - a.panjang);

/** Negara dari tulisan asal PPI, misalnya "PPMI Mesir" menjadi Mesir. Kosong kalau tidak dikenali. */
export function cariNegara(asalPPI: string) {
  // Huruf beraksen disamakan, misalnya "Türkiye".
  const tulisan = asalPPI.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return COCOK.find((c) => c.pola.test(tulisan))?.id;
}

export type OrangPeta = { orang: Orang; bidang?: Bidang };
export type Negara = {
  id: string;
  nama: string;
  /** Dipakai di alamat halaman, misalnya /peta#arab-saudi. */
  slug: string;
  x: number;
  y: number;
  orang: OrangPeta[];
};

const TITIK = peta.negara as Record<string, { d: string; x: number; y: number }>;

/** Pengurus dikelompokkan menurut negara asal PPI-nya, yang terbanyak lebih dulu. `lain` berisi yang negaranya belum dikenali. */
export function kelompokNegara({ direktur, bidang }: Struktur): { negara: Negara[]; lain: OrangPeta[] } {
  const semua: OrangPeta[] = [{ orang: direktur }, ...bidang.flatMap((b) => [b.kabid, ...b.anggota].map((orang) => ({ orang, bidang: b.bidang })))];
  const kelompok = new Map<string, OrangPeta[]>();
  const lain: OrangPeta[] = [];
  for (const o of semua) {
    const id = cariNegara(o.orang.asalPPI ?? "");
    if (id) kelompok.set(id, [...(kelompok.get(id) ?? []), o]);
    else lain.push(o);
  }
  return {
    negara: [...kelompok]
      .map(([id, orang]) => ({ id, nama: NAMA[id][0], slug: NAMA[id][0].toLowerCase().replaceAll(" ", "-"), x: TITIK[id].x, y: TITIK[id].y, orang }))
      .sort((a, b) => b.orang.length - a.orang.length || a.nama.localeCompare(b.nama)),
    lain,
  };
}
