import { componentReview, db } from "@/lib/db";
import { homeHeroPhotoWidths, mobilePhotoWidths } from "@/lib/product-photo";
import { unstable_cache } from "next/cache";
import { cropPublicPhoto as avifCrop } from "@/lib/image-reencode";

const heroCrop = unstable_cache(
  async (path: string, width: number) => {
    const { data, error } = await db().storage.from("catalogue").download(path);
    return error
      ? null
      : (await avifCrop(data, width, 1 / 2, 43)).toString("base64");
  },
  ["home-review-hero-avif"],
  { revalidate: 60 },
);

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string }> },
) {
  const { path } = await params;
  if (!/^[\w-]+\.webp$/.test(path)) return new Response(null, { status: 404 });
  const query = new URL(req.url).searchParams;
  const format = query.get("mobile");
  const portrait = query.get("hero");
  if (portrait !== null && !componentReview)
    return new Response(null, { status: 404 });
  const portraitWidth = homeHeroPhotoWidths.find((w) => String(w) === portrait);
  const requestedWidth = mobilePhotoWidths.find((w) => String(w) === format);
  if (
    (format !== null && !requestedWidth) ||
    (portrait !== null && (!portraitWidth || format !== null))
  ) {
    return new Response(null, { status: 400 });
  }
  let body: BodyInit | null;
  if (portraitWidth) {
    const encoded = await heroCrop(path, portraitWidth);
    body = encoded ? new Uint8Array(Buffer.from(encoded, "base64")) : null;
  } else {
    const r = await db().storage.from("catalogue").download(path);
    body = r.error
      ? null
      : requestedWidth
        ? new Uint8Array(await avifCrop(r.data, requestedWidth, 4 / 3, 40))
        : r.data;
  }
  if (body === null)
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  return new Response(body, {
    headers: {
      "Content-Type":
        portraitWidth || requestedWidth ? "image/avif" : "image/webp",
      "Cache-Control": query.has("guide") ? "no-store" : "public,max-age=60,s-maxage=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
