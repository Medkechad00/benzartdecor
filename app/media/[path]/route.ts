import { db } from "@/lib/db";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ path: string }> },
) {
  const { path } = await params;
  if (!/^[\w-]+\.webp$/.test(path)) return new Response(null, { status: 404 });
  const r = await db().storage.from("catalogue").download(path);
  if (r.error)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return new Response(r.data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public,max-age=60,s-maxage=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
