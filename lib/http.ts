import "server-only";
import {
  createHash,
  createHmac,
  timingSafeEqual,
  randomBytes,
} from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { z } from "zod";
import { internal, Problem, origin, review } from "./db";
export const noStore = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};
export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: noStore });
export class RateLimited extends Problem {
  constructor(public retryAfter: number, message = "Trop de tentatives. Réessayez dans un instant.") {
    super(429, message);
  }
}
export function fail(e: unknown) {
  if (e instanceof z.ZodError)
    return json({ error: e.issues[0]?.message || "Vérifiez les champs." }, 400);
  if (e instanceof Problem) {
    const response = json({ error: e.message }, e.status);
    if (e instanceof RateLimited) response.headers.set("Retry-After", String(e.retryAfter));
    return response;
  }
  const m =
    typeof e === "object" && e && "message" in e ? String(e.message) : "";
  if (
    /selection_changed|key_conflict|status_conflict|stable_url|duplicate key/.test(
      m,
    )
  )
    return json(
      {
        error:
          "Les données ont changé. Relisez la sélection avant de confirmer.",
      },
      409,
    );
  if (m.includes("invalid_photo"))
    return json(
      { error: "Cette photo a expiré. Sélectionnez-la de nouveau." },
      400,
    );
  console.error("benzart_request_failed", {
    type: e instanceof Error ? e.name : "database",
  });
  return json(
    {
      error:
        "Service momentanément indisponible. Réessayez avec la même demande.",
    },
    503,
  );
}
export function sameOrigin(req: Request) {
  if (req.headers.get("origin") !== new URL(origin).origin)
    throw new Problem(403, "Origine non autorisée.");
}
export async function body(req: Request, limit = 64000) {
  if (Number(req.headers.get("content-length")) > limit)
    throw new Problem(413, "Envoi trop volumineux.");
  const reader = req.body?.getReader();
  if (!reader) throw new Problem(400, "Données manquantes.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new Problem(413, "Envoi trop volumineux.");
    }
    chunks.push(value);
  }
  const txt = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(txt);
  } catch {
    throw new Problem(400, "Données illisibles.");
  }
}
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export function sign(s: string) {
  if (!process.env.SELECTION_SECRET) throw new Error("Missing signing key");
  return createHmac("sha256", process.env.SELECTION_SECRET)
    .update(s)
    .digest("base64url");
}
export function seal(obj: unknown) {
  const s = Buffer.from(JSON.stringify(obj)).toString("base64url");
  return s + "." + sign(s);
}
export function unseal(token: string) {
  const [s, mac] = token.split(".");
  const expected = sign(s);
  if (
    !mac ||
    mac.length !== expected.length ||
    !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))
  )
    throw new Problem(400, "Sélection invalide.");
  return JSON.parse(Buffer.from(s, "base64url").toString());
}
export const nonce = () => randomBytes(32).toString("hex");
const limits = {
  activation: { hits: 12, seconds: 600 },
  auth: { hits: 30, seconds: 600 },
  totp: { hits: 25, seconds: 600 },
  estimation: { hits: 120, seconds: 120 },
  demandes: { hits: 25, seconds: 600 },
  uploads: { hits: 18, seconds: 600 },
  decodages: { hits: 24, seconds: 600 },
};
export async function quota(req: Request, kind: keyof typeof limits) {
  const forwarded = process.env.VERCEL === "1"
    ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : undefined;
  // An untrusted or unavailable address shares a bounded fallback window.
  const network = forwarded && isIP(forwarded)
    ? forwarded
    : review && process.env.VERCEL !== "1" ? "local" : "unknown";
  const { hits, seconds } = limits[kind];
  const { data, error } = await internal("intake").rpc("take_request_quota", {
    p_bucket: sign(kind + ":" + network),
    p_limit: hits,
    p_seconds: seconds,
  });
  if (error) throw error;
  if (data == null) throw Error("Missing quota result");
  if (data > 0) throw new RateLimited(data);
}
