import { useId, useState, type ReactNode } from "react";
import { gayaBidang } from "@/lib/tampilan";

// Bentuk isian dan tombol yang dipakai bersama oleh jendela pengurus.
export const ISIAN = "min-h-12 w-full min-w-0 rounded-tombol border border-putus bg-white px-3.5 py-2 text-[1.0625rem]";
export const TOMBOL_UTAMA =
  "flex min-h-12 items-center justify-center gap-2.5 kilau pejal-hitam rounded-tombol bg-utama px-5 font-semibold text-kertas disabled:opacity-70";
export const TOMBOL_BIASA =
  "flex min-h-12 items-center justify-center gap-2.5 pejal-garis rounded-tombol bg-kertas px-4 font-semibold";

export function Kolom({ nama, bantuan, children }: { nama: string; bantuan?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="font-semibold">{nama}</span>
      {children}
      {bantuan && <span className="text-[0.9375rem] leading-snug text-redup">{bantuan}</span>}
    </label>
  );
}

/** Pilihan satu dari beberapa, berupa tombol besar supaya mudah disentuh. Pilihan yang punya `warna` diberi kotak warnanya. */
export function Pilihan<T extends string>({
  nama,
  pilihan,
  nilai,
  onPilih,
  className = "",
}: {
  nama: string;
  pilihan: { id: T; nama: string; warna?: string }[];
  nilai: T | "";
  onPilih: (id: T) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-semibold">{nama}</legend>
      <div className={`grid gap-2.5 ${className}`}>
        {pilihan.map((p) => (
          <label
            key={p.id}
            style={gayaBidang({ warna: p.warna ?? "var(--utama)" })}
            className="pejal-garis relative flex min-h-12 cursor-pointer items-center gap-2.5 rounded-tombol bg-kertas px-3.5 py-2 text-base leading-tight font-semibold [--tebal:3px] has-checked:pejal-aksen-tua has-checked:bg-aksen has-checked:text-kertas has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-utama"
          >
            <input type="radio" required name={id} value={p.id} checked={nilai === p.id} onChange={() => onPilih(p.id)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
            {p.warna && <span aria-hidden="true" className={`size-3 flex-none rounded ${nilai === p.id ? "bg-kertas" : "bg-aksen"}`} />}
            {p.nama}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Isian kode yang disamarkan, dengan tombol untuk melihatnya. */
export function KolomKode({
  nama,
  bantuan,
  ...isian
}: { nama: string; bantuan: ReactNode } & Pick<React.ComponentProps<"input">, "value" | "onChange" | "autoComplete" | "minLength">) {
  const id = useId();
  const [lihat, setLihat] = useState(false);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {nama}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          aria-describedby={`${id}-bantuan`}
          type={lihat ? "text" : "password"}
          required
          maxLength={60}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={ISIAN}
          {...isian}
        />
        <button type="button" aria-label={`${lihat ? "Samarkan" : "Lihat"} ${nama.toLowerCase()}`} onClick={() => setLihat(!lihat)} className={TOMBOL_BIASA}>
          {lihat ? "Samarkan" : "Lihat"}
        </button>
      </div>
      <span id={`${id}-bantuan`} className="text-[0.9375rem] leading-snug text-redup">
        {bantuan}
      </span>
    </div>
  );
}

export function PesanGalat({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={children ? "rounded-tombol border-[1.5px] border-[#A81E22] bg-[#fbeceb] px-3.5 py-2.5 font-semibold text-[#8a171b]" : "hidden"}>
      {children}
    </p>
  );
}

/** Menyalin teks ke papan klip, lalu menulis "Tersalin". */
export function TombolSalin({ teks, children }: { teks: string; children: ReactNode }) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(teks).then(() => setTersalin(true), () => setTersalin(false))}
      className={TOMBOL_BIASA}
    >
      {tersalin ? "Tersalin" : children}
    </button>
  );
}
