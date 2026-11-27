import { notFound } from "next/navigation";
import { staff, date } from "@/lib/dashboard";
import { statuses, dimText, range } from "@/lib/domain";
import { Transition, ContactDate } from "@/components/AdminActions";
export default async function Page({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { client } = await staff(),
    { reference } = await params;
  const r = await client
    .from("inquiries")
    .select(
      "*,inspiration_images(id),inquiry_events(previous_status,new_status,occurred_at),notification_outbox(state,attempts)",
    )
    .eq("reference", reference)
    .maybeSingle();
  if (r.error) throw r.error;
  if (!r.data) notFound();
  const q = r.data,
    s = q.snapshot;
  const label = (k: string) => statuses[k as keyof typeof statuses];
  return (
    <>
      <a href="/dashboard/demandes/">← Toutes les demandes</a>
      <p className="eyebrow">{q.reference}</p>
      <h1>{s.model || "Projet sur mesure"}</h1>
      <p>
        {label(q.status)} · {date(q.created_at)}
      </p>
      <dl className="facts">
        {Object.entries({
          WhatsApp: q.phone,
          Canal: q.channel,
          Langue: q.language.toUpperCase(),
          Source: q.source,
          "Page d’entrée": q.landing_path,
          Note: q.note || "—",
          ...(s.model
            ? {
                Matière: s.wood,
                Dimensions: Object.keys(s.dims).length
                  ? dimText(s.dims)
                  : "À préciser",
                Finition: s.finish,
                "Estimation enregistrée": range(s.price) + " · hors livraison",
                "Repère photographié":
                  dimText(s.reference.dims) +
                  " · " +
                  s.reference.finish +
                  " · " +
                  range(s.reference.price),
                Révision: s.revision,
                Duo: s.duoName || "—",
              }
            : { Dimensions: s.dimensions || "À préciser" }),
          "Acompte reçu le": q.deposit_received_at
            ? date(q.deposit_received_at)
            : "—",
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{String(v)}</dd>
          </div>
        ))}
      </dl>
      {(Array.isArray(q.inspiration_images)
        ? q.inspiration_images
        : [q.inspiration_images]
      )
        .filter(Boolean)
        .map((i: { id: string }) => (
          <a
            className="btn light"
            href={"/api/admin/image/?id=" + i.id}
            key={i.id}
            target="_blank"
            rel="noreferrer"
          >
            Ouvrir la photo privée ↗
          </a>
        ))}
      {!q.deposit_received_at && <ContactDate id={q.id} version={q.version} />}
      <p>
        <a
          className="btn light"
          href={"/dashboard/demandes/" + q.reference + "/devis/"}
        >
          Préparer le devis PDF
        </a>
      </p>
      <Transition id={q.id} version={q.version} status={q.status} />
      <section className="noteBlock">
        <h2>Historique</h2>
        {q.inquiry_events
          .sort((a: { occurred_at: string }, b: { occurred_at: string }) =>
            a.occurred_at.localeCompare(b.occurred_at),
          )
          .map((e: { new_status: string; occurred_at: string }) => (
            <p key={e.occurred_at}>
              {date(e.occurred_at)} · {label(e.new_status)}
            </p>
          ))}
        <p>
          Alerte e-mail ·{" "}
          {(Array.isArray(q.notification_outbox)
            ? q.notification_outbox[0]
            : q.notification_outbox
          )?.state === "envoyee"
            ? "envoyée"
            : "en attente"}
        </p>
      </section>
    </>
  );
}
