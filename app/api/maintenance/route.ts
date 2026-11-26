import { runMaintenance } from "@/lib/maintenance";
import { json, fail } from "@/lib/http";
import { timingSafeEqual } from "node:crypto";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const expected = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") || "";
  if (
    !expected ||
    given.length !== expected.length + 7 ||
    !timingSafeEqual(Buffer.from(given), Buffer.from("Bearer " + expected))
  )
    return json({ error: "Accès refusé." }, 403);
  try {
    return json(await runMaintenance());
  } catch (e) {
    return fail(e);
  }
}
