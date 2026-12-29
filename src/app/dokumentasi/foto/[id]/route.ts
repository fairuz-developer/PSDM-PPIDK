import { fotoServer } from "@/lib/jadwal";

// Foto dokumentasi yang diunggah pengurus. Isinya tidak pernah berubah, tapi bisa dihapus, jadi hanya disimpan sejam.
export async function GET(_: Request, { params }: RouteContext<"/dokumentasi/foto/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Foto tidak ditemukan.", { status: 404 });
  let foto;
  try {
    foto = await fotoServer(id);
  } catch {
    return new Response("Penyimpanan foto sedang bermasalah.", { status: 503 });
  }
  if (!foto) return new Response("Foto tidak ditemukan.", { status: 404 });
  return new Response(Buffer.from(foto, "base64"), {
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}
