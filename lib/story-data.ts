import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import type { Story } from "./client-stories";
import { buildSnapshotRows } from "./build-snapshot";
export const publishedStories = unstable_cache(
  async (): Promise<Story[]> => {
    const captured = buildSnapshotRows<Story>("client_stories");
    if (captured) return captured;
    const { data, error } = await db()
      .from("client_stories")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .order("id");
    if (error) throw error;
    return data;
  },
  ["client-stories-v1"],
  { tags: ["temoignages"], revalidate: 60 },
);
