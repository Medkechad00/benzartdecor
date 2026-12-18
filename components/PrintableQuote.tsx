import { quoteAmounts, type QuoteFields, type QuotePaper } from "@/lib/quote";
const amountFormatters = new Map<QuotePaper["lang"], Intl.NumberFormat>();
function amountFormatter(lang: QuotePaper["lang"]) {
  let formatter = amountFormatters.get(lang);
  if (!formatter) {
    formatter = new Intl.NumberFormat(lang);
    amountFormatters.set(lang, formatter);
  }
  return formatter;
}

export function PrintableQuote({
  paper,
  fields,
  date,
  version,
}: {
  paper: QuotePaper;
  fields: QuoteFields;
  date: string;
  version?: number;
}) {
  const { lang, labels: t } = paper;
  const prose = (value: string) =>
    lang !== "ar"
      ? value
      : value
          .split(
            /([0-9٠-٩]+(?:[.,٬٫][0-9٠-٩]+)*(?:\s*×\s*[0-9٠-٩]+)*(?:\s?(?:%|٪|MAD))?)/g,
          )
          .map((part, index) =>
            index % 2 ? (
              <bdi dir="ltr" key={index}>
                {part}
              </bdi>
            ) : (
              part
            ),
          );
  const money = (cents: number | null) =>
    cents === null ? t[9] : amountFormatter(lang).format(cents / 100) + " MAD";
  const { tableCents, deliveryCents } = fields;
  const { total, deposit, balance } =
    paper.frozenAmounts ??
    quoteAmounts(fields, paper.depositBasisPoints, paper.depositTerms);
  return (
    <article
      className="quotePaper"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <header>
        <strong>BENZART DECOR</strong>
        <span>
          {version && (
            <>
              <bdi>V{version}</bdi> ·{" "}
            </>
          )}
          {date}
        </span>
      </header>
      <h2>{paper.demo ? t[0] : t[1]}</h2>
      <p>
        {t[2]} <bdi>{paper.reference}</bdi>
      </p>
      <section>
        <h3>{t[3]}</h3>
        <p>
          {paper.seller}
          <br />
          {paper.address}
          <br />
          <bdi>{paper.email}</bdi>
        </p>
      </section>
      <section>
        <h3>
          <bdi>{paper.model}</bdi>
        </h3>
      {paper.configuration && !fields.detail.includes(paper.configuration) && <p dir="auto">{prose(paper.configuration)}</p>}
        <p dir="auto">{prose(fields.detail)}</p>
        {paper.recordedEstimate && (
          <p>
            {paper.estimateLabel} · {prose(paper.recordedEstimate)}
          </p>
        )}
      </section>
      <dl>
        {[
          [t[4], tableCents],
          [t[5], deliveryCents],
          [t[6], total],
          [t[7], deposit],
          [t[8], balance],
        ].map(([label, cents], index) => (
          <div key={index}>
            <dt>{prose(String(label))}</dt>
            <dd>
              {cents === null ? (
                t[9]
              ) : (
                <bdi dir="ltr">{money(cents as number)}</bdi>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p dir="auto">{fields.schedule || t[10]}</p>
    </article>
  );
}
