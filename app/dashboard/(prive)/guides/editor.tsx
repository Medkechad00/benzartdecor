"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { editorialPhotos } from "@/lib/editorial-photos";
import { guideUrl, photoAssets, type GuideAsset, type GuideContent, type GuidePhoto } from "@/lib/guide-content";
import { languageNames, type Language } from "@/lib/languages";
import { conditionTokens, conditionTokenNames } from "@/lib/order-content";
import { upload } from "@/lib/web";
import { saveGuide, withdrawGuide } from "./actions";

type Edition = { version: number; slug: string; locked: boolean; published: boolean };
const assetLabels: Record<GuideAsset, string> = {
  natural: "Bords naturels", clear: "Rive transparente", edge: "Détail de la rive",
  dining: "Table à manger et chaises", coffee: "Table basse et canapé",
};

function PhotoInput({ label, photo, onChange, language, fallback, onBusy }: {
  label: string; photo: GuidePhoto | null; onChange: (photo: GuidePhoto | null) => void;
  language: Language; fallback: string; onBusy: (busy: boolean) => void;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const asset = photoAssets.find((key) => key === photo?.path);
  return <fieldset className="formstack guidePhotoFields">
    <legend>{label}</legend>
    {photo ? <div className="guideDeskPhoto">
      <Image src={asset ? editorialPhotos[asset] : "/api/admin/media/?path=" + photo.path}
        fill alt={photo.alt} unoptimized={!asset} sizes="(max-width:760px) 90vw, 340px" style={{ objectPosition: photo.focus }} />
    </div> : <p>{fallback}</p>}
    <label>Photo de l’atelier
      <select value={asset ?? (photo ? "upload" : "")} onChange={(event) => {
        const path = photoAssets.find((key) => key === event.target.value);
        onChange(path ? { path, alt: photo?.alt ?? "", focus: photo?.focus ?? "50% 55%" } : null);
      }}>
        <option value="">Utiliser le réglage par défaut</option>
        {photo && !asset && <option value="upload">Photo importée</option>}
        {photoAssets.map((key) => <option key={key} value={key}>{assetLabels[key]}</option>)}
      </select>
    </label>
    <label>Importer une photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled={loading}
      onChange={async (event) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (!file) return;
        setLoading(true); onBusy(true); setError("");
        try {
          const uploaded = await upload(file, true);
          onChange({ path: uploaded.path, alt: "", focus: "50% 55%" });
        } catch (error) {
          setError(error instanceof Error ? error.message : "La photo n’a pas été ajoutée.");
        } finally {
          input.value = ""; setLoading(false); onBusy(false);
        }
      }} /></label>
    {loading && <p role="status">Importation en cours…</p>}
    {error && <p role="alert">{error}</p>}
    {photo && <>
      <label>Texte alternatif<input lang={language} dir={language === "ar" ? "rtl" : "ltr"} value={photo.alt}
        maxLength={220} onChange={(event) => onChange({ ...photo, alt: event.target.value })} /></label>
      <div className="guideFocusFields">
        {["Horizontal", "Vertical"].map((axis, index) => <label key={axis}>{axis} (%)
          <input type="number" min={0} max={100} value={parseInt(photo.focus.split(" ")[index], 10)}
            onChange={(event) => {
              const next = photo.focus.split(" ");
              next[index] = Math.min(100, Math.max(0, Number(event.target.value))) + "%";
              onChange({ ...photo, focus: next.join(" ") });
            }} /></label>)}
      </div>
    </>}
  </fieldset>;
}

const blocks = [
  ["identite", "Identité"], ["visuels", "Photos"], ["sections", "Sections"],
  ["action", "CTA"], ["seo", "SEO"], ["publication", "Publication"],
] as const;

