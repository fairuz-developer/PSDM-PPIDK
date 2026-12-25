import { akhirBulan, awalBulan, selisihHari, tambahHari, urutanHari } from "./tanggal";
import type { Acara, Proker } from "./tipe";

/** Kalender selalu dihitung dari daftar proker. Tidak ada data kalender terpisah. */
export function susunAcara(proker: Proker[]): Acara[] {
  return proker
    .flatMap((p) => {
      if (!p.tanggalMulai) return [];
      if (p.sesi) return p.sesi.map((s, i) => ({ kunci: `${p.id}-${i}`, proker: p, mulai: s.tanggal, selesai: s.tanggal }));
      return [{ kunci: p.id, proker: p, mulai: p.tanggalMulai, selesai: p.tanggalSelesai ?? p.tanggalMulai }];
    })
    .sort((a, b) => a.mulai.localeCompare(b.mulai) || a.selesai.localeCompare(b.selesai));
}

export type Batang = {
  acara: Acara;
  /** Kolom pertama, 0 = Senin. */
  kolom: number;
  lebar: number;
  /** Jalur ke berapa dalam minggu itu, supaya acara yang bersamaan tidak bertumpuk. */
  jalur: number;
  /** Acaranya memang mulai atau selesai di minggu ini, bukan sambungan minggu lain. */
  mulaiDiSini: boolean;
  selesaiDiSini: boolean;
};

export type Minggu = {
  hari: { tanggal: string; diLuarBulan: boolean; acara: Acara[] }[];
  batang: Batang[];
  jumlahJalur: number;
};

/** Menyusun satu bulan ("2027-01") menjadi minggu Senin sampai Minggu. */
export function susunBulan(bulan: string, daftar: Acara[]): Minggu[] {
  const pertama = awalBulan(bulan);
  const terakhir = akhirBulan(bulan);
  const minggu: Minggu[] = [];

  for (let senin = tambahHari(pertama, -urutanHari(pertama)); senin <= terakhir; senin = tambahHari(senin, 7)) {
    const ahad = tambahHari(senin, 6);
    const hari = Array.from({ length: 7 }, (_, i) => {
      const tanggal = tambahHari(senin, i);
      return {
        tanggal,
        diLuarBulan: tanggal < pertama || tanggal > terakhir,
        acara: daftar.filter((a) => a.mulai <= tanggal && a.selesai >= tanggal),
      };
    });

    const ujungJalur: number[] = [];
    const batang: Batang[] = [];
    for (const acara of daftar) {
      if (acara.selesai < senin || acara.mulai > ahad) continue;
      const kolom = Math.max(0, selisihHari(senin, acara.mulai));
      const akhir = Math.min(6, selisihHari(senin, acara.selesai));
      let jalur = ujungJalur.findIndex((ujung) => ujung < kolom);
      if (jalur < 0) jalur = ujungJalur.length;
      ujungJalur[jalur] = akhir;
      batang.push({
        acara,
        kolom,
        lebar: akhir - kolom + 1,
        jalur,
        mulaiDiSini: acara.mulai >= senin,
        selesaiDiSini: acara.selesai <= ahad,
      });
    }
    minggu.push({ hari, batang, jumlahJalur: ujungJalur.length });
  }
  return minggu;
}
