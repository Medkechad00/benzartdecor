import "server-only";
import { unstable_cache } from "next/cache";
import { service } from "./db";
import { conditionsSchema, faqSchema } from "./order-content";

async function read(slot: "faq" | "conditions") {
  const { data, error } = await service().from("order_content").select("payload").eq("slot", slot).single();
  if (error) throw error;
  return data.payload;
}

export const orderConditions = unstable_cache(async () => conditionsSchema.parse(await read("conditions")),
  ["order-conditions-v1"], { tags: ["order-conditions"], revalidate: 60 });
export const orderFaq = unstable_cache(async () => faqSchema.parse(await read("faq")),
  ["order-faq-v1"], { tags: ["order-faq"], revalidate: 60 });
