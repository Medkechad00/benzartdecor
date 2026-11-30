import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { newStory } from "@/lib/client-stories";
import { StoryEditor } from "@/components/StoryEditor";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    { client } = await staff();
  if (id !== "nouveau" && !z.uuid().safeParse(id).success) notFound();
  const [models, row] = await Promise.all([
    client.from("models").select("id,name").order("name"),
    id === "nouveau"
      ? Promise.resolve({ data: newStory(randomUUID()), error: null })
      : client.from("client_stories").select("*").eq("id", id).maybeSingle(),
  ]);
  if (row.error) throw row.error;
  if (models.error) throw models.error;
  if (!row.data) notFound();
  return (
    <>
      <a className="textlink" href="/dashboard/temoignages/">
        Tous les témoignages
      </a>
      <h1>
        {id === "nouveau" ? "Nouveau témoignage" : "Modifier le témoignage"}
      </h1>
      <StoryEditor key={row.data.id} initial={row.data} models={models.data} />
    </>
  );
}
