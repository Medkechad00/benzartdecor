import { previewProspectPurge, runMaintenance } from "@/lib/maintenance";
import { json, fail } from "@/lib/http";
import { timingSafeEqual } from "node:crypto";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const expected = process.env.CRON_SECRET;
  const given = Buffer.from(req.headers.get("authorization") || "");
  const token = Buffer.from("Bearer " + expected);
  if (
    !expected ||
    given.length !== token.length ||
    !timingSafeEqual(given, token)
  )
    return json({ error: "Accès refusé." }, 403);
  try {
    const params = new URL(req.url).searchParams;
    if (params.get("preview") === "purge") return json(await previewProspectPurge());
    return json(await runMaintenance(params.get("scheduled") === "netlify" ? 2 : undefined));
  } catch (e) {
    return fail(e);
  }
}
