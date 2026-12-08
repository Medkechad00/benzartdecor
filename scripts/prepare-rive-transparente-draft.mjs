import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { api, base, loginAs, ok, service } from "../tests/local.mjs";
const id = "e6a09852-d95d-48ee-a55a-43bb0d6051d9";
const photoCopy = {
  "rive-transparente.webp": [
    "Table en noyer vue de trois quarts, avec ses chaises et le bord transparent du plateau",
    "Three-quarter view of the walnut table with its chairs and clear tabletop edge",
    "طاولة الجوز من زاوية مائلة، تظهر حولها الكراسي وتبدو حافة سطحها الشفافة",
  ],
  "rive-face.webp": [
    "Vue plongeante dans la longueur du plateau en noyer, entre les chaises",
    "Elevated view along the walnut tabletop with chairs on both sides",
    "منظر من أعلى على امتداد سطح طاولة الجوز، مع الكراسي على الجانبين",
  ],
  "rive-detail.webp": [
    "Détail du plateau où les veines du noyer rejoignent la résine transparente",
    "Detail of the tabletop where the walnut grain meets the clear resin",
    "تفصيل لسطح الطاولة عند التقاء عروق الجوز بالراتنج الشفاف",
  ],
};
const previous = ok(await service.from("models").select("*").eq("id", id).single());
assert.equal(previous.status, "brouillon", "Le modèle a quitté le brouillon.");
assert.equal(previous.category, "tables-a-manger");
const finish = "Résine transparente";
const config = {
  ...previous.config,
  title: "Rive transparente — Table à manger en noyer et résine transparente",
  description: "La résine transparente suit les contours naturels du noyer et laisse voir la jonction avec le bois. La table photographiée mesure 220 × 85 × 75 cm et repose sur des pieds en métal.",
  wood: "Noyer", shape: "rectangulaire", reference: { longueur: 220, largeur: 85, hauteur: 75 }, finish, finishes: [finish],
  images: Object.entries(photoCopy).map(([path, [alt]]) => {
    const image = previous.config.images.find((candidate) => candidate.path === path);
    assert.ok(image, `Vue existante attendue : ${path}`);
    return { ...image, alt, finish };
  }),
  prices: [], duo: null, startingOffer: { amountCents: 1700000, baseMaterial: "metal" },
  translations: {
    en: {
      title: "Rive transparente — Walnut and clear resin dining table",
      description: "Clear resin follows the walnut’s natural outline, making the join between wood and resin visible. The table shown measures 220 × 85 × 75 cm and stands on metal legs.",
      wood: "Walnut", finishes: { [finish]: "Clear resin" },
      alts: Object.fromEntries(Object.entries(photoCopy).map(([path, copy]) => [path, copy[1]])),
    },
    ar: {
      title: "Rive transparente — طاولة طعام من خشب الجوز والراتنج الشفاف",
      description: "يتبع الراتنج الشفاف الحواف الطبيعية لخشب الجوز، فتظهر نقطة التقاء الخشب بالراتنج. مقاسات الطاولة المصوّرة هي ٢٢٠ × ٨٥ × ٧٥ سم، وهي قائمة على أرجل معدنية.",
      wood: "خشب الجوز", finishes: { [finish]: "راتنج شفاف" },
      alts: Object.fromEntries(Object.entries(photoCopy).map(([path, copy]) => [path, copy[2]])),
    },
  },
};
if (!isDeepStrictEqual(config, previous.config)) {
  const { token } = await loginAs("mohamed");
  const save = await api("admin/modele", { ...previous, config }, token);
  assert.equal(save.status, 200, await save.text());
}
const saved = ok(await service.from("models").select("slug,status,config").eq("id", id).single());
assert.equal(saved.status, "brouillon");
assert.equal(saved.slug, previous.slug);
assert.deepEqual(saved.config, config);
assert.equal((await fetch(`${base}/tables-a-manger/${saved.slug}/`)).status, 404);
console.log(`${base}/dashboard/catalogue/${id}/apercu/`);
