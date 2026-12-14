import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Problem } from "./db";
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
