import copy from "@/lib/component-review-copy.json";
import type { Settings } from "@/lib/db";
import type { Language } from "@/lib/languages";

export function ContactReview({
  lang,
  settings,
}: {
  lang: Language;
  settings: Settings;
}) {
  const t = copy[lang];
  const phone = settings.whatsapp;
  const displayed = phone?.replace(
    /^(\+212)(\d{3})(\d{3})(\d{3})$/,
    "$1 $2 $3 $4",
  );

  return (
    <section className="reviewContact">
      <h2>{t.talkTitle}</h2>
      {phone && (
        <p className="reviewContactPhone">
          <bdi dir="ltr">{displayed}</bdi>
        </p>
      )}
      <ul>
        {phone && (
          <li className="reviewContactActions">
            <a href={"https://wa.me/" + phone.slice(1)}>{t.whatsappLabel}</a>
            <a href={"tel:" + phone}>{t.callLabel}</a>
          </li>
        )}
        <li>
          <a
            href={"mailto:" + settings.email}
            aria-label={t.emailLabel + " · " + settings.email}
          >
            <bdi dir="ltr">{settings.email}</bdi>
          </a>
        </li>
        {settings.instagram && (
          <li>
            <a href={settings.instagram} lang="en" dir="ltr">
              Instagram
            </a>
          </li>
        )}
        {settings.pinterest && (
          <li>
            <a href={settings.pinterest} lang="en" dir="ltr">
              Pinterest
            </a>
          </li>
        )}
      </ul>
    </section>
  );
}
