import { Fragment } from "react";

export function PolicyText({ text, email, phone }: { text: string; email: string; phone?: string | null }) {
  return <>{text.split(/(\{email\}|\{phone\})/).map((part, index) => (
    <Fragment key={index}>
      {part === "{email}" ? <a className="policyMail" href={`mailto:${email}`}><bdi dir="ltr">{email}</bdi></a>
        : part === "{phone}" ? phone ? <a className="policyMail" href={`tel:${phone}`}><bdi dir="ltr">{phone}</bdi></a> : <a className="policyMail" href={`mailto:${email}`}><bdi dir="ltr">{email}</bdi></a>
          : part}
    </Fragment>
  ))}</>;
}
