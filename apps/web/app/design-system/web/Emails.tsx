// Emails, for Floodlight's web components page (owner, 23 Dec 2026, 01:32: "the last card should me imail templates, for
// all email templates scenerios"). The blocks every ARENA email is built from (apps/web/features/emails/kit.ts) beside one
// email drawn with them. Every email, one after the other, is on /emails/, the hub's ninth card. Spec: docs/screens/emails.md.
import { Icon } from "@arena/ui-web";
import { buildCatalog, ORIGIN } from "@/features/emails/catalog";
import { EmailHead } from "@/features/emails/EmailHead";
import { EmailView } from "@/features/emails/EmailView";
import { Section } from "../../kitchen-sink/Section";
import s from "./emails.module.css";

const BLOCKS: readonly (readonly [string, string])[] = [
  ["Header", "The lockup on the panel, 28 tall, as a PNG (Gmail drops SVG)"],
  ["Headline", "Sora ExtraBold capitals at 24, six words at most"],
  ["Text, note and facts", "17 to read, 14 for the line under it, dots between facts"],
  ["Steps", "A short sequence on a raised block, hairlines between"],
  ["Ticket", "The matchday ticket on Night: the time big, the facts, the code"],
  ["Rows", "Label and value on a raised block, the total set bigger"],
  ["Card", "The shared thing's own card, 1200 × 630, linked to its page"],
  ["Button", "The one Signal action, full width on a phone"],
  ["Footer", "The two-tone foot, the app tile, why it came, where to ask"],
];

export function EmailsWeb() {
  const entry = buildCatalog().find((e) => e.id === "booked");
  return (
    <Section id="emails" title="Emails" note="Every email ARENA sends, from one kit · 600 px, tables and inline styles, dark">
      <div className={s.grid}>
        <div className={s.side}>
          <ul className={s.blocks}>
            {BLOCKS.map(([name, line]) => (
              <li key={name} className={s.block}>
                <span className="t-label">{name}</span>
                <span className={`t-caption ${s.line}`}>{line}</span>
              </li>
            ))}
          </ul>
          <a className={s.open} href="/emails/" target="_blank" rel="noopener noreferrer">
            <span className="t-button">See every email</span>
            <Icon name="open" size={20} />
            <span className={s.vh}> (opens in a new tab)</span>
          </a>
        </div>
        {entry && (
          <div className={s.specimen}>
            <EmailView id={`ds-${entry.id}`} name={entry.name} html={entry.email.html} origin={ORIGIN}>
              <EmailHead entry={{ ...entry, id: `ds-${entry.id}` }} />
            </EmailView>
          </div>
        )}
      </div>
    </Section>
  );
}
