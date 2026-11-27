"use client";
import { useState } from "react";
import { money } from "@/lib/domain";
export function PrintableQuote({
  reference,
  model,
  selection,
  email,
  date,
  demo,
}: {
  reference: string;
  model: string;
  selection: string;
  email: string;
  date: string;
  demo: boolean;
}) {
  const [amount, setAmount] = useState(""),
    [delivery, setDelivery] = useState(""),
    [schedule, setSchedule] = useState(""),
    [detail, setDetail] = useState(selection);
  const cents = (v: string) => Math.round(Number(v) * 100),
    total = cents(amount) + cents(delivery),
    valid = amount !== "" && delivery !== "" && total > 0;
  return (
    <>
      <div className="quoteControls">
        <h1>Préparer le devis PDF</h1>
        <p>
          Renseignez les montants convenus. Enregistrez le PDF dans la fenêtre
          d’impression, puis marquez le devis envoyé après sa transmission au
          client.
        </p>
        <form
          className="formstack"
          onSubmit={(e) => {
            e.preventDefault();
            window.print();
          }}
        >
          <label>
            Désignation et précisions
            <textarea
              value={detail}
              maxLength={480}
              required
              onChange={(e) => setDetail(e.target.value)}
            />
          </label>
          <div className="measureGrid">
            <label>
              Prix convenu de la table (DH)
              <input
                type="number"
                required
                min="0.01"
                max="10000000"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label>
              Frais de livraison (DH)
              <input
                type="number"
                required
                min="0"
                max="1000000"
                step="0.01"
                value={delivery}
                onChange={(e) => setDelivery(e.target.value)}
              />
            </label>
          </div>
          <label>
            Destination et délai convenus
            <input
              required
              maxLength={240}
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
            />
          </label>
          <button className="btn yellow">Imprimer ou enregistrer en PDF</button>
        </form>
      </div>
      <article className="quotePaper">
        <header>
          <strong>BENZART DECOR</strong>
          <span>{date}</span>
        </header>
        <h2>{demo ? "Devis de démonstration" : "Devis"}</h2>
        <p>Référence {reference}</p>
        <section>
          <h3>Vendeur</h3>
          <p>
            Mehdi Elmoudden · Auto-entrepreneur
            <br />
            Benzart Decor · Route de l’Ourika, km 10, Marrakech
            <br />
            {email}
          </p>
        </section>
        <section>
          <h3>{model}</h3>
          <p>{detail}</p>
        </section>
        <dl>
          {[
            [
              "Table sur mesure",
              amount ? money(cents(amount)) + " DH" : "À renseigner",
            ],
            [
              "Livraison",
              delivery !== "" ? money(cents(delivery)) + " DH" : "À renseigner",
            ],
            ["Total", valid ? money(total) + " DH" : "À renseigner"],
            [
              "Acompte de 50 %",
              valid ? money(Math.round(total / 2)) + " DH" : "À renseigner",
            ],
            [
              "Solde avant livraison",
              valid
                ? money(total - Math.round(total / 2)) + " DH"
                : "À renseigner",
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>
          {schedule ||
            "Destination et délai à convenir avant validation du devis."}
        </p>
      </article>
    </>
  );
}
