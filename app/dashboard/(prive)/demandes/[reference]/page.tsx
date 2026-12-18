import { notFound } from "next/navigation";
import { ArrowLeft, FileText, MessageCircle } from "lucide-react";
import { staff, date, deskInquiries } from "@/lib/dashboard";
import { statuses, dimText, range } from "@/lib/domain";
import { Transition, ContactDate } from "@/components/AdminActions";
import {
  DeskTitle,
  DeskStatus,
  RequestList,
  requestMeasurements,
} from "@/components/dashboard/Workshop";
import { WorkshopPhoto } from "@/components/dashboard/WorkshopPhoto";
import { offerCopy, startingOfferText } from "@/lib/starting-offer";
import { namedRoundMeasurements } from "@/lib/words";
import { caseDetails } from "@/lib/atelier";
import { AtelierDossier } from "@/components/dashboard/AtelierDossier";
import { atelierActivity } from "@/lib/atelier-workflow";
import { AtelierQuoteFollowUps } from "@/components/dashboard/AtelierQuoteFollowUps";
import { caseFinance } from "@/lib/atelier-orders";
import { AtelierFinance } from "@/components/dashboard/AtelierFinance";
import { EditAtelierCase } from "@/components/dashboard/EditAtelierCase";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ client, user }, { reference }, filters] = await Promise.all([
    staff(),
    params,
    searchParams,
  ]);
  const [result, list] = await Promise.all([
    client
      .from("inquiries")
      .select(
        "*,inspiration_images(id),inquiry_events(previous_status,new_status,occurred_at),notification_outbox(state,attempts)",
      )
      .eq("reference", reference)
      .maybeSingle(),
    deskInquiries(client, filters),
  ]);
  if (result.error) throw result.error;
  if (!result.data) notFound();
  const q = result.data;
  const [activity, directory, finance] = await Promise.all([
    atelierActivity(client, q.id),
    client.rpc("atelier_staff"),
    caseFinance(client,q.id,filters.paiements),
  ]);
  if (directory.error) throw directory.error;
  const details = caseDetails.safeParse(q.project_details);
  if (details.success) {
    const [people, siblings] = await Promise.all([
      client.rpc("atelier_staff"),
      client
        .from("inquiries")
        .select("reference,status,note")
        .eq("phone", q.phone)
        .neq("id", q.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);
    if (people.error) throw people.error;
    if (siblings.error) throw siblings.error;
    return (
      <AtelierDossier
        record={q}
        details={details.data}
        assignee={
          people.data?.find((p) => p.user_id === q.assigned_to)?.display_name ||
          "Membre historique / inactif"
        }
        siblings={siblings.data}
        activity={activity}
        staff={directory.data!}
        current={user.id}
        finance={finance}
      />
    );
  }
  const snapshot = q.snapshot;
  const model = q.model_id
    ? await client
        .from("models")
        .select("config")
        .eq("id", q.model_id)
        .maybeSingle()
    : null;
  if (model?.error) throw model.error;
  const cover = model?.data?.config.images[0];
  const navigation = list.params.toString();
  const back = `/dashboard/demandes/${navigation ? `?${navigation}` : ""}#demande-${q.reference}`;
  const quote = `/dashboard/demandes/${q.reference}/devis/${navigation ? `?${navigation}` : ""}`;
  const label = (status: string) => statuses[status as keyof typeof statuses];
  const estimate =
    snapshot.model && snapshot.price ? range(snapshot.price) : "Sur devis";
  const photos = Array.isArray(q.inspiration_images)
    ? q.inspiration_images
    : q.inspiration_images
      ? [q.inspiration_images]
      : [];
  return (
    <>
      <div className="deskCaseTop">
        <a className="deskBack" href={back}>
          <ArrowLeft size={17} aria-hidden="true" /> Retour aux demandes
        </a>
      </div>
      <div className="deskCaseLayout">
        <article className="deskCase facts">
          <div className="atelierCaseMain">
            <AtelierFinance inquiry={q.id} revision={q.version} status={q.status} data={finance} versions={activity.versions}/>
            <EditAtelierCase inquiry={q.id} revision={q.version} staff={directory.data!} details={{display_name:'',project_label:q.snapshot.model||'Projet historique',brief:q.note||'Projet historique — à préciser',dimensions:'',finish:'',base:'',country:'',city:'',internal_notes:'',language:q.language,assigned_to:q.assigned_to||''}}/>
            <AtelierQuoteFollowUps
              activity={activity}
              inquiry={q.id}
              reference={q.reference}
              phone={q.phone}
              contact={q.phone}
              project={q.snapshot.model || "Projet sur mesure"}
              staff={directory.data!}
              current={user.id}
            />
          </div>
          <div className="deskCaseHero">
            {cover && (
              <div className="deskCasePhoto">
                <WorkshopPhoto path={cover.path} alt={cover.alt} />
              </div>
            )}
            <div className="deskCaseIdentity">
              <DeskTitle
                eyebrow={q.reference}
                title={snapshot.model || "Projet sur mesure"}
              />
              <div className="deskCaseDimensions">
                {(snapshot.model &&
                snapshot.shape === "ronde" &&
                snapshot.deliveryDestination
                  ? namedRoundMeasurements(snapshot.dims, "fr")
                  : requestMeasurements(snapshot)) || "Cotes à préciser"}
              </div>
              <div className="deskCaseMeta">
                <DeskStatus status={q.status} converted={!!finance.order}/>
                <time dateTime={q.created_at}>{date(q.created_at)}</time>
              </div>
            </div>
          </div>
          <section
            className="deskPanel deskCaseSection"
            aria-labelledby="demande-client"
          >
            <h2 id="demande-client">
              {snapshot.model ? "Demande du client" : "Brief du client"}
            </h2>
            {q.note && (
              <p className="deskBrief" dir="auto">
                {q.note}
              </p>
            )}
            {!q.note && !snapshot.model && (
              <p>Aucun message joint à cette demande.</p>
            )}
            <div className="deskContactGrid">
              {snapshot.model && (
                <div>
                  <h3>Configuration</h3>
                  <dl className="deskFacts">
                    <div>
                      <dt>Finition</dt>
                      <dd dir="auto">{snapshot.finish}</dd>
                    </div>
                    <div>
                      <dt>Matière</dt>
                      <dd dir="auto">{snapshot.wood}</dd>
                    </div>
                    {snapshot.baseMaterial && (
                      <div>
                        <dt>Piètement</dt>
                        <dd>{offerCopy.fr[snapshot.baseMaterial]}</dd>
                      </div>
                    )}
                    {snapshot.deliveryDestination && (
                      <div>
                        <dt>{offerCopy.fr.destination}</dt>
                        <dd>{offerCopy.fr[snapshot.deliveryDestination]}</dd>
                      </div>
                    )}
                    {snapshot.duoName && (
                      <div>
                        <dt>Pièce associée</dt>
                        <dd dir="auto">{snapshot.duoName}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
              <div>
                <h3>Coordonnées</h3>
                <dl className="deskFacts">
                  <div>
                    <dt>WhatsApp</dt>
                    <dd>
                      <bdi>{q.phone}</bdi>
                    </dd>
                  </div>
                  <div>
                    <dt>Langue</dt>
                    <dd>{q.language.toUpperCase()}</dd>
                  </div>
                </dl>
                <div className="deskActions">
                  <a
                    className="btn light"
                    href={"https://wa.me/" + q.phone.replace(/\D/g, "")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={17} aria-hidden="true" /> Ouvrir
                    WhatsApp ↗
                  </a>
                  {photos.map(({ id }) => (
                    <a
                      className="btn light"
                      href={"/api/admin/image/?id=" + id}
                      key={id}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ouvrir la photo privée ↗
                    </a>
                  ))}
                  {!q.deposit_received_at && (
                    <ContactDate id={q.id} version={q.version} />
                  )}
                </div>
              </div>
            </div>
          </section>
          <div className="deskMoney">
            <section className="deskPanel deskCaseSection">
              <h2>Estimation vue par le client</h2>
              <div className="deskEstimate">
                <p>
                  {snapshot.model && snapshot.baseMaterial ? (
                    <strong>
                      {startingOfferText(
                        "fr",
                        snapshot.startingPriceCents,
                        snapshot.deliveryDestination,
                      )}
                    </strong>
                  ) : (
                    <>
                      <strong>{estimate}</strong> ·{" "}
                      <bdi>{snapshot.deliveryLabel ?? "hors livraison"}</bdi>
                    </>
                  )}
                </p>
              </div>
              {snapshot.model && snapshot.price?.demo && (
                <p>Tarif de démonstration</p>
              )}
            </section>
            <section className="deskPanel deskCaseSection deskQuoteAction">
              <h2>Montants convenus</h2>
              <p>
                {snapshot.model && snapshot.startingPriceCents != null
                  ? "Le prix de départ inclut la livraison. Pour le devis, saisissez uniquement les montants convenus avec le client."
                  : "Renseignez le prix de la table et les frais de livraison séparément, en MAD, dans le devis."}
              </p>
            </section>
          </div>
          <section className="deskPanel deskCaseSection">
            <h2>Suivi du dossier</h2>
            {q.deposit_received_at && !finance.order && (
              <p>Acompte historique — à rapprocher · {date(q.deposit_received_at)}</p>
            )}
            {!finance.acceptance && <Transition id={q.id} version={q.version} status={q.status} onlyClose />}
            <details className="deskHistory">
              <summary>Historique et origine</summary>
              <dl className="deskFacts">
                <div>
                  <dt>Canal</dt>
                  <dd>{q.channel}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd>{q.source}</dd>
                </div>
                <div>
                  <dt>Page d’entrée</dt>
                  <dd>{q.landing_path}</dd>
                </div>
                {snapshot.model && snapshot.reference && (
                  <>
                    <div>
                      <dt>Repère photographié</dt>
                      <dd>
                        {dimText(snapshot.reference.dims)} ·{" "}
                        {snapshot.reference.finish}
                        {!snapshot.baseMaterial && (
                          <> · {range(snapshot.reference.price)}</>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>Révision</dt>
                      <dd>{snapshot.revision}</dd>
                    </div>
                  </>
                )}
              </dl>
              {q.inquiry_events
                .slice()
                .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at))
                .map((event) => (
                  <p key={event.occurred_at}>
                    {date(event.occurred_at)} · {label(event.new_status)}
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
            </details>
          </section>
        </article>
        <aside
          className="deskCaseList deskPanel"
          aria-label="Parcourir les demandes"
        >
          <div className="deskPanelHead">
            <h2>Demandes</h2>
          </div>
          <RequestList
            rows={
              list.rows.some((row) => row.reference === q.reference)
                ? list.rows
                : [q, ...list.rows]
            }
            selected={q.reference}
            query={navigation}
          />
        </aside>
      </div>
    </>
  );
}
