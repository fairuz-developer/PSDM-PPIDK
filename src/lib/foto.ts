// Batas yang sama dengan kolom `foto` di database.
const BATAS = 60_000;
const LEBAR = 330;
const TINGGI = 396;

/** Memotong foto menjadi 5:6 dan mengecilkannya sampai muat disimpan. Lokasi dan data kamera di berkas aslinya ikut hilang. */
export async function kecilkanFoto(berkas: File): Promise<string> {
  const gbr = await createImageBitmap(berkas);
  const skala = Math.max(LEBAR / gbr.width, TINGGI / gbr.height);
  const k = document.createElement("canvas");
  k.width = LEBAR;
  k.height = TINGGI;
  const c = k.getContext("2d")!;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, LEBAR, TINGGI);
  // Potongannya lebih banyak di bawah, supaya kepala tidak terpotong.
  c.drawImage(gbr, (LEBAR - gbr.width * skala) / 2, (TINGGI - gbr.height * skala) * 0.25, gbr.width * skala, gbr.height * skala);
  gbr.close();
  for (const mutu of [0.85, 0.7, 0.55, 0.4, 0.25]) {
    const hasil = k.toDataURL("image/jpeg", mutu);
    if (hasil.length <= BATAS) return hasil;
  }
  throw new Error("Foto terlalu rumit untuk dikecilkan.");
}

export type Gambar = {
  /** Isi JPEG-nya dalam base64, untuk dikirim. */
  isi: string;
  lebar: number;
  tinggi: number;
  /** Untuk ditampilkan sebelum terkirim. */
  lihat: string;
};

/** Mengecilkan foto kegiatan sampai sisi terpanjangnya 1400 piksel. Lokasi dan data kameranya ikut hilang. */
export async function kecilkanGambar(berkas: File): Promise<Gambar> {
  const gbr = await createImageBitmap(berkas);
  const k = document.createElement("canvas");
  for (const [sisi, mutu] of [[1400, 0.74], [1400, 0.55], [1100, 0.5], [800, 0.45]]) {
    const skala = Math.min(1, sisi / Math.max(gbr.width, gbr.height));
    k.width = Math.max(1, Math.round(gbr.width * skala));
    k.height = Math.max(1, Math.round(gbr.height * skala));
    const c = k.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, k.width, k.height);
    c.drawImage(gbr, 0, 0, k.width, k.height);
    const lihat = k.toDataURL("image/jpeg", mutu);
    // Batas database 600.000 byte, dan base64 sepertiga lebih panjang.
    if (lihat.length < 780_000) {
      gbr.close();
      return { isi: lihat.split(",")[1], lebar: k.width, tinggi: k.height, lihat };
    }
  }
  throw new Error("Foto terlalu rumit untuk dikecilkan.");
}
