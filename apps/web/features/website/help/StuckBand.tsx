// The band at the foot of the help pages: talk to a person. One action, in Chalk (the Signal button is the page's one main
// action, and a help page has none). On Night for a guide, a step up in tone on the index.
import Link from "next/link";
import { LabelRoll } from "@/features/site/motion";
import { cx } from "@arena/ui-web";
import c from "./help.module.css";

export type BandAction = { label: string; href: string };

export function StuckBand({ id, headline, line, actions, tone = "night" }: {
  id?: string; headline: string; line?: string; actions: readonly BandAction[]; tone?: "night" | "raised";
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cx(c.band, tone === "night" && c.bandNight)}>
      <div className={c.bandText}>
        <h2 id={id ? `${id}-title` : undefined} className={c.sectionTitle}>{headline}</h2>
        {line && <p className={c.bandLine}>{line}</p>}
      </div>
      <div className={c.actions}>
        {actions.map((a) =>
          a.href.startsWith("/") ? (
            <Link key={a.label} href={a.href} className={c.pill}><LabelRoll>{a.label}</LabelRoll></Link>
          ) : (
            <a key={a.label} href={a.href} className={c.pill}><LabelRoll>{a.label}</LabelRoll></a>
          ),
        )}
      </div>
    </section>
  );
}
