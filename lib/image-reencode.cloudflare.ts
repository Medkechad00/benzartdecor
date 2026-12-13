import { getCloudflareContext } from "@opennextjs/cloudflare";
import { reencodeWithImages, cropWithImages } from "../cloudflare/images.mjs";
import { Problem } from "./db";

function imagesBinding() {
  const { env } = getCloudflareContext();
  // A missing binding is a service failure, never permission to store the original.
  if (!env.IMAGES) throw new Problem(503, "Traitement photo indisponible. Réessayez plus tard.");
  return env.IMAGES;
}
export async function reencodeUpload(bytes: Buffer) {
  return reencodeWithImages(bytes, imagesBinding());
}
export async function cropPublicPhoto(photo: Blob, requestedWidth: number, ratio: number, quality: number) {
  return cropWithImages(photo, requestedWidth, ratio, quality, imagesBinding());
}
