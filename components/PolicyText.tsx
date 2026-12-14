import { PublicLink } from "./PublicLink";
import { Fragment } from "react";

export function PolicyText({ text, email, phone }: { text: string; email: string; phone?: string | null }) {
  return <>{text.split(/(\{email\}|\{phone\})/).map((part, index) => (
    <Fragment key={index}>
      {part === "{email}" ? <PublicLink className="policyMail" href={`mailto:${email}`}><bdi dir="ltr">{email}</bdi></PublicLink>
        : part === "{phone}" ? phone ? <PublicLink className="policyMail" href={`tel:${phone}`}><bdi dir="ltr">{phone}</bdi></PublicLink> : <PublicLink className="policyMail" href={`mailto:${email}`}><bdi dir="ltr">{email}</bdi></PublicLink>
          : part}
    </Fragment>
  ))}</>;
}
