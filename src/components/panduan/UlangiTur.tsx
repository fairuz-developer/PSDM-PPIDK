"use client";

import { mulaiTur } from "@/lib/tur";
import { TOMBOL_UTAMA } from "../Formulir";
import { Ikon } from "../Ikon";

export const UlangiTur = () => (
  <button type="button" onClick={mulaiTur} className={TOMBOL_UTAMA}>
    <Ikon nama="putar" ukuran={18} />
    Ulangi tur
  </button>
);