export function GuideEditor({ id, language, initial, draft, models }: {
  id: string; language: Language; initial: Edition; draft: GuideContent;
  models: { id: string; name: string }[];
}) {
  const [content, setContent] = useState(draft);
  const [edition, setEdition] = useState(initial);
  const [notice, setNotice] = useState<{ error?: string; message?: string }>({});
  const [uploads, setUploads] = useState(0);
  const [pending, start] = useTransition();
  const text = { lang: language, dir: language === "ar" ? "rtl" : "ltr" } as const;
  const update = (patch: Partial<GuideContent>) => setContent((value) => ({ ...value, ...patch }));
  const photoBusy = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));
  function run(mode: "draft" | "publish" | "withdraw") {
    setNotice({});
    start(async () => {
      try {
        const base = { id, language, version: edition.version };
        const result = mode === "withdraw" ? await withdrawGuide(base)
          : await saveGuide({ ...base, slug: edition.slug, content, mode });
        if ("error" in result) { setNotice(result); return; }
        setEdition((value) => ({ ...value, version: result.version, locked: result.locked, published: result.published }));
        setNotice({ message: result.message });
      } catch {
        setNotice({ error: "L’action a échoué. Rechargez l’éditeur avant de réessayer." });
      }
    });
  }
  return <>
    <nav className="deskEditorNav guideTabs" aria-label="Champs du guide">
      {blocks.map(([anchor, label]) => <a href={`#guide-${anchor}`} key={anchor}>{label}</a>)}
    </nav>
    <form className="guideEditor" onSubmit={(event) => { event.preventDefault(); run("draft"); }}>
      <div className="guideEditorContent">
        <section className="deskPanel deskCaseSection formstack" id="guide-identite">
          <h2>Identité · {languageNames[language]}</h2>
          <label>Titre<input {...text} value={content.title} maxLength={220} onChange={(event) => update({ title: event.target.value })} /></label>
          <label>Résumé de carte<textarea {...text} rows={2} value={content.summary} maxLength={500} onChange={(event) => update({ summary: event.target.value })} /></label>
          <label>Introduction<textarea {...text} rows={4} value={content.intro} onChange={(event) => update({ intro: event.target.value })} /></label>
          <label>Libellé dans le fil d’Ariane<input {...text} value={content.label} onChange={(event) => update({ label: event.target.value })} /></label>
        </section>
        <section className="deskPanel deskCaseSection formstack" id="guide-visuels">
          <h2>Photos</h2>
          <div className="guidePhotoGrid">
            <PhotoInput label="Photo de l’article" photo={content.photo} language={language} onChange={(photo) => update({ photo, ...(photo ? {} : { photoSectionId: undefined }) })} onBusy={photoBusy} fallback="La photo du modèle d’exemple peut illustrer l’article." />
            <PhotoInput label="Photo de la carte" photo={content.cardPhoto} language={language} onChange={(cardPhoto) => update({ cardPhoto })} onBusy={photoBusy} fallback="Le visuel de catalogue existant reste utilisé quand il est disponible." />
          </div>
          {content.photo && <label>Emplacement de la photo de l’article
            <select value={content.photoSectionId ?? ""} onChange={(event) => update({ photoSectionId: event.target.value || undefined })}>
              <option value="">Dans l’introduction</option>
              {content.sections.map((section, index) => <option key={index} value={section.id}>{section.title || section.id}</option>)}
            </select>
          </label>}
          <label>Modèle présenté en exemple
            <select value={content.exampleModelId ?? ""} onChange={(event) => update({ exampleModelId: event.target.value || undefined })}>
              <option value="">Aucun</option>
              {content.exampleModelId && !models.some(({ id }) => id === content.exampleModelId) &&
                <option value={content.exampleModelId}>Modèle retiré du catalogue</option>}
              {models.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
        </section>
        <section className="deskPanel deskCaseSection formstack" id="guide-sections">
          <h2>Sections de l’article</h2>
          {content.sections.map((section, index) => {
            const edit = (patch: Partial<typeof section>) => update({
              sections: content.sections.map((value, i) => i === index ? { ...value, ...patch } : value),
              ...(patch.id !== undefined && content.photoSectionId === section.id
                ? { photoSectionId: patch.id || undefined } : {}),
            });
            return <fieldset className="formstack guideBlock" key={index}>
              <legend>Section {index + 1}</legend>
              <label>Titre de section<input {...text} value={section.title} onChange={(event) => edit({ title: event.target.value })} /></label>
              <label>Ancre<input dir="ltr" value={section.id} readOnly={edition.locked && draft.sections.some((initialSection) => initialSection.id === section.id)}
                onChange={(event) => edit({ id: event.target.value })} /></label>
              <label>Paragraphes<textarea {...text} rows={4} value={section.paragraphs.join("\n\n")} onChange={(event) => edit({ paragraphs: event.target.value.split(/\n\s*\n/) })} /></label>
              <label>Ajouter une condition partagée
                <select value="" onChange={(event) => {
                  const token = conditionTokens.find((key) => key === event.target.value);
                  if (token) edit({ paragraphs: [...section.paragraphs.filter(Boolean), `{{${token}}}`] });
                }}>
                  <option value="">Choisir un élément à insérer</option>
                  {conditionTokens.map((token) => <option key={token} value={token}>{conditionTokenNames[token]}</option>)}
                </select>
              </label>
              {(section.items ?? []).map((item, itemIndex) => <div className="formstack guideFact" key={itemIndex}>
                <label>Intitulé du repère<input {...text} value={item.title} onChange={(event) => edit({ items: section.items?.map((v, i) => i === itemIndex ? { ...v, title: event.target.value } : v) })} /></label>
                <label>Texte du repère<textarea {...text} rows={2} value={item.text} onChange={(event) => edit({ items: section.items?.map((v, i) => i === itemIndex ? { ...v, text: event.target.value } : v) })} /></label>
                <button type="button" className="quiet" onClick={() => edit({ items: section.items?.filter((_, i) => i !== itemIndex) })}>Retirer le repère</button>
              </div>)}
              {(section.links ?? []).map((link, linkIndex) => <div className="formstack guideFact" key={linkIndex}>
                <label>Libellé du lien<input {...text} value={link.label} onChange={(event) => edit({ links: section.links?.map((value, i) => i === linkIndex ? { ...value, label: event.target.value } : value) })} /></label>
                <label>Destination interne<input dir="ltr" value={link.href} onChange={(event) => edit({ links: section.links?.map((value, i) => i === linkIndex ? { ...value, href: event.target.value } : value) })} /></label>
                <button type="button" className="quiet" onClick={() => edit({ links: section.links?.filter((_, i) => i !== linkIndex) })}>Retirer le lien</button>
              </div>)}
              <div className="guideButtons">
                <button type="button" className="btn light" disabled={(section.links?.length ?? 0) >= 8} onClick={() => edit({ links: [...(section.links ?? []), { label: "", href: "/" }] })}>Ajouter un lien interne</button>
                <button type="button" className="btn light" onClick={() => edit({ items: [...(section.items ?? []), { title: "", text: "" }] })}>Ajouter un repère</button>
                <button type="button" className="quiet" onClick={() => update({
                  sections: content.sections.filter((_, i) => i !== index),
                  ...(content.photoSectionId === section.id ? { photoSectionId: undefined } : {}),
                })}>Retirer la section</button>
              </div>
            </fieldset>;
          })}
          <button type="button" className="btn light" onClick={() => {
            let number = content.sections.length + 1;
            while (content.sections.some((section) => section.id === "section-" + number)) number++;
            update({ sections: [...content.sections, { id: "section-" + number, title: "", paragraphs: [] }] });
          }}>Ajouter une section</button>
          {content.comparison && <fieldset className="formstack guideBlock">
            <legend>Comparaison de modèles</legend>
            {(["title", "intro", "note"] as const).map((key, index) => <label key={key}>{["Titre", "Introduction", "Note"][index]}
              <textarea {...text} rows={2} value={content.comparison?.[key]} onChange={(event) => {
                if (content.comparison) update({ comparison: { ...content.comparison, [key]: event.target.value } });
              }} /></label>)}
            {content.comparison.columns.map((column, index) => <fieldset className="formstack guideFact" key={index}>
              <legend>Modèle {index + 1}</legend>
              {(["title", "body", "caption"] as const).map((key, label) => <label key={key}>{["Titre", "Texte", "Légende"][label]}
                <textarea {...text} rows={2} value={column[key]} onChange={(event) => {
                  if (!content.comparison) return;
                  const columns = [...content.comparison.columns] as typeof content.comparison.columns;
                  columns[index] = { ...column, [key]: event.target.value };
                  update({ comparison: { ...content.comparison, columns } });
                }} /></label>)}
            </fieldset>)}
          </fieldset>}
        </section>
        <section className="deskPanel deskCaseSection formstack" id="guide-action">
          <h2>Appel à l’action</h2>
          <label>Titre de fin<input {...text} value={content.next.title} onChange={(event) => update({ next: { ...content.next, title: event.target.value } })} /></label>
          <label>Texte de fin<textarea {...text} rows={3} value={content.next.text} onChange={(event) => update({ next: { ...content.next, text: event.target.value } })} /></label>
          <label>Libellé du CTA<input {...text} value={content.next.action} onChange={(event) => update({ next: { ...content.next, action: event.target.value } })} /></label>
          <label>Destination du CTA<input dir="ltr" placeholder="/tables-basses/" value={content.ctaHref} onChange={(event) => update({ ctaHref: event.target.value })} /></label>
          {content.invitation && <fieldset className="formstack guideBlock">
            <legend>Lien depuis une collection</legend>
            <label>Introduction de l’invitation<textarea {...text} rows={2} value={content.invitation.intro} onChange={(event) => update({ invitation: { intro: event.target.value, action: content.invitation!.action } })} /></label>
            <label>Libellé de l’invitation<input {...text} value={content.invitation.action} onChange={(event) => update({ invitation: { intro: content.invitation!.intro, action: event.target.value } })} /></label>
          </fieldset>}
        </section>
        <section className="deskPanel deskCaseSection formstack" id="guide-seo">
          <h2>URL et référencement</h2>
          <label>Slug<input dir="ltr" value={edition.slug} maxLength={90} readOnly={edition.locked}
            onChange={(event) => setEdition({ ...edition, slug: event.target.value })} /></label>
          {edition.slug && <p className="guidePath" dir="ltr">{guideUrl(language, edition.slug)}</p>}
          <label>Titre SEO facultatif<input {...text} value={content.seoTitle} onChange={(event) => update({ seoTitle: event.target.value })} /></label>
          <label>Description SEO<textarea {...text} rows={3} value={content.meta} onChange={(event) => update({ meta: event.target.value })} /></label>
        </section>
      </div>
      <aside className="deskPanel deskCaseSection guidePublish" id="guide-publication">
        <h2>Publication</h2>
        <p><strong>{languageNames[language]}</strong> · {edition.published ? "Publié" : edition.locked ? "Retiré" : "Brouillon"}</p>
        {edition.published && <p>La version en ligne reste visible pendant l’édition du brouillon.</p>}
        <div className="guideButtons">
          <button className="btn dark" disabled={pending || uploads > 0}>Enregistrer le brouillon</button>
          <button type="button" className="btn yellow" disabled={pending || uploads > 0} onClick={() => run("publish")}>Publier</button>
          {edition.version > 0 && <a className="textlink" target="_blank" rel="noopener" href={`/dashboard/guides/${id}/apercu/${language}/`}>Ouvrir l’aperçu privé ↗</a>}
          {edition.published && <button type="button" className="quiet" disabled={pending || uploads > 0} onClick={() => run("withdraw")}>Retirer la traduction</button>}
        </div>
        <p role={notice.error ? "alert" : "status"}>{notice.error || notice.message || (pending ? "Enregistrement…" : "")}</p>
      </aside>
    </form>
  </>;
}
