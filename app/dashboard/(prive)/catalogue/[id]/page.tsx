import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { ModelEditor } from "@/components/ModelEditor";
import type { Model } from "@/lib/domain";
import { BackLink, DeskStatus, DeskTitle } from "@/components/dashboard/Workshop";
import { ArrowUpRight } from "lucide-react";
import { review } from "@/lib/db";
import { previewFixturesEnabled } from "@/lib/publication";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { client } = await staff(),
    { id } = await params,
    r = await client.from("models").select("*").order("name");
  if (r.error) throw r.error;
  const all = r.data as Model[];
  const initial: Model | undefined =
    id === "nouveau"
      ? {
          id: randomUUID(),
          version: 0,
          slug: "",
          name: "",
          category: "tables-basses",
          status: "brouillon",
          config: {
            wood: "Noyer massif",
            description: "",
            shape: "ronde",
            finish: "Noyer seul",
            finishes: ["Noyer seul"],
            reference: { diametre: 75, hauteur: 40 },
            images: [],
            prices: [],
            duo: null,
            related: [],
          },
        }
      : all.find((m) => m.id === id);
  if (!initial) notFound();
  return (
    <>
      <BackLink href="/dashboard/catalogue/">Retour au catalogue</BackLink>
      <DeskTitle title={id === "nouveau" ? "Nouveau modèle" : initial.name} action={<div className="deskActions">
        <DeskStatus status={initial.status} model />
        {id !== "nouveau" && <a className="btn light" href={`/dashboard/catalogue/${id}/apercu/`}>Ouvrir l’aperçu privé <ArrowUpRight size={17} aria-hidden="true" /></a>}
      </div>} />
      <ModelEditor
        initial={initial}
        demoAllowed={review || (previewFixturesEnabled(process.env) && initial.slug.startsWith("recette-"))}
        others={all
          .filter((m) => m.id !== id)
          .map(({ id, name }) => ({ id, name }))}
      />
    </>
  );
}
