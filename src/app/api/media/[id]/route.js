import { prisma } from "@/lib/db";

/** Serves images uploaded through the admin panel. Uploads are immutable, so they cache forever. */
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return new Response("Not found", { status: 404 });
  const media = await prisma.media.findUnique({ where: { id }, select: { data: true, mimeType: true, size: true } });
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(media.data, {
    headers: {
      "Content-Type": media.mimeType,
      "Content-Length": String(media.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
    },
  });
}
