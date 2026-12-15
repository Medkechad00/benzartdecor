import "server-only";
import { db, review } from "./db";
import { publicModel } from "./publication";
import type { Model } from "./domain";

// Storage CDN can retain an earlier authorized download after a model is withdrawn.
// Read current publication data before touching either file bytes or a crop cache.
export async function catalogueMediaVisible(path: string) {
  const client = db(undefined, true);
  const models = await client.from("models").select("*")
    // contains(array) serializes a PostgreSQL array; this column is a JSONB array.
    .eq("status", "publie").contains("config->images", JSON.stringify([{ path }]));
  if (models.error) throw models.error;
  if (models.data.some(model => publicModel(model as Model, review))) return true;
  const guide = await client.from("published_guides").select("id")
    .or(`content->photo->>path.eq.${path},content->cardPhoto->>path.eq.${path}`)
    .limit(1).maybeSingle();
  if (guide.error) throw guide.error;
  return guide.data !== null;
}
