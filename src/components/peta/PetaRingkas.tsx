"use client";

import type { Negara } from "@/lib/negara";
import { KotakPeta } from "./KotakPeta";

/** Peta kecil di Beranda. Penandanya membuka negara itu di halaman /peta. */
export const PetaRingkas = ({ negara }: { negara: Negara[] }) => <KotakPeta negara={negara} tujuan={(n) => `/peta#${n.slug}`} className="w-full" />;
