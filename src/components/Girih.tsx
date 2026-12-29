/** Garis bintang segi delapan berjari-jari `r`. Titik-titiknya dihubungkan dengan melompati `langkah` titik. */
function bintang(r: number, langkah: number, putar = 0) {
  const titik = (i: number) => {
    const sudut = ((i * langkah * 45 + putar) * Math.PI) / 180;
    return `${(r * Math.cos(sudut)).toFixed(2)} ${(r * Math.sin(sudut)).toFixed(2)}`;
  };
  return `M${Array.from({ length: 8 }, (_, i) => titik(i)).join("L")}Z`;
}

/** Dua persegi yang bertumpuk, digambar terpisah karena garisnya tidak bersambung. */
const persegi = (r: number) => [0, 45].map((putar) => bintang(r, 2, putar));

const LUAR = [bintang(98, 3), ...persegi(98)];
const DALAM = [bintang(69, 3, 22.5), ...persegi(46), bintang(46, 3)];

/**
 * Hiasan garis emas dari bintang segi delapan, seperti ukiran geometris Timur Tengah. Garisnya tergambar sendiri saat
 * halaman dibuka, lalu lapis luar dan dalamnya berputar berlawanan arah sebentar. Dengan `terus`, putarannya sangat
 * pelan dan tidak berhenti, jadi hanya untuk Beranda yang punya tombol jeda. Ukuran dan warnanya diatur lewat `className`.
 */
export function Girih({ terus = false, className }: { terus?: boolean; className: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none block ${className}`}>
      {[LUAR, DALAM].map((garis, lapis) => (
        <svg
          key={lapis}
          viewBox="-100 -100 200 200"
          fill="none"
          stroke="currentColor"
          strokeWidth=".7"
          className={`absolute inset-0 size-full ${terus ? "putar-terus" : "putar-sebentar"} ${lapis ? "[--arah:-1]" : ""}`}
        >
          {garis.map((d) => (
            <path key={d} d={d} pathLength={1} className="gambar [--lama:2.6s]" />
          ))}
          <circle r={lapis ? 30 : 98} pathLength={1} className="gambar [--lama:2.6s]" />
        </svg>
      ))}
    </span>
  );
}
