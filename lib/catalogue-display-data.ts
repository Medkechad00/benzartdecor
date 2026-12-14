import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { displaySlots } from "./catalogue-display";
import { buildSnapshotRows } from "./build-snapshot";
import type { Database } from "./database";

export const catalogueDisplay = unstable_cache(async () => {
  const captured = buildSnapshotRows<Database["public"]["Views"]["published_catalogue_display"]["Row"]>("published_catalogue_display");
  const { data, error } = captured ? { data: captured, error: null } : await db().from("published_catalogue_display").select("*");
  if (error) throw error;
  return Object.fromEntries(displaySlots.map((slot) => [slot, data.find((row) => row.slot === slot)]));
}, ["bz-catalogue-display"], { tags: ["catalogue-display", "catalogue"], revalidate: 60 });
