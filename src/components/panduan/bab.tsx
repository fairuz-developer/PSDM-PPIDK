import panduan from "@content/panduan.json";
import type { ReactNode } from "react";
import { Ikon } from "../Ikon";
import { Atas, Berhasil, Isi, Jendela, Judul, Kartu, Kotak, Pilih, Potret, Tekan, Wajah } from "./Layar";

type Bentuk = {
  id: string;
  ikon: string;
  /** Halaman aslinya, untuk langsung dicoba. */
  href: string;
  /** Tempat jari mengetuk di setiap langkah, sesuai `data-tuju` di layarnya. */
  tuju: string[];
  /** `n` langkah yang sedang diputar, `sudah` benar setelah jarinya mengetuk. */
  layar: (n: number, sudah: boolean) => ReactNode;
};

const EVENT = "#A81E22";
const Kosong = ({ children }: { children: ReactNode }) => <p className="rounded-lg border border-dashed border-putus px-2.5 py-3 text-center text-[11px] text-redup">{children}</p>;
const Dua = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-1.5">{children}</div>;

const ISI: Bentuk[] = [
  {
    id: "masuk",
    ikon: "kunci",
    href: "/pengurus",
    tuju: ["masuk", "peran", "bidang", "nama", "kirim"],
    layar: (n, s) =>
      n === 0 ? (
        <>
          <Atas judul="Direktorat PSDM" buka />
          <Isi>
            <div className="ml-auto flex w-36 flex-col gap-0.5 rounded-lg border border-emas bg-utama p-1.5 text-[12px] font-semibold text-kertas">
              {["Beranda", "Kalender", "Bidang", "Struktur", "Dokumentasi"].map((m) => (
                <span key={m} className="px-2 py-1.5">
                  {m}
                </span>
              ))}
              <span data-tuju="masuk" className={`flex items-center gap-1.5 rounded-md border-t border-emas/60 px-2 py-2 ${s ? "bg-kertas/25" : ""}`}>
                <Ikon nama="orang" ukuran={13} />
                Masuk
              </span>
            </div>
          </Isi>
        </>
      ) : n === 4 && s ? (
        <>
          <Atas judul="Direktorat PSDM" />
          <Isi>
            <Judul>Selamat datang, Zaid</Judul>
            <Berhasil>Kamu sudah masuk</Berhasil>
            <Dua>
              {[
                ["Anggota aktif", "21"],
                ["Tugas dikerjakan", "3"],
                ["Proker berjalan", "2"],
                ["Kabar baru", "4"],
              ].map(([a, b]) => (
                <span key={a} className="flex flex-col rounded-lg border border-garis bg-kertas p-2 text-[11px] font-semibold">
                  {a}
                  <span className="judul text-[20px] leading-tight">{b}</span>
                </span>
              ))}
            </Dua>
          </Isi>
        </>
      ) : (
        <>
          <Atas judul="Ruang Pengurus" />
          <Isi>
            <Judul>Masuk dulu</Judul>
            <Dua>
              <Pilih>Direktur</Pilih>
              <Pilih>Kepala Bidang</Pilih>
              <Pilih>Sekretaris Bidang</Pilih>
              <Pilih tuju="peran" nyala={n > 1 || s}>
                Anggota
              </Pilih>
            </Dua>
            {(n > 1 || s) && (
              <div className="gerak-[pudar] flex flex-col gap-1.5 [--lama:0.4s]">
                <Pilih>Kaderisasi</Pilih>
                <Pilih>Pengembangan Kompetensi dan Karir</Pilih>
                <Pilih tuju="bidang" nyala={n > 2 || (n === 2 && s)}>
                  Event dan Komunitas
                </Pilih>
                <Kotak tuju="nama" nama="Nama" isi={n > 3 || (n === 3 && s) ? "Zaid" : undefined} ketik={n === 3} aktif={n === 3 && s} />
                <Tekan tuju="kirim">Masuk</Tekan>
              </div>
            )}
          </Isi>
        </>
      ),
  },
  {
    id: "struktur",
    ikon: "orang",
    href: "/struktur",
    tuju: ["ubah", "foto", "ppi", "simpan"],
    layar: (n, s) => {
      const beres = n === 3 && s;
      return (
        <>
          <Atas judul="Direktorat PSDM" />
          <Isi>
            <Judul>Event dan Komunitas</Judul>
            <Kartu judul="Umar Contoh" ket="Kepala Bidang, KKMI Libya">
              <Wajah />
            </Kartu>
            <Kartu
              judul="Zaid Contoh"
              ket="Anggota, KKMI Libya"
              kanan={
                <span data-tuju="ubah" className={`flex items-center gap-1 rounded-md px-1.5 py-1.5 font-semibold text-[#8a171b] underline underline-offset-2 ${n === 0 && s ? "bg-lembut" : ""}`}>
                  <Ikon nama="pensil" ukuran={12} />
                  Ubah
                </span>
              }
            >
              <Wajah foto={beres} />
            </Kartu>
            {beres && <Berhasil>Datamu sudah diperbarui</Berhasil>}
            <Kartu judul="Hafsa Contoh" ket="Anggota, HPMI Yordania">
              <Wajah />
            </Kartu>
            <Tekan biasa>+ Tambah anggota</Tekan>
          </Isi>
          {(n > 0 || s) && !beres && (
            <Jendela judul="Ubah data" warna={EVENT}>
              <div className="flex items-center gap-2.5">
                <Wajah foto={n > 1 || (n === 1 && s)} />
                <Tekan tuju="foto" biasa nyala={n === 1 && s}>
                  Pilih foto
                </Tekan>
              </div>
              <Kotak nama="Nama" isi="Zaid Contoh" />
              <Kotak tuju="ppi" nama="Asal PPI" isi={n === 2 && !s ? "" : "KKMI Libya"} ketik={n === 2} aktif={n === 2 && s} />
              <Tekan tuju="simpan">Simpan</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "jadwal",
    ikon: "kalender",
    href: "/kalender",
    tuju: ["tambah", "nama", "tanggal", "simpan"],
    layar: (n, s) => {
      const beres = n === 3 && s;
      return (
        <>
          <Atas judul="Kalender PSDM" />
          <Isi>
            <Tekan tuju="tambah" nyala={n === 0 && s}>
              + Tambah jadwal
            </Tekan>
            <div className="grid grid-cols-7 gap-0.5 rounded-lg border border-garis bg-kertas p-1.5 text-center text-[11px]">
              {["S", "S", "R", "K", "J", "S", "M"].map((h, i) => (
                <span key={i} className="font-bold text-redup">
                  {h}
                </span>
              ))}
              {Array.from({ length: 28 }, (_, i) => (
                <span key={i} className={`flex h-6 flex-col items-center rounded ${beres && i === 16 ? "gerak-[timbul] bg-[#A81E22] font-bold text-kertas" : i === 4 ? "bg-[#8F6810] text-kertas" : ""}`}>
                  {i + 1}
                </span>
              ))}
            </div>
            {beres && (
              <>
                <Kartu baru judul="Ngopi Santai" ket="Rabu, 20.00 waktu Kairo" />
                <Berhasil>Jadwal tersimpan</Berhasil>
              </>
            )}
          </Isi>
          {(n > 0 || s) && !beres && (
            <Jendela judul="Tambah jadwal" warna={EVENT}>
              <Kotak tuju="nama" nama="Nama acara" isi={n > 1 || (n === 1 && s) ? "Ngopi Santai" : undefined} ketik={n === 1} aktif={n === 1 && s} />
              <Dua>
                <Kotak tuju="tanggal" nama="Tanggal" isi={n > 2 || (n === 2 && s) ? "17 Februari" : undefined} ketik={n === 2} aktif={n === 2 && s} />
                <Kotak nama="Jenis acara" isi={n > 2 || (n === 2 && s) ? "Silaturahmi" : undefined} />
              </Dua>
              <Tekan tuju="simpan">Simpan</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "proker",
    ikon: "panji",
    href: "/pengurus/proker",
    tuju: ["proker", "ubah", "simpan", "tanda", "kembali"],
    layar: (n, s) => {
      const berubah = n > 2 || (n === 2 && s);
      const Persen = ({ isi }: { isi: number }) => (
        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#ecd1c1]">
          <span style={{ width: `${isi}%` }} className="block h-full rounded-full bg-[#A81E22] transition-[width] duration-700" />
        </span>
      );
      return (
        <>
          <Atas judul="Program kerja" />
          <Isi>
            <Tekan biasa>+ Tambah proker</Tekan>
            <Kartu
              tuju="proker"
              judul="Malam Komunitas"
              ket={
                <>
                  Sudah berjalan {berubah ? 60 : 20}%
                  <Persen isi={berubah ? 60 : 20} />
                  {berubah && (
                    <span data-tuju="tanda" className={`gerak-[timbul] mt-1.5 block rounded px-1 py-0.5 ${n === 3 ? "bg-[#f3e3bd]" : ""}`}>
                      Diubah oleh <b className="text-tinta">Zaid</b>, baru saja
                    </span>
                  )}
                </>
              }
            />
            <Kartu judul="Ngopi Santai" ket="Belum berjalan" />
            {n >= 3 && (
              <>
                <p className="judul mt-1 text-[13px]">Proker yang dihapus</p>
                <Kartu
                  coret={!(n === 4 && s)}
                  judul="Lomba Futsal"
                  ket={n === 4 && s ? "Dikembalikan oleh Zaid" : "Dihapus oleh Kepala Bidang"}
                  kanan={
                    !(n === 4 && s) && (
                      <span data-tuju="kembali" className="rounded-md border border-putus bg-white px-1.5 py-1.5 font-semibold">
                        Kembalikan
                      </span>
                    )
                  }
                />
              </>
            )}
          </Isi>
          {((n === 0 && s) || (n === 1 && !s)) && (
            <Jendela judul="Malam Komunitas">
              <p className="text-[12px]">Berkenalan dengan komunitas pelajar dari setiap negara.</p>
              <Tekan tuju="ubah" ikon="pensil">
                Ubah proker
              </Tekan>
              <span className="text-center text-[12px] font-semibold text-[#8a171b] underline">Hapus</span>
            </Jendela>
          )}
          {((n === 1 && s) || (n === 2 && !s)) && (
            <Jendela judul="Ubah proker">
              <Kotak nama="Nama proker" isi="Malam Komunitas" />
              <Kotak nama="Status" isi="Berjalan" />
              <span className="text-[11px] font-semibold">
                Sudah berjalan {n === 2 ? 60 : 20}%
                <Persen isi={n === 2 ? 60 : 20} />
              </span>
              <Tekan tuju="simpan">Simpan</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "dokumentasi",
    ikon: "kamera",
    href: "/dokumentasi",
    tuju: ["unggah", "foto", "nama", "kirim"],
    layar: (n, s) => {
      const beres = n === 3 && s;
      const ada = n > 1 || (n === 1 && s);
      return (
        <>
          <Atas judul="Dokumentasi" />
          <Isi>
            <Tekan tuju="unggah" ikon="unggah" nyala={n === 0 && s}>
              Unggah dokumentasi
            </Tekan>
            {beres ? (
              <div className="gerak-[timbul] flex flex-col gap-1.5 rounded-lg border border-garis bg-kertas p-2.5 [--lama:0.6s]">
                <span className="text-[11px] font-semibold text-[#8a171b] underline">Event dan Komunitas</span>
                <Judul>Ngopi Santai</Judul>
                <Dua>
                  {[0, 1, 2, 3].map((i) => (
                    <Potret key={i} n={i} className="h-16" />
                  ))}
                </Dua>
                <span className="text-[11px] text-redup">Diunggah oleh Zaid, baru saja</span>
              </div>
            ) : (
              <Kosong>Belum ada dokumentasi</Kosong>
            )}
          </Isi>
          {(n > 0 || s) && !beres && (
            <Jendela judul="Unggah dokumentasi">
              <span data-tuju="foto" className="flex flex-col items-center gap-1 rounded-lg border-2 border-dashed border-putus bg-lembut py-2.5 text-[12px] font-bold">
                <Ikon nama="kamera" ukuran={20} />
                {ada ? "Tambah foto" : "Pilih foto"}
              </span>
              {ada && (
                <div className="grid grid-cols-4 gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <Potret key={i} n={i} className="gerak-[timbul] h-9" />
                  ))}
                </div>
              )}
              <Kotak tuju="nama" nama="Nama kegiatan" isi={n > 2 || (n === 2 && s) ? "Ngopi Santai" : undefined} ketik={n === 2} aktif={n === 2 && s} />
              <p className="rounded-lg bg-[#ecd1c1] px-2 py-1.5 text-[11px]">
                Dari bidang <b>Event dan Komunitas</b>
              </p>
              <Tekan tuju="kirim">Unggah</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "arsip",
    ikon: "berkas",
    href: "/pengurus/dokumen",
    tuju: ["unggah", "pilih", "simpan"],
    layar: (n, s) => {
      const beres = n === 2 && s;
      const ada = n > 1 || (n === 1 && s);
      return (
        <>
          <Atas judul="Arsip dokumen" />
          <Isi>
            <Tekan tuju="unggah" ikon="unggah" nyala={n === 0 && s}>
              Unggah berkas
            </Tekan>
            {beres && (
              <>
                <Kartu baru judul="LPJ Rapat Perdana" ket="Laporan kegiatan, 1 berkas">
                  <Ikon nama="laporan" ukuran={20} />
                </Kartu>
                <Berhasil>Tersimpan di arsip</Berhasil>
              </>
            )}
            <Kartu warna="#382B1F" judul="Proposal kegiatan" ket="Proposal, 1 berkas">
              <Ikon nama="laporan" ukuran={20} />
            </Kartu>
          </Isi>
          {(n > 0 || s) && !beres && (
            <Jendela judul="Unggah berkas">
              <span data-tuju="pilih" className="flex flex-col items-center gap-1 rounded-lg border-2 border-dashed border-putus bg-lembut py-3 text-[12px] font-bold">
                <Ikon nama="berkas" ukuran={22} />
                {ada ? "Tambah berkas" : "Pilih PDF atau berkas lain"}
              </span>
              {ada && (
                <div className="gerak-[timbul] flex flex-col gap-1.5 rounded-lg border border-garis bg-lembut p-2">
                  <span className="text-[11px] text-redup">LPJ_Rapat-Perdana.pdf</span>
                  <Kotak nama="Judul" isi="LPJ Rapat Perdana" />
                  <Kotak nama="Jenis" isi="Laporan kegiatan" />
                </div>
              )}
              <Tekan tuju="simpan">Simpan ke arsip</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "tugas",
    ikon: "tugas",
    href: "/pengurus/tugas",
    tuju: ["tugas", "catatan", "kirim"],
    layar: (n, s) => {
      const beres = n === 2 && s;
      return (
        <>
          <Atas judul="Tugas" />
          <Isi>
            <Judul>Tugas untukmu</Judul>
            <Kartu tuju="tugas" judul="Hubungi narasumber" ket={beres ? "Progres 50%, ada komentar baru" : "Tenggat 3 hari lagi"} />
            <Kartu judul="Buat poster acara" ket="Tenggat minggu depan" />
            {beres && <Berhasil>Komentar terkirim</Berhasil>}
          </Isi>
          {(n > 0 || s) && !beres && (
            <Jendela judul="Hubungi narasumber">
              <p className="text-[12px]">Pastikan narasumber bersedia mengisi Malam Komunitas.</p>
              <Kotak tuju="catatan" nama="Komentar" isi={n > 1 || (n === 1 && s) ? "Beliau sudah setuju" : undefined} ketik={n === 1} aktif={n === 1 && s} />
              <Tekan tuju="kirim">Kirim</Tekan>
            </Jendela>
          )}
        </>
      );
    },
  },
  {
    id: "aplikasi",
    ikon: "ponsel",
    href: "/unduh",
    tuju: ["unduh", "buka", "pasang", "ikon"],
    layar: (n, s) => {
      const Lambang = ({ besar }: { besar?: boolean }) => (
        <span className={`grid flex-none place-items-center rounded-xl border-2 border-emas bg-utama text-emas ${besar ? "size-14" : "size-9"}`}>
          <Ikon nama="orang" ukuran={besar ? 28 : 18} />
        </span>
      );
      if (n === 3)
        return s ? (
          <div className="gerak-[timbul] flex flex-1 flex-col items-center justify-center gap-3 bg-[#ddd6c5] [--lama:0.6s]">
            <Lambang besar />
            <Judul>PSDM Timtengka</Judul>
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-3 content-center justify-items-center gap-y-6 bg-linear-to-b from-[#24545A] to-[#382B1F] p-4 text-[11px] text-kertas">
            {["Telepon", "Pesan", "Kamera", "Galeri", "", "Jam"].map((a) =>
              a ? (
                <span key={a} className="flex flex-col items-center gap-1">
                  <span className="size-14 rounded-xl bg-kertas/25" />
                  {a}
                </span>
              ) : (
                <span key="psdm" data-tuju="ikon" className="gerak-[timbul] flex flex-col items-center gap-1 text-center font-semibold">
                  <Lambang besar />
                  PSDM
                </span>
              ),
            )}
          </div>
        );
      return (
        <>
          <Atas judul="Unduh aplikasi" />
          <Isi>
            <div className="flex items-center gap-2.5 rounded-lg border border-garis bg-kertas p-2.5">
              <Lambang />
              <span className="text-[11px]">
                <b className="block text-[13px]">PSDM Timtengka</b>
                Untuk Android
              </span>
            </div>
            <Tekan tuju="unduh" ikon="unduh" nyala={n === 0 && s}>
              Unduh APK
            </Tekan>
            {((n === 0 && s) || n >= 1) && (
              <Kartu
                baru
                warna="#0d694a"
                judul="psdm-timtengka.apk"
                ket="Selesai diunduh"
                kanan={
                  <span data-tuju="buka" className="rounded-md border border-putus bg-white px-2 py-1.5 font-semibold">
                    Buka
                  </span>
                }
              />
            )}
            {n === 2 && s && <Berhasil>Aplikasi terpasang</Berhasil>}
          </Isi>
          {((n === 1 && s) || (n === 2 && !s)) && (
            <Jendela judul="Pasang aplikasi?" warna="#382B1F">
              <div className="flex items-center gap-2.5 text-[12px]">
                <Lambang />
                Pasang PSDM Timtengka di HP ini?
              </div>
              <Dua>
                <Tekan biasa>Batal</Tekan>
                <Tekan tuju="pasang">Pasang</Tekan>
              </Dua>
            </Jendela>
          )}
        </>
      );
    },
  },
];

/** Tutorial langkah demi langkah. Tulisannya di content/panduan.json, gambarnya di sini. */
export const SEMUA_BAB = ISI.map(({ tuju, ...b }) => {
  const teks = panduan.langkahDemiLangkah.find((x) => x.id === b.id)!;
  return { ...b, ...teks, langkah: tuju.map((t, i) => ({ tuju: t, kata: teks.langkah[i] })) };
});
