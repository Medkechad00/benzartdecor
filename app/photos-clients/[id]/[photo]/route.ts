import { z } from "zod";
import { db, service } from "@/lib/db";
import { noStore } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string; photo: string }> },
) {
  const { id, photo } = await params;
  const missing = () => new Response(null, { status: 404, headers: noStore });
  if (!z.uuid().safeParse(id).success || !z.uuid().safeParse(photo).success)
    return missing();
  const row = await db(undefined, true)
    .from("client_stories")
    .select("id")
    .eq("id", id)
    .eq("published", true)
    .contains("photos", [photo])
    .maybeSingle();
  if (row.error) throw row.error;
  if (!row.data) return missing();
  const file = await service(true)
    .storage.from("temoignages")
    .download(id + "/" + photo + ".webp");
  if (file.error) return missing();
  return new Response(file.data, {
    headers: {
      ...noStore,
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
