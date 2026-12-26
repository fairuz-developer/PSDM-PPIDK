import { jadwalServer } from "@/lib/jadwal";
import { semuaProker } from "@/lib/konten";
import { berkasIcs } from "@/lib/simpan";

// Satu berkas kalender per jadwal: /jadwal/timtengka-skill-lab.ics untuk proker, /jadwal/<kode acak>.ics untuk jadwal pengurus.
export const revalidate = 60;

export const generateStaticParams = () =>
  semuaProker.filter((p) => p.tanggalMulai).map((p) => ({ berkas: `${p.id}.ics` }));

const DARI_FORM = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function GET(_: Request, { params }: RouteContext<"/jadwal/[berkas]">) {
  const { berkas } = await params;
  const id = berkas.replace(/\.ics$/, "");
  const jadwal = DARI_FORM.test(id) ? await jadwalServer(id) : semuaProker;
  const proker = jadwal.find((p) => p.tanggalMulai && `${p.id}.ics` === berkas);
  if (!proker) return new Response("Jadwal tidak ditemukan.", { status: 404 });
  return new Response(berkasIcs(proker, new Date()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `inline; filename="${berkas}"` },
  });
}
