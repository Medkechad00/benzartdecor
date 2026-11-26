import { db } from "@/lib/db";
import { mobilePhotoWidths } from "@/lib/product-photo";
import sharp from "sharp";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string }> },
) {
  const { path } = await params;
  if (!/^[\w-]+\.webp$/.test(path)) return new Response(null, { status: 404 });
  const format = new URL(req.url).searchParams.get("mobile");
  const requestedWidth = mobilePhotoWidths.find((w) => String(w) === format);
  if (format !== null && !requestedWidth) return new Response(null, { status: 400 });
  const r = await db().storage.from("catalogue").download(path);
  if (r.error)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  let body: BodyInit = r.data;
  if (requestedWidth) {
    const image = sharp(await r.data.arrayBuffer());
    const { width, height } = await image.metadata();
    const w = Math.min(requestedWidth, width, Math.floor(height * 4 / 3));
    const h = Math.max(1, Math.round(w * 3 / 4));
    body = new Uint8Array(
      await image.resize(w, h).avif({ quality: 40, effort: 2 }).toBuffer(),
    );
  }
  return new Response(body, {
    headers: {
      "Content-Type": requestedWidth ? "image/avif" : "image/webp",
      "Cache-Control": "public,max-age=60,s-maxage=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
