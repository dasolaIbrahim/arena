import type { Metadata } from "next";
import Link from "next/link";
import { emails as E, en } from "@arena/copy";
import { buildCatalog, GROUPS, ORIGIN } from "@/features/emails/catalog";
import { EmailHead } from "@/features/emails/EmailHead";
import { EmailView } from "@/features/emails/EmailView";
import { GroupIndex } from "@/features/emails/GroupIndex";
import s from "@/features/emails/emails.module.css";

// Every email ARENA sends, one after the other, in groups (owner, 23 Dec 2026, 01:32: "the last card should me imail
// templates, for all email templates scenerios ... when you click and opens in a new tab we should see the templates one
// after the other"). The spec is docs/screens/emails.md; the templates are apps/web/features/emails/.
export const metadata: Metadata = {
  title: `ARENA · ${en.hub.emails.who}`,
  robots: { index: false, follow: false },
};

const P = E.page;

export default function EmailsPage() {
  // Built here, on the server, so the dates and amounts are fixed when the site is exported (as the push prototype).
  const all = buildCatalog();
  const groups = GROUPS.map((g) => ({ id: g, ...P.groups[g], entries: all.filter((e) => e.group === g) }));

  return (
    <main className={s.page}>
      <div className={s.grid}>
        <header className={s.rail}>
          <Link href="/hub/" className={s.back}>‹ {P.back}</Link>
          <h1 className={s.title}>{P.title}</h1>
          <p className={s.lede}>{P.line}</p>
          <GroupIndex label={P.index} groups={groups.map((g) => ({ id: g.id, title: g.title, count: g.entries.length }))} />
          <p className={s.note}>{P.note}</p>
        </header>

        <div className={s.stream}>
          {groups.map((g) => (
            <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-title`}>
              <div className={s.groupHead}>
                <h2 id={`${g.id}-title`} className={s.groupTitle}>{g.title}</h2>
                <p className={s.groupLine}>{P.count(g.entries.length)}</p>
              </div>
              {g.entries.map((e) => (
                <EmailView key={e.id} id={e.id} name={e.name} html={e.email.html} origin={ORIGIN}>
                  <EmailHead entry={e} />
                </EmailView>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
