import { staff } from "@/lib/dashboard";
import { DeskTitle } from "@/components/dashboard/Workshop";
import { conditionsSchema, conditionTokens, faqSchema, faqGroups, faqGroupUses, type FaqDocument } from "@/lib/order-content";
import { guideContentSchema, guideUrl } from "@/lib/guide-content";
import { languages, paths } from "@/lib/languages";
import { FaqEditor, ConditionsEditor, type Use } from "./editors";
import "./commande.css";

type Fact = (typeof conditionTokens)[number];
type Usage = Record<Fact, Use[]>;

function usesOf(document: FaqDocument): Usage {
  const usage: Usage = {
    moroccoTiming: [
      { label: "Accueil · Étapes de commande", href: "/#etapes" },
      { label: "Atelier · Livraison", href: paths.fr.workshop + "#livraison" },
      { label: "Livraison · Maroc", href: paths.fr.delivery + "#maroc" },
      { label: "Fiches des tables · Conseils de livraison" },
    ],
    depositRate: [
      { label: "Atelier · Étapes de commande", href: paths.fr.workshop + "#order" },
      { label: "Devis · Libellé et calcul de l’acompte à la finalisation" },
    ],
    balanceRate: [
      { label: "Atelier · Étapes de commande", href: paths.fr.workshop + "#order" },
      { label: "Devis · Calcul du solde à la finalisation" },
    ],
    estimateLabel: [
      { label: "Accueil · Choix des dimensions", href: "/#etapes" },
      { label: "Fiches des tables · Estimation et message WhatsApp" },
      { label: "Nouvelles demandes et devis · Mention enregistrée avec l’estimation" },
      { label: "Livraison · Coût de livraison", href: paths.fr.delivery },
      { label: "Mentions légales · Du catalogue à la demande", href: paths.fr.legal + "#catalogue" },
    ],
    quoteFees: [{ label: "Livraison · Coût de livraison", href: paths.fr.delivery }],
  };
  const entries = new Map(document.entries.map((entry) => [entry.id, entry]));
  for (const group of faqGroups) {
    const items = document.groups[group].flatMap((id) => Object.values(entries.get(id)?.copy ?? {}));
    for (const token of conditionTokens) {
      if (items.some((copy) => copy?.question && copy.answer.includes(`{{${token}}}`)))
        usage[token].push({ label: faqGroupUses[group] + " · FAQ" });
    }
  }
  return usage;
}

const root = "/dashboard/reglages/commande/";
export default async function Page({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const [{ client }, query] = await Promise.all([staff(), searchParams]);
  const showConditions = query.vue === "conditions";
  const [record, guides] = await Promise.all([
    client.from("order_content").select("*"),
    showConditions ? client.from("published_guides").select("slug,language,content") : null,
  ]);
  if (record.error || guides?.error) throw record.error ?? guides?.error;
  const faqRow = record.data.find((row) => row.slot === "faq")!;
  const faq = faqSchema.parse(faqRow.payload);
  const usage = usesOf(faq);
  for (const row of guides?.data ?? []) {
    const lang = languages.find((language) => language === row.language);
    if (!lang || !row.slug) continue;
    const content = guideContentSchema.parse(row.content);
    const fragments = [content.intro, content.summary, content.meta,
      ...content.sections.flatMap((section) => [...section.paragraphs, ...(section.items ?? []).map((item) => item.text)])];
    for (const token of conditionTokens) if (fragments.some((text) => text.includes(`{{${token}}}`))) {
      usage[token].push({ href: guideUrl(lang, row.slug), label: content.label || content.title, lang });
    }
  }
  const conditionsRow = record.data.find((row) => row.slot === "conditions")!;
  return <>
    <a className="deskBack" href="/dashboard/reglages/">← Retour aux réglages</a>
    <DeskTitle eyebrow="Réglages" title="FAQ et conditions de commande" />
    <nav className="deskEditorNav orderSettingsNav" aria-label="Vues des réglages de commande">
      <a href={root} aria-current={!showConditions ? "page" : undefined}>FAQ</a>
      <a href={root + "?vue=conditions"} aria-current={showConditions ? "page" : undefined}>Conditions</a>
    </nav>
    {showConditions
      ? <ConditionsEditor initial={conditionsSchema.parse(conditionsRow.payload)} version={conditionsRow.version} usage={usage} />
      : <FaqEditor initial={faq} version={faqRow.version} />}
  </>;
}
