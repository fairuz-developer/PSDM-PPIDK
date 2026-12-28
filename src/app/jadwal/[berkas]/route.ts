import { ambilJadwal, gabungJadwal } from "@/lib/jadwal";
import { semuaProker } from "@/lib/konten";
import { berkasIcs } from "@/lib/simpan";

// Satu berkas kalender per jadwal: /jadwal/timtengka-skill-lab.ics untuk proker, /jadwal/<kode acak>.ics untuk jadwal yang ditambahkan di kalender.
// Selalu dibuat saat diminta, supaya tidak ada yang menyimpan tanggal lama setelah jadwalnya diubah.
export async function GET(_: Request, { params }: RouteContext<"/jadwal/[berkas]">) {
  const { berkas } = await params;
  let baris;
  try {
    baris = await ambilJadwal({ cache: "no-store" });
  } catch {
    return new Response("Penyimpanan jadwal sedang bermasalah. Coba lagi beberapa menit lagi.", { status: 503 });
  }
  const proker = gabungJadwal(semuaProker, baris).find((p) => p.tanggalMulai && `${p.id}.ics` === berkas);
  if (!proker) return new Response("Jadwal tidak ditemukan.", { status: 404 });
  return new Response(berkasIcs(proker, new Date()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="${berkas}"` },
  });
}
