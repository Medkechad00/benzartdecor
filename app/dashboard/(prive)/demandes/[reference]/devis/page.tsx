import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { live, settings } from "@/lib/db";
import { measurements, finishName, words } from "@/lib/words";
import type { Language } from "@/lib/languages";
import labels from "@/lib/nav-copy.json";
import { PrintableQuote } from "@/components/PrintableQuote";
export default async function Page({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { client } = await staff(),
    { reference } = await params;
  const [r, s] = await Promise.all([
    client
      .from("inquiries")
      .select("snapshot,language")
      .eq("reference", reference)
      .maybeSingle(),
    settings(),
  ]);
  if (r.error) throw r.error;
  if (!r.data) notFound();
  const lang: Language = r.data.language ?? "fr";
  const v = r.data.snapshot,
    selection = v.model
      ? [
          v.labels?.wood ?? (lang === "fr" ? v.wood : words[lang].walnut),
          v.labels?.finish ?? finishName(v.finish, lang),
          Object.keys(v.dims).length ? measurements(v.dims, lang) : null,
          v.duoName
            ? { fr: "Avec ", en: "With ", ar: "مع " }[lang] + v.duoName
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : v.dimensions || labels[lang].project;
  return (
    <PrintableQuote
      lang={lang}
      reference={reference}
      model={v.model || labels[lang].project}
      selection={selection}
      email={s.email}
      date={new Intl.DateTimeFormat(lang, {
        dateStyle: "long",
        timeZone: "Africa/Casablanca",
      }).format(new Date())}
      demo={!live}
    />
  );
}
