import { componentReview, service } from "@/lib/db";
import { homeHeroPhotoWidths, mobilePhotoWidths } from "@/lib/product-photo";
import { unstable_cache } from "next/cache";
import { cropPublicPhoto as avifCrop } from "@/lib/image-reencode";
import { catalogueMediaVisible } from "@/lib/public-media";
import { noStore } from "@/lib/http";

export const dynamic = "force-dynamic";

const heroCrop = unstable_cache(
  async (path: string, width: number) => {
    const { data, error } = await service(true).storage.from("catalogue").download(path);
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
  const missing = () => new Response(null, { status: 404, headers: noStore });
  if (!/^[\w-]+\.webp$/.test(path)) return missing();
  const query = new URL(req.url).searchParams;
  const format = query.get("mobile");
  const portrait = query.get("hero");
  if (portrait !== null && !componentReview)
    return missing();
  const portraitWidth = homeHeroPhotoWidths.find((w) => String(w) === portrait);
  const requestedWidth = mobilePhotoWidths.find((w) => String(w) === format);
  if (
    (format !== null && !requestedWidth) ||
    (portrait !== null && (!portraitWidth || format !== null))
  ) {
    return new Response(null, { status: 400, headers: noStore });
  }
  if (!await catalogueMediaVisible(path)) return missing();
  let body: BodyInit | null;
  if (portraitWidth) {
    const encoded = await heroCrop(path, portraitWidth);
    body = encoded ? new Uint8Array(Buffer.from(encoded, "base64")) : null;
  } else {
    const r = await service(true).storage.from("catalogue").download(path);
    body = r.error
      ? null
      : requestedWidth
        ? new Uint8Array(await avifCrop(r.data, requestedWidth, 4 / 3, 40))
        : r.data;
  }
  if (body === null) return missing();
  return new Response(body, {
    headers: {
      ...noStore,
      "Content-Type":
        portraitWidth || requestedWidth ? "image/avif" : "image/webp",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
