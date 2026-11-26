import { notFound } from "next/navigation";
import { staff } from "@/lib/dashboard";
import { live, settings } from "@/lib/db";
import { dimText } from "@/lib/domain";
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
      .select("snapshot")
      .eq("reference", reference)
      .maybeSingle(),
    settings(),
  ]);
  if (r.error) throw r.error;
  if (!r.data) notFound();
  const v = r.data.snapshot,
    selection = v.model
      ? [
          v.wood,
          v.finish,
          Object.keys(v.dims).length ? dimText(v.dims) : null,
          v.duoName ? "Avec " + v.duoName : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : v.dimensions || "Table en noyer sur mesure";
  return (
    <PrintableQuote
      reference={reference}
      model={v.model || "Projet sur mesure"}
      selection={selection}
      email={s.email}
      date={new Intl.DateTimeFormat("fr-MA", {
        dateStyle: "long",
        timeZone: "Africa/Casablanca",
      }).format(new Date())}
      demo={!live}
    />
  );
}
