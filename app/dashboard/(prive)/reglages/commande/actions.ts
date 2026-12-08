"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { conditionsSchema, faqSchema } from "@/lib/order-content";
import type { Json } from "@/lib/database.types";

const update = z.object({ version: z.number().int().positive() }).and(z.discriminatedUnion("slot", [
  z.object({ slot: z.literal("faq"), payload: faqSchema }),
  z.object({ slot: z.literal("conditions"), payload: conditionsSchema }),
]));

export async function saveOrderContent(value: unknown) {
  const { client } = await staff();
  const parsed = update.safeParse(value);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs." } as const;
  const { slot, version, payload } = parsed.data;
  const { data, error } = await client.from("order_content").update({ payload: payload as NonNullable<Json>, version: version + 1 })
    .eq("slot", slot).eq("version", version).select("version").maybeSingle();
  if (error) return { error: "L’enregistrement a échoué. Réessayez." } as const;
  if (!data) return { error: "Un autre compte a enregistré ce réglage. Rechargez la page." } as const;
  updateTag(slot === "faq" ? "order-faq" : "order-conditions");
  revalidatePath("/dashboard/reglages/commande/");
  return { version: data.version } as const;
}
