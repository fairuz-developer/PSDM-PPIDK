import { semuaProker } from "@/lib/konten";
import { berkasIcs } from "@/lib/simpan";

// Satu berkas kalender per proker, misalnya /jadwal/timtengka-skill-lab.ics.
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  semuaProker.filter((p) => p.tanggalMulai).map((p) => ({ berkas: `${p.id}.ics` }));

export async function GET(_: Request, { params }: RouteContext<"/jadwal/[berkas]">) {
  const { berkas } = await params;
  const proker = semuaProker.find((p) => p.tanggalMulai && `${p.id}.ics` === berkas);
  if (!proker) return new Response("Jadwal tidak ditemukan.", { status: 404 });
  return new Response(berkasIcs(proker, new Date()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="${berkas}"` },
  });
}
