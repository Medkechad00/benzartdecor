import { quoteAmounts, type QuoteFields, type QuotePaper } from "@/lib/quote";

export function PrintableQuote({ paper, fields, date, version }: {
  paper: QuotePaper; fields: QuoteFields; date: string; version?: number;
}) {
  const { lang, labels: t } = paper;
  const money = (cents: number | null) => cents === null ? t[9]
    : new Intl.NumberFormat(lang).format(cents / 100) + " MAD";
  const { tableCents, deliveryCents } = fields;
  const { total, deposit, balance } = quoteAmounts(fields, paper.depositBasisPoints);
  return <article className="quotePaper" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
    <header>
      <strong>BENZART DECOR</strong>
      <span>{version && <><bdi>V{version}</bdi> · </>}{date}</span>
    </header>
    <h2>{paper.demo ? t[0] : t[1]}</h2>
    <p>{t[2]} <bdi>{paper.reference}</bdi></p>
    <section>
      <h3>{t[3]}</h3>
      <p>{paper.seller}<br />{paper.address}<br /><bdi>{paper.email}</bdi></p>
    </section>
    <section>
      <h3>{paper.model}</h3>
      <p dir="auto">{fields.detail}</p>
      {paper.recordedEstimate && <p>{paper.estimateLabel} · {paper.recordedEstimate}</p>}
    </section>
    <dl>
      {[
        [t[4], tableCents], [t[5], deliveryCents], [t[6], total], [t[7], deposit],
        [t[8], balance],
      ].map(([label, cents], index) => <div key={index}>
        <dt>{label}</dt><dd>{money(cents as number | null)}</dd>
      </div>)}
    </dl>
    <p dir="auto">{fields.schedule || t[10]}</p>
  </article>;
}
