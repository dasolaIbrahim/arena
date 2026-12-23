// The quiet header over an email, on /emails/ and in Floodlight: its name, who gets it, when it is sent, the subject and the
// preview text the inbox shows under it.
import { emails } from "@arena/copy";
import type { Entry } from "./catalog";
import s from "./emails.module.css";

const P = emails.page;

export function EmailHead({ entry: e }: { entry: Entry }) {
  return (
    <>
      <h3 id={`${e.id}-name`} className={s.name}>{e.name}</h3>
      <dl className={s.meta}>
        <dt>{P.to}</dt>
        <dd>{e.to}</dd>
        <dt>{P.when}</dt>
        <dd>{e.when}</dd>
        <dt>{P.subject}</dt>
        <dd className={s.subject}>{e.email.subject}</dd>
        <dt>{P.preview}</dt>
        <dd>{e.email.preview}</dd>
      </dl>
    </>
  );
}
