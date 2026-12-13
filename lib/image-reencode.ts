import sharp from "sharp";

// Default processor: Netlify and the Node development server keep sharp.
export async function reencodeUpload(bytes: Buffer) {
  const img = sharp(bytes, { limitInputPixels: 25000000, failOn: "warning" });
  const meta = await img.metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format) || Number(meta.pages || 1) > 1) throw Error("format");
  return img.rotate().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
}

export async function cropPublicPhoto(photo: Blob, requestedWidth: number, ratio: number, quality: number) {
  const image = sharp(await photo.arrayBuffer());
  const { width, height } = await image.metadata();
  const w = Math.min(requestedWidth, width, Math.floor(height * ratio));
  const h = Math.max(1, Math.round(w / ratio));
  return image.resize(w, h).avif({ quality, effort: 2 }).toBuffer();
}
