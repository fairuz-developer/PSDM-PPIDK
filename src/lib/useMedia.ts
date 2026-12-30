import { useCallback, useSyncExternalStore } from "react";

/** Benar selama layarnya cocok dengan syarat CSS itu. Di server selalu salah. */
export function useMedia(syarat: string) {
  return useSyncExternalStore(
    useCallback(
      (berubah) => {
        const m = matchMedia(syarat);
        m.addEventListener("change", berubah);
        return () => m.removeEventListener("change", berubah);
      },
      [syarat],
    ),
    () => matchMedia(syarat).matches,
    () => false,
  );
}

/** Benar kalau pengunjung meminta gerak dikurangi di perangkatnya. */
export const useTenang = () => useMedia("(prefers-reduced-motion: reduce)");
