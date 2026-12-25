// Pembaca JSON kecil yang ingat nomor baris, supaya pesan kesalahannya mudah diikuti.

export class KesalahanJson extends Error {
  constructor(pesan, baris) {
    super(pesan);
    this.baris = baris;
  }
}

/**
 * @param {string} teks
 * @returns {{ nilai: unknown, baris: Map<string, number> }} `baris` berisi nomor baris tiap jalur, misalnya "3.nama".
 */
export function bacaJson(teks) {
  let i = teks.charCodeAt(0) === 0xfeff ? 1 : 0;
  let nomor = 1;
  let barisAkhir = 1; // baris isi terakhir yang sudah dibaca
  const baris = new Map();

  const gagal = (pesan, di = nomor) => {
    throw new KesalahanJson(pesan, di);
  };
  const spasi = () => {
    while (i < teks.length && /\s/.test(teks[i])) {
      if (teks[i] === "\n") nomor++;
      i++;
    }
  };

  function untai() {
    const mulai = i++;
    while (teks[i] !== '"') {
      if (i >= teks.length || teks[i] === "\n") {
        gagal('Tanda kutip penutup (") belum ada.');
      }
      i += teks[i] === "\\" ? 2 : 1;
    }
    i++;
    barisAkhir = nomor;
    try {
      return JSON.parse(teks.slice(mulai, i));
    } catch {
      return gagal('Ada tanda garis miring terbalik (\\) yang salah. Hapus tanda itu, atau tulis dua kali (\\\\).');
    }
  }

  function pemisah(penutup) {
    spasi();
    if (teks[i] === penutup) return false;
    if (teks[i] !== ",") {
      if (i >= teks.length) gagal(`Tanda penutup ${penutup} belum ada di akhir berkas.`, barisAkhir);
      gagal("Kurang tanda koma (,) di akhir baris ini.", barisAkhir);
    }
    const barisKoma = nomor;
    i++;
    spasi();
    if (teks[i] === penutup) gagal(`Ada koma berlebih sebelum tanda ${penutup}. Hapus koma itu.`, barisKoma);
    return true;
  }

  function nilaiBerikut(jalur) {
    spasi();
    baris.set(jalur, nomor);
    const di = (k) => (jalur ? `${jalur}.${k}` : String(k));
    const c = teks[i];
    if (c === '"') return untai();
    if (c === "[") {
      const hasil = [];
      i++;
      spasi();
      if (teks[i] !== "]") {
        do hasil.push(nilaiBerikut(di(hasil.length)));
        while (pemisah("]"));
      }
      i++;
      barisAkhir = nomor;
      return hasil;
    }
    if (c === "{") {
      const hasil = {};
      i++;
      spasi();
      if (teks[i] !== "}") {
        do {
          spasi();
          if (teks[i] !== '"') gagal('Nama kolom harus diapit tanda kutip, misalnya "nama".');
          const barisKunci = nomor;
          const kunci = untai();
          if (Object.hasOwn(hasil, kunci)) gagal(`Kolom "${kunci}" ditulis dua kali.`, barisKunci);
          spasi();
          if (teks[i] !== ":") gagal(`Kurang tanda titik dua (:) setelah "${kunci}".`, barisKunci);
          i++;
          hasil[kunci] = nilaiBerikut(di(kunci));
        } while (pemisah("}"));
      }
      i++;
      barisAkhir = nomor;
      return hasil;
    }
    const kata = /^[^\s,\]}]+/.exec(teks.slice(i))?.[0];
    if (!kata) gagal("Isinya belum ditulis.");
    try {
      const hasil = JSON.parse(kata);
      i += kata.length;
      barisAkhir = nomor;
      return hasil;
    } catch {
      return gagal(`Tulisan ${kata} harus diapit tanda kutip, misalnya "${kata.replace(/["“”']/g, "")}".`);
    }
  }

  const nilai = nilaiBerikut("");
  spasi();
  if (i < teks.length) gagal("Ada tulisan berlebih setelah akhir data.");
  return { nilai, baris };
}
