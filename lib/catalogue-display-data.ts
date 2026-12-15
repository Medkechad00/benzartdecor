import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { displaySlots } from "./catalogue-display";

export const catalogueDisplay = unstable_cache(async () => {
  const { data, error } = await db().from("published_catalogue_display").select("*");
  if (error) throw error;
  return Object.fromEntries(displaySlots.map((slot) => [slot, data.find((row) => row.slot === slot)]));
}, ["bz-catalogue-display"], { tags: ["catalogue-display", "catalogue"], revalidate: 60 });
