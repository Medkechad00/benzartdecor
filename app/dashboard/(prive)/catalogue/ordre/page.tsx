import { DeskTitle } from "@/components/dashboard/Workshop";
import { catalog } from "@/lib/db";
import { staff } from "@/lib/dashboard";
import { catalogueDisplay } from "@/lib/catalogue-display-data";
import { collectionOrder, type DisplaySlot } from "@/lib/catalogue-display";
import { RankedModels, CollectionPhoto } from "./editor";
import "./ordre.css";

export default async function Page() {
  const { client } = await staff();
  const [models, preferences, publicDisplay, names] = await Promise.all([
    catalog(),
    client.from("catalogue_display").select("*"),
    catalogueDisplay(),
    client.from("models").select("id,name"),
  ]);
  if (preferences.error) throw preferences.error;
  if (names.error) throw names.error;
  const rows = preferences.data;
  const setting = (slot: DisplaySlot) => {
    const row = rows.find((item) => item.slot === slot);
    if (!row) throw Error("Réglage d’affichage manquant.");
    return row;
  };
  const dining = models.filter((model) => model.category === "tables-a-manger");
  const coffee = models.filter((model) => model.category === "tables-basses");
  const cards = models.map((model) => ({ id: model.id, name: model.name, photo: model.config.images[0] }));
  const byId = new Map(cards.map((card) => [card.id, card]));
  const home = setting("home");
  const missing = new Set(home.model_ids?.filter((id) => !byId.has(id)) ?? []);
  const unavailable = Object.fromEntries(names.data.filter((row) => missing.has(row.id)).map((row) => [row.id, row.name]));
  const orderedIds = (group: typeof models, slot: "dining-order" | "coffee-order") =>
    collectionOrder(group, publicDisplay[slot]).map((model) => model.id);
  const visualChoices = (group: typeof models) => group.map(({ id, name, config }) => ({ id, name, images: config.images }));

  return <>
    <a className="deskBack" href="/dashboard/catalogue/">← Retour au catalogue</a>
    <DeskTitle eyebrow="Catalogue" title="Ordre et mise en avant" />
    <nav className="deskEditorNav displayNav" aria-label="Réglages d’affichage">
      <a href="#ordre-accueil">Sélection d’accueil</a><a href="#ordre-collections">Ordre des collections</a><a href="#ordre-photos">Photos d’accueil</a>
    </nav>
    <section aria-labelledby="ordre-accueil" className="deskPanel deskCaseSection displaySection">
      <h2 id="ordre-accueil">Sélection d’accueil</h2>
      <p>Choisissez l’ordre des pièces dans « Une sélection de nos tables en noyer ». Chaque langue affiche les modèles disponibles dans cet ordre.</p>
      <RankedModels label="Sélection d’accueil" slot="home" models={cards} ids={home.model_ids ?? []}
        version={home.version} automatic={home.model_ids === null} unavailable={unavailable} />
    </section>
    <section aria-labelledby="ordre-collections" className="displaySection">
      <h2 id="ordre-collections">Ordre des collections</h2>
      <p>Les nouvelles publications rejoignent la fin de leur collection. L’ordre de travail du catalogue est indépendant.</p>
      <div className="displayColumns">
        {([["dining-order", "Tables à manger", dining], ["coffee-order", "Tables basses", coffee]] as const).map(([slot, label, group]) =>
          <section className="deskPanel deskCaseSection" aria-labelledby={slot} key={slot}>
            <h3 id={slot}>{label}</h3>
            <RankedModels label={label} slot={slot} models={group.map((model) => byId.get(model.id)!)}
              ids={orderedIds(group, slot)} version={setting(slot).version} automatic={setting(slot).model_ids === null} />
          </section>)}
      </div>
    </section>
    <section aria-labelledby="ordre-photos" className="displaySection">
      <h2 id="ordre-photos">Photos des collections sur l’accueil</h2>
      <p>Choisissez une photo dans une galerie publiée. Si elle devient indisponible, l’accueil reprend une photo publique de la même collection.</p>
      <div className="displayColumns">
        {([["dining-photo", "Tables à manger", dining], ["coffee-photo", "Tables basses", coffee]] as const).map(([slot, label, group]) =>
          <section className="deskPanel deskCaseSection" aria-labelledby={slot} key={slot}>
            <h3 id={slot}>{label}</h3>
            <CollectionPhoto slot={slot} label={label} models={visualChoices(group)}
              preference={setting(slot)} visible={publicDisplay[slot]?.photo_path != null} />
          </section>)}
      </div>
    </section>
  </>;
}
