"use client";
import { ModelTranslations } from "./ModelTranslations";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  modelSchema,
  shapeSchema,
  fields,
  dimensions,
  dimText,
  categories,
  baseMaterials,
  type Model,
  type Config,
  type Dims,
} from "@/lib/domain";
import { post, upload } from "@/lib/web";
import { WorkshopPhoto } from "@/components/dashboard/WorkshopPhoto";
import { offerCopy } from "@/lib/starting-offer";
function Measures({
  shape,
  value,
  onChange,
  required = true,
}: {
  shape: Config["shape"];
  value: Dims;
  onChange: (d: Dims) => void;
  required?: boolean;
}) {
  return (
    <div className="measureGrid">
      {fields[shape].map((k) => (
        <label key={k}>
          {dimensions[k]} (cm)
          <input
            required={required}
            type="number"
            min=".1"
            step=".1"
            max="1500"
            value={value[k] ?? ""}
            onChange={(e) => {
              const d = { ...value };
              if (e.target.value) d[k] = Number(e.target.value);
              else delete d[k];
              onChange(d);
            }}
          />
        </label>
      ))}
    </div>
  );
}
function blankDims(shape: Config["shape"]): Dims {
  return Object.fromEntries(
    fields[shape].map((k) => [
      k,
      k === "hauteur" ? 75 : k === "longueur" ? 180 : 90,
    ]),
  );
}
export function ModelEditor({
  initial,
  others,
  demoAllowed,
}: {
  initial: Model;
  others: Pick<Model, "id" | "name">[];
  demoAllowed: boolean;
}) {
  const [m, set] = useState(initial),
    [err, fail] = useState(""),
    [busy, lock] = useState(false),
    [finishText, finishSet] = useState(initial.config.finishes.join(", "));
  const [interactive, setInteractive] = useState(false);
  useEffect(() => { setInteractive(true); }, []);
  const c = m.config,
    router = useRouter();
  const draft = { ...m, config: { ...c, finishes: finishText.split(",").map((value) => value.trim()).filter(Boolean) } };
  const publication = modelSchema.safeParse({ ...draft, status: "publie" });
  const blockers = publication.success ? [] : publication.error.issues.map(({ path, message }) => {
    const field = path[1];
    const section = field === "images" || message.includes("exige une photo") ? "photos-modele"
      : field === "prices" || /tarif|plage/.test(message) ? "tarifs-modele"
      : field === "reference" || field === "finish" || field === "finishes" || field === "shape" || /mesure|dimensions/.test(message) ? "format-modele"
      : field === "translations" ? "traductions-modele" : "identite-modele";
    const fieldMessage = path[0] === "name" ? "Renseignez le nom du modèle."
      : path[0] === "slug" ? "Renseignez l’adresse stable du modèle."
      : field === "description" ? "Renseignez la description française."
      : field === "wood" ? "Renseignez la matière."
      : field === "images" && path[3] === "alt" ? "Renseignez le texte alternatif de la photo." : message;
    return { section, message: fieldMessage };
  });
  if (!demoAllowed && c.prices.some((price) => price.demo)) blockers.push({ section: "tarifs-modele", message: "Vérifiez les tarifs de démonstration avant publication." });
  const publicationNotes = [...new Map(blockers.map((blocker) => [blocker.message, blocker])).values()];
  const edit = (p: Partial<Config>) =>
    set((v) => ({ ...v, config: { ...v.config, ...p } }));
  function movePhoto(from: number, to: number) {
    const images = [...c.images];
    const [moved] = images.splice(from, 1);
    images.splice(to, 0, moved);
    edit({ images });
    requestAnimationFrame(() => document.getElementById("photo-" + moved.path)?.focus());
  }
  function updatePrice(i: number, p: Partial<Config["prices"][number]>) {
    edit({ prices: c.prices.map((v, j) => (i === j ? { ...v, ...p } : v)) });
  }
  return (
    <form
      className="editor deskModelEditor"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        lock(true);
        fail("");
        try {
          const result = modelSchema.safeParse(draft);
          if (!result.success) throw Error(result.error.issues[0].message);
          await post("admin/modele", result.data);
          router.push("/dashboard/catalogue/");
          router.refresh();
        } catch (e) {
          fail((e as Error).message);
        } finally {
          lock(false);
        }
      }}
    >
      <fieldset className="formstack deskEditorFields" disabled={!interactive}>
      <nav className="deskEditorNav" aria-label="Sections du modèle">
        <a href="#photos-modele">Photos</a><a href="#identite-modele">Identité</a>
        <a href="#traductions-modele">Traductions</a><a href="#format-modele">Dimensions et finitions</a>
        <a href="#tarifs-modele">Tarifs</a><a href="#publication-modele">Publication</a>
      </nav>
      <section className="deskPublicationCheck" aria-label="État de préparation à la publication">
        <strong>{publicationNotes.length ? "À compléter avant publication" : "Prêt pour la publication"}</strong>
        {publicationNotes.length > 0 && <ul>{publicationNotes.map(({ section, message }) => <li key={message}><a href={"#" + section}>{message}</a></li>)}</ul>}
      </section>
      <fieldset id="photos-modele" tabIndex={-1} className="deskGallery">
        <legend>Photos de la pièce</legend>
        <div className="deskPhotoGrid">
        {c.images.map((im, i) => (
          <div id={"photo-" + im.path} tabIndex={-1} className="editPhoto" key={im.path}>
            <WorkshopPhoto path={im.path} alt={im.alt} />
            <div>
              {i === 0 && <span className="deskStatus" data-state="nouvelle">Couverture</span>}
              <label>
                Texte alternatif
                <input
                  value={im.alt}
                  required
                  onChange={(e) =>
                    edit({
                      images: c.images.map((v, j) =>
                        j === i ? { ...v, alt: e.target.value } : v,
                      ),
                    })
                  }
                />
              </label>
              <label>
                Finition représentée
                <select
                  value={im.finish}
                  onChange={(e) =>
                    edit({
                      images: c.images.map((v, j) =>
                        j === i ? { ...v, finish: e.target.value } : v,
                      ),
                    })
                  }
                >
                  {c.finishes.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
              <div className="inlineLinks">
                {i > 0 && (
                  <>
                  <button
                    type="button"
                    onClick={() => movePhoto(i, i - 1)}
                  >
                    Monter
                  </button>
                  <button type="button" onClick={() => movePhoto(i, 0)}>Mettre en couverture</button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    edit({ images: c.images.filter((_, j) => i !== j) })
                  }
                >
                  Retirer la photo
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
        <label>
          Ajouter une photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={async (e) => {
              const el = e.currentTarget,
                file = el.files?.[0];
              if (!file) return;
              lock(true);
              fail("");
              try {
                const im = await upload(file, true);
                edit({
                  images: [
                    ...c.images,
                    { ...im, finish: c.finish, alt: m.name + " · " + c.finish },
                  ],
                });
              } catch (e) {
                fail((e as Error).message);
              } finally {
                el.value = "";
                lock(false);
              }
            }}
          />
        </label>
      </fieldset>
      <fieldset id="identite-modele" tabIndex={-1}>
        <legend>Identité du modèle</legend>
        <label>
          Nom
          <input
            required
            maxLength={100}
            value={m.name}
            onChange={(e) => {
              const name = e.target.value;
              set({
                ...m,
                name,
                slug: m.version
                  ? m.slug
                  : name
                      .toLowerCase()
                      .normalize("NFD")
                      .replace(/[\u0300-\u036f]/g, "")
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, ""),
              });
            }}
          />
        </label>
        <div className="measureGrid">
          <label>
            Collection
            <select
              disabled={m.version > 0}
              value={m.category}
              onChange={(e) =>
                set({ ...m, category: e.target.value as Model["category"] })
              }
            >
              {Object.entries(categories).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Adresse stable
            <input
              required
              disabled={m.version > 0}
              value={m.slug}
              onChange={(e) => set({ ...m, slug: e.target.value })}
            />
          </label>
        </div>
        <label>
          Titre éditorial français
          <input
            maxLength={150}
            value={c.title ?? ""}
            onChange={(e) => edit({ title: e.target.value })}
          />
        </label>
        <label>
          Description française
          <textarea
            required
            maxLength={1800}
            value={c.description}
            onChange={(e) => edit({ description: e.target.value })}
          />
        </label>
        <label>
          Matière
          <input
            required
            value={c.wood}
            onChange={(e) => edit({ wood: e.target.value })}
          />
        </label>
      </fieldset>
      <div id="traductions-modele" tabIndex={-1} className="deskTranslations">
        <ModelTranslations model={m} save={(translations) => edit({ translations })} />
      </div>
      <fieldset id="format-modele" tabIndex={-1}>
        <legend>Dimensions et finitions</legend>
        <label>
          Forme
          <select
            value={c.shape}
            onChange={(e) => {
              const shape = shapeSchema.parse(e.target.value);
              edit({ shape, reference: blankDims(shape), prices: [] });
            }}
          >
            {Object.entries({
              ronde: "Ronde",
              carree: "Carrée",
              rectangulaire: "Rectangulaire",
              libre: "Forme libre",
            }).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <Measures
          shape={c.shape}
          value={c.reference}
          required={m.status === "publie" || c.prices.length > 0}
          onChange={(v) => edit({ reference: v })}
        />
        <label>
          Finitions disponibles (séparées par une virgule)
          <input
            value={finishText}
            onChange={(e) => finishSet(e.target.value)}
            onBlur={() =>
              edit({
                finishes: finishText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
        <label>
          Finition photographiée
          <select
            value={c.finish}
            onChange={(e) => edit({ finish: e.target.value })}
          >
            {c.finishes.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
      </fieldset>
      <fieldset id="tarifs-modele" tabIndex={-1}>
        <legend>Tarifs</legend>
        <label className="check">
          <input type="checkbox" checked={Boolean(c.startingOffer)} disabled={Boolean(c.prices.length || c.duo)}
            onChange={(e) => edit({ startingOffer: e.target.checked ? { amountCents: 0, baseMaterial: "metal" } : undefined })} />
          Prix de départ livraison comprise
        </label>
        {c.startingOffer ? <>
          <p>Ce montant concerne les dimensions et la finition photographiées. Tout autre format, piètement ou finition est sur devis.</p>
          <label>Montant de départ, livraison comprise (MAD)
            <input type="number" min=".01" max="10000000" step=".01" required value={c.startingOffer.amountCents / 100 || ""}
              onChange={(e) => edit({ startingOffer: { ...c.startingOffer!, amountCents: Math.round(Number(e.target.value) * 100) } })} />
          </label>
          <label>Piètement photographié
            <select value={c.startingOffer.baseMaterial} onChange={(e) => {
              const baseMaterial = baseMaterials.find((option) => option === e.target.value);
              if (baseMaterial) edit({ startingOffer: { ...c.startingOffer!, baseMaterial } });
            }}>
              {baseMaterials.map((material) => <option key={material} value={material}>{offerCopy.fr[material]}</option>)}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={Boolean(c.startingOffer.fixedBase)}
              onChange={(e) => edit({ startingOffer: { ...c.startingOffer!, fixedBase: e.target.checked || undefined } })} />
            Proposer uniquement ce piètement
          </label>
          <label className="check">
            <input type="checkbox" checked={c.startingOffer.deliveryScope === "morocco"}
              onChange={(e) => edit({ startingOffer: { ...c.startingOffer!, deliveryScope: e.target.checked ? "morocco" : undefined } })} />
            Réserver le prix de départ aux livraisons au Maroc
          </label>
        </> : <>
        <p>
          Le tarif exact est prioritaire. Pour chaque finition, une fourchette
          peut aussi servir de base aux formats compris dans une plage.
        </p>
        {c.prices.map((p, i) => (
          <div className="priceRow" key={i}>
            <label>
              Finition du tarif
              <select
                value={p.finish}
                onChange={(e) => updatePrice(i, { finish: e.target.value })}
              >
                {c.finishes.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <Measures
              shape={c.shape}
              value={p.dims}
              onChange={(dims) => updatePrice(i, { dims })}
            />
            <div className="measureGrid">
              {(["min", "max"] as const).map((k) => (
                <label key={k}>
                  {k === "min" ? "Minimum" : "Maximum"} (DH)
                  <input
                    type="number"
                    min=".01"
                    step=".01"
                    required
                    value={p[k] / 100 || ""}
                    onChange={(e) =>
                      updatePrice(i, {
                        [k]: Math.round(Number(e.target.value) * 100),
                      })
                    }
                  />
                </label>
              ))}
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={p.demo}
                onChange={(e) => updatePrice(i, { demo: e.target.checked })}
              />
              Tarif de démonstration
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={Boolean(p.sizeRule)}
                onChange={(e) =>
                  updatePrice(i, {
                    sizeRule: e.target.checked
                      ? {
                          from: { ...p.dims },
                          to: { ...p.dims },
                          variablePercent: 70,
                        }
                      : null,
                  })
                }
              />
              Calculer le tarif pour une plage de dimensions
            </label>
            {p.sizeRule && (
              <div className="priceRule">
                <p>
                  La part variable suit la surface du plateau. La hauteur
                  délimite la plage de fabrication.
                </p>
                <label>
                  Part variable du tarif (%)
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    required
                    value={p.sizeRule.variablePercent || ""}
                    onChange={(e) =>
                      updatePrice(i, {
                        sizeRule: {
                          ...p.sizeRule!,
                          variablePercent: Number(e.target.value),
                        },
                      })
                    }
                  />
                </label>
                {(
                  [
                    ["from", "Dimensions minimales"],
                    ["to", "Dimensions maximales"],
                  ] as const
                ).map(([key, title]) => (
                  <fieldset key={key}>
                    <legend>{title}</legend>
                    <Measures
                      shape={c.shape}
                      value={p.sizeRule![key]}
                      onChange={(dims) =>
                        updatePrice(i, {
                          sizeRule: { ...p.sizeRule!, [key]: dims },
                        })
                      }
                    />
                  </fieldset>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() =>
                edit({ prices: c.prices.filter((_, j) => i !== j) })
              }
            >
              Retirer ce tarif
            </button>
          </div>
        ))}
        <button
          type="button"
          className="btn light"
          onClick={() =>
            edit({
              prices: [
                ...c.prices,
                {
                  finish: c.finish,
                  dims: { ...c.reference },
                  min: 0,
                  max: 0,
                  demo: true,
                },
              ],
            })
          }
        >
          Ajouter un tarif
        </button>
        </>}
      </fieldset>
      <fieldset>
        <legend>Pièces associées</legend>
        <label>
          Pièce assortie pour le duo
          <select
            aria-describedby="duo-help"
            value={c.duo || ""}
            disabled={Boolean(c.startingOffer)}
            onChange={(e) => edit({ duo: e.target.value || null })}
          >
            <option value="">Aucune</option>
            {others.map((x) => (
              <option value={x.id} key={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <p id="duo-help">
          Pour proposer un duo, choisissez chaque pièce sur la fiche de l’autre
          et publiez les deux modèles.
        </p>
        <label>
          Modèles à découvrir
          <select
            multiple
            value={c.related}
            onChange={(e) =>
              edit({
                related: Array.from(e.target.selectedOptions, (o) => o.value),
              })
            }
          >
            {others.map((x) => (
              <option value={x.id} key={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      <fieldset id="publication-modele" tabIndex={-1}>
        <legend>Publication</legend>
      <label>
        Visibilité
        <select
          value={m.status}
          onChange={(e) =>
            set({ ...m, status: e.target.value as Model["status"] })
          }
        >
          <option value="brouillon">Brouillon privé</option>
          <option value="publie">Publié dans la collection</option>
          <option value="retire">Retiré du catalogue</option>
        </select>
      </label>
      {err && (
        <p className="error" role="alert">
          {err}
        </p>
      )}
      <button className="btn yellow" disabled={busy}>
        {busy ? "Traitement en cours…" : "Enregistrer le modèle"}
      </button>
      </fieldset>
      </fieldset>
    </form>
  );
}
