import "server-only";
import sharp from "sharp";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { admin, service, Problem, origin } from "./db";
import { hash, nonce, quota, RateLimited, seal, unseal } from "./http";
let decoders = 0;
const limit = 8 * 1024 * 1024;
const decoderSlots = 2;
const decoderRetrySeconds = 2;
export async function reserveUpload(
  req: Request,
  input: unknown,
  catalogue: boolean,
  storyId?: string,
) {
  const p = z
    .object({
      type: z.enum(["image/jpeg", "image/png", "image/webp"]),
      size: z.number().int().min(1).max(limit),
    })
    .parse(input);
  const who = catalogue ? (await admin()).user.id : null;
  await quota(req, "uploads");
  const jar = await cookies();
  const owner = jar.get("bd-photo")?.value || nonce();
  jar.set("bd-photo", owner, {
    httpOnly: true,
    sameSite: "strict",
    secure: origin.startsWith("https:"),
    path: "/",
    maxAge: 3600,
  });
  const id = randomUUID();
  const path = id + ".webp";
  const client = service();
  const row = await client
    .from("inspiration_images")
    .insert({ id, owner_hash: hash(owner), private_path: path });
  if (row.error) throw row.error;
  const { data, error } = await client.storage
    .from("temporaires")
    .createSignedUploadUrl(id);
  if (error) throw error;
  return {
    url: data.signedUrl,
    ticket: seal({
      id,
      owner: hash(owner),
      who,
      storyId,
      expires: Date.now() + 900000,
      type: p.type,
    }),
    id,
  };
}
export async function finishUpload(
  req: Request,
  input: unknown,
  catalogue: boolean,
  storyPhoto = false,
) {
  const { ticket } = z.object({ ticket: z.string().max(2048) }).parse(input);
  const t = unseal(ticket);
  const owner = (await cookies()).get("bd-photo")?.value;
  if (
    Boolean(t.storyId) !== storyPhoto ||
    !owner ||
    t.owner !== hash(owner) ||
    t.expires < Date.now() ||
    t.who !== (catalogue ? (await admin()).user.id : null)
  )
    throw new Problem(403, "Autorisation d’envoi expirée.");
  if (decoders >= decoderSlots)
    throw new RateLimited(
      decoderRetrySeconds,
      "Deux photos sont en cours de traitement. Réessayez dans un instant.",
    );
  decoders++;
  try {
    await quota(req, "decodages");
    const client = service(),
      temp = client.storage.from("temporaires"),
      final = client.storage.from(
        storyPhoto ? "temoignages" : catalogue ? "catalogue" : "inspirations",
      );
    const path = (storyPhoto ? t.storyId + "/" : "") + t.id + ".webp";
    const { data, error } = await temp.download(t.id);
    if (error || !data)
      throw new Problem(400, "Photo introuvable. Recommencez l’envoi.");
    try {
      if (data.size > limit) throw new Problem(413, "La photo dépasse 8 Mio.");
      const bytes = Buffer.from(await data.arrayBuffer());
      const img = sharp(bytes, {
        limitInputPixels: 25000000,
        failOn: "warning",
      });
      const meta = await img.metadata();
      if (
        !["jpeg", "png", "webp"].includes(meta.format) ||
        Number(meta.pages || 1) > 1
      )
        throw new Error("format");
      const { data: clean, info } = await img
        .rotate()
        .resize({
          width: 1800,
          height: 1800,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 84 })
        .toBuffer({ resolveWithObject: true });
      const saved = await final.upload(path, clean, {
        contentType: "image/webp",
        // A direct Storage response must recheck publication after withdrawal.
        ...(catalogue && !storyPhoto ? { cacheControl: "0" } : {}),
        upsert: false,
      });
      if (saved.error) throw saved.error;
      if (catalogue) {
        const r = await client
          .from("inspiration_images")
          .delete()
          .eq("id", t.id);
        if (r.error) throw r.error;
      } else {
        const r = await client
          .from("inspiration_images")
          .update({ state: "validee" })
          .eq("id", t.id)
          .eq("state", "temporaire")
          .select("id")
          .single();
        if (r.error) throw r.error;
      }
      return { id: t.id, path, width: info.width, height: info.height };
    } catch (e) {
      if (e instanceof Problem) throw e;
      throw new Problem(
        400,
        "Image illisible. Utilisez un JPEG, PNG ou WebP de 8 Mio et 25 mégapixels maximum.",
      );
    } finally {
      await temp.remove([t.id]);
    }
  } finally {
    decoders--;
  }
}
