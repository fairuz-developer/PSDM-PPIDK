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
