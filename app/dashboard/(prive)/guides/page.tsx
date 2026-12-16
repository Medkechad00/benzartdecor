import { isDeepStrictEqual } from "node:util";
import { staff } from "@/lib/dashboard";
import { DeskTitle, EmptyDesk } from "@/components/dashboard/Workshop";
import { guideContentSchema } from "@/lib/guide-content";
import { languages } from "@/lib/languages";
import { createGuide } from "./actions";
import { GuidePlacements, GuidePosition } from "./settings";
import { Plus } from "lucide-react";
import "./guides.css";

export default async function Page() {
  const { client } = await staff();
  const [records, translations, placement] = await Promise.all([
    client.from("guides").select("*").order("position").order("id"),
    client.from("guide_translations").select("*"),
    client.from("guide_placements").select("*").eq("id", 1).single(),
  ]);
  if (records.error) throw records.error;
  if (translations.error) throw translations.error;
  if (placement.error) throw placement.error;
  const rows = records.data.map((record) => {
    const versions = translations.data.filter((row) => row.guide_id === record.id);
    const primary = versions.find((row) => row.language === "fr") ?? versions[0];
    const title = guideContentSchema.safeParse(primary?.draft).data?.title || "Guide sans titre";
    return { ...record, versions, title };
  });
  const slots = [
    ["home_first", "Accueil 1"], ["home_second", "Accueil 2"], ["dining", "Tables à manger"], ["coffee", "Tables basses"],
  ] as const;
  return <>
    <DeskTitle title="Guides" action={<form action={createGuide}><button className="btn yellow"><Plus size={18} aria-hidden="true" /> Créer un guide</button></form>} />
    <div className="guideDesk">
      <section className="deskPanel guideList" aria-labelledby="guide-index-heading">
        <div className="deskPanelHead"><div><h2 id="guide-index-heading">Index des guides</h2><p>Le rang le plus bas apparaît en premier.</p></div></div>
        {rows.length === 0 && <EmptyDesk>Créez un guide pour commencer.</EmptyDesk>}
        <ol>
          {rows.map((row) => {
            const locations = slots.filter(([key]) => placement.data[key] === row.id).map(([, text]) => text);
            return <li key={row.id}>
              <a className="guideListTitle" href={`/dashboard/guides/${row.id}/?lang=fr`}>{row.title}</a>
              <div className="guideLanguages">
                {languages.map((language) => {
                  const translation = row.versions.find((v) => v.language === language);
                  const status = !translation ? "À créer" : translation.published
                    ? isDeepStrictEqual(translation.published, translation.draft) ? "Publié" : "Publié · révision"
                    : translation.slug_locked ? "Retiré" : "Brouillon";
                  return <a key={language} data-published={!!translation?.published} href={`/dashboard/guides/${row.id}/?lang=${language}`}>
                    <strong>{language.toUpperCase()}</strong> {status}
                  </a>;
                })}
              </div>
              <p className="guideLocations">{locations.length ? locations.join(" · ") : "Index uniquement"}</p>
              <GuidePosition id={row.id} position={row.position} title={row.title} />
            </li>;
          })}
        </ol>
      </section>
      <section className="deskPanel deskCaseSection guidePlacement" aria-labelledby="guide-placement-heading">
        <h2 id="guide-placement-heading">Emplacements publics</h2>
        <p>Chaque emplacement affiche le guide dans les langues où il est publié.</p>
        <GuidePlacements placement={placement.data} options={rows.map(({ id, title }) => ({ id, title }))} />
      </section>
    </div>
  </>;
}
