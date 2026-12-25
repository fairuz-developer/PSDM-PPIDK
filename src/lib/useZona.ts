"use client";

import { useSyncExternalStore } from "react";

const diam = () => () => {};

/** Zona waktu pengunjung, misalnya "Asia/Aden". Kosong selama halaman masih memakai hasil server. */
export const useZona = () =>
  useSyncExternalStore(diam, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => null);
