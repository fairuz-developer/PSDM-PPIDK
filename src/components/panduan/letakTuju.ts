/**
 * Titik tengah elemen ber-`data-tuju` di dalam `wadah`, dalam persen supaya tetap pas saat layarnya berubah ukuran.
 * Dihitung dari letak akhirnya, karena jendela di dalamnya bisa masih bergerak.
 */
export function letakTuju(wadah: HTMLElement, tuju: string) {
  const t = wadah.querySelector<HTMLElement>(`[data-tuju="${tuju}"]`);
  if (!t) return null;
  let x = t.offsetWidth / 2;
  let y = t.offsetHeight / 2;
  for (let e: HTMLElement | null = t; e && e !== wadah; e = e.offsetParent as HTMLElement | null) {
    // Garis tepi wadahnya tidak termasuk di offsetLeft dan offsetTop.
    x += e.offsetLeft + (e === t ? 0 : e.clientLeft);
    y += e.offsetTop + (e === t ? 0 : e.clientTop);
  }
  return { left: `${(x / wadah.offsetWidth) * 100}%`, top: `${(y / wadah.offsetHeight) * 100}%` };
}
