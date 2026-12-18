import "server-only";
import {
  createHash,
  createHmac,
  timingSafeEqual,
  randomBytes,
} from "node:crypto";
import { trustedRequestAddress } from "./request-network.mjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { internal, Problem, review } from "./db";
export { noStore, json, fail, RateLimited } from "./http-response";
import { RateLimited } from "./http-response";
export function sameOrigin(req: Request) {
  // Next's native server can normalize req.url to localhost. Host retains the
  // browser's actual destination; never accept a client-supplied forwarded host.
  const url = new URL(req.url);
  const destination = req.headers.get("host");
  const expected = destination ? url.protocol + "//" + destination : url.origin;
  if (req.headers.get("origin") !== expected)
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
  recovery: { hits: 6, seconds: 600 },
  activation: { hits: 12, seconds: 600 },
  auth: { hits: 30, seconds: 600 },
  totp: { hits: 25, seconds: 600 },
  estimation: { hits: 120, seconds: 120 },
  demandes: { hits: 25, seconds: 600 },
  uploads: { hits: 18, seconds: 600 },
  decodages: { hits: 24, seconds: 600 },
};
export async function quota(req: Request, kind: keyof typeof limits) {
  const forwarded = trustedRequestAddress(req);
  // An untrusted or unavailable address shares a bounded fallback window.
  const network = forwarded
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
