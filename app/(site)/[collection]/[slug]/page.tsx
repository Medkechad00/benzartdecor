import { notFound } from "next/navigation";
import { catalog, settings, live } from "@/lib/db";
import { categories, estimate, isDuoPartner, modelPath } from "@/lib/domain";
import { meta } from "@/lib/meta";
import { Crumbs, ModelCard } from "@/components/Site";
import { isPilot } from "@/lib/languages";
import { LanguageLinks } from "@/components/LanguageLinks";
import { ProductNotes } from "@/components/Delivery";
import { modelCopy } from "@/lib/editorial";
import { Product } from "@/components/Product";
type Props = { params: Promise<{ collection: string; slug: string }> };
export const revalidate = 60;
export async function generateStaticParams() {
  return (await catalog()).map((m) => ({
    collection: m.category,
    slug: m.slug,
  }));
}
async function read(props: Props) {
  const p = await props.params;
  const all = await catalog();
  const m = all.find((m) => m.category === p.collection && m.slug === p.slug);
  if (!m) notFound();
  return { m, all };
}
export async function generateMetadata(props: Props) {
  const { m } = await read(props);
  const copy = modelCopy[m.slug];
  return meta(
    copy?.title ||
      (m.category === "tables-basses" ? "Table basse" : "Table à manger") +
        " " +
        m.name +
        " en noyer",
    copy?.meta || m.config.description.slice(0, 165),
    modelPath(m),
    isPilot(m) ? "model" : undefined,
  );
}
export default async function ModelPage(props: Props) {
  const { m, all } = await read(props);
  const c = m.config,
    s = await settings();
  const related = all.filter((x) => c.related.includes(x.id) && x.id !== m.id);
  return (
    <div className="wrap">
      <Crumbs
        items={[[categories[m.category], "/" + m.category + "/"], [m.name]]}
      />
      {isPilot(m) && <LanguageLinks page="model" />}
      <Product
        m={m}
        initial={estimate(
          m,
          { id: m.id, dims: c.reference, finish: c.finish, duo: false },
          live,
        )}
        duo={all.find((x) => isDuoPartner(m, x)) || null}
        phone={s.whatsapp}
      />
      <ProductNotes
        dining={m.category === "tables-a-manger"}
        phone={s.whatsapp}
      />
      {related.length > 0 && (
        <section className="section">
          <h2>À découvrir aussi</h2>
          <div className="modelGrid">
            {related.map((x) => (
              <ModelCard key={x.id} m={x} />
            ))}
          </div>
        </section>
      )}
      <a className="textlink" href={"/" + m.category + "/"}>
        Toutes les {categories[m.category].toLowerCase()} ↗
      </a>
    </div>
  );
}
