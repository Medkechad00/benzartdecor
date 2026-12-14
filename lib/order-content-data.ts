import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { conditionsSchema, faqSchema } from "./order-content";
import { buildSnapshotRows } from "./build-snapshot";

async function read(slot: "faq" | "conditions") {
  const captured = buildSnapshotRows<{ slot: string; payload: unknown }>("published_order_content");
  if (captured) { const row = captured.find(r => r.slot === slot); if (!row) throw Error("Missing snapshot order content"); return row.payload; }
  const { data, error } = await db().from("published_order_content").select("payload").eq("slot", slot).single();
  if (error) throw error;
  return data.payload;
}

export const orderConditions = unstable_cache(async () => conditionsSchema.parse(await read("conditions")),
  ["order-conditions-v2"], { tags: ["order-conditions"], revalidate: 60 });
export const orderFaq = unstable_cache(async () => faqSchema.parse(await read("faq")),
  ["order-faq-v2"], { tags: ["order-faq"], revalidate: 60 });
