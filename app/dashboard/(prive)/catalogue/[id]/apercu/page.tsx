import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { Product } from "@/components/Product";
import { estimate, isDuoPartner, type Model } from "@/lib/domain";
import { catalog, live } from "@/lib/db";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { client } = await staff(),
    id = (await params).id;
  const r = await client.from("models").select("*").eq("id", id).maybeSingle();
  if (!r.data) notFound();
  const m = r.data as Model;
  const duo = m.config.duo ? (await catalog()).find((x) => isDuoPartner(m, x)) : null;
  return (
    <>
      <p className="eyebrow">Aperçu privé · version {m.version}</p>
      <Product
        preview
        m={m}
        phone={null}
        duo={duo || null}
        initial={estimate(
          m,
          {
            id: m.id,
            finish: m.config.finish,
            dims: m.config.reference,
            duo: false,
          },
          live,
        )}
      />
      <a href={"/dashboard/catalogue/" + id + "/"}>Modifier le modèle</a>
    </>
  );
}
