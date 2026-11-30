"use client";
import { useState } from "react";
import type { Language } from "@/lib/languages";
const copy = {
  fr: [
    "Devis de démonstration",
    "Devis",
    "Référence",
    "Vendeur",
    "Table sur mesure",
    "Livraison",
    "Total",
    "Acompte de 50 %",
    "Solde avant livraison",
    "À renseigner",
    "Destination et délai à convenir avant validation du devis.",
    "Auto-entrepreneur",
  ],
  en: [
    "Demonstration quote",
    "Quotation",
    "Reference",
    "Seller",
    "Custom table",
    "Delivery",
    "Total",
    "50% deposit",
    "Balance before delivery",
    "To be completed",
    "Agree the destination and delivery time before accepting the quote.",
    "Sole trader",
  ],
  ar: [
    "عرض سعر تجريبي",
    "عرض السعر",
    "المرجع",
    "البائع",
    "طاولة حسب الطلب",
    "التوصيل",
    "المجموع",
    "عربون بنسبة 50٪",
    "الرصيد قبل التسليم",
    "يُستكمل لاحقاً",
    "نتفق على الوجهة والمهلة قبل تأكيد عرض السعر.",
    "مقاول ذاتي",
  ],
};
export function PrintableQuote({
  lang,
  reference,
  model,
  selection,
  email,
  date,
  demo,
}: {
  lang: Language;
  reference: string;
  model: string;
  selection: string;
  email: string;
  date: string;
  demo: boolean;
}) {
  const t = copy[lang];
  const money = (cents: number) =>
    new Intl.NumberFormat(lang).format(cents / 100);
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
      <article
        className="quotePaper"
        lang={lang}
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        <header>
          <strong>BENZART DECOR</strong>
          <span>{date}</span>
        </header>
        <h2>{demo ? t[0] : t[1]}</h2>
        <p>
          {t[2]} <bdi>{reference}</bdi>
        </p>
        <section>
          <h3>{t[3]}</h3>
          <p>
            Mehdi Elmoudden · {t[11]}
            <br />
            Benzart Decor · Route de l’Ourika, km 10, Marrakech
            <br />
            <bdi>{email}</bdi>
          </p>
        </section>
        <section>
          <h3>{model}</h3>
          <p>{detail}</p>
        </section>
        <dl>
          {[
            [t[4], amount ? money(cents(amount)) + " MAD" : t[9]],
            [t[5], delivery !== "" ? money(cents(delivery)) + " MAD" : t[9]],
            [t[6], valid ? money(total) + " MAD" : t[9]],
            [t[7], valid ? money(Math.round(total / 2)) + " MAD" : t[9]],
            [
              t[8],
              valid ? money(total - Math.round(total / 2)) + " MAD" : t[9],
            ],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>{schedule || t[10]}</p>
      </article>
    </>
  );
}
