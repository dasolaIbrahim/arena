import type { Metadata } from "next";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { Icon } from "@arena/ui-web";
import s from "./hub.module.css";

// The hub (owner, 22 Dec 2026, 11:52: "consolidate into one link … create a page like the one i attched, and add the
// links to each of the cards representing the users, upon click the link should open in a new tab"). The root of
// arena-design-system.netlify.app: one card per audience, each the one link for it. The phone app lives under /phone
// on the same site (scripts/build-design-site.mjs), the owner's web dashboard under /m.
// Players start fresh (owner, 13:11: "this flow should start from the very begining, fresh user, walkthrough screen then
// onboarding flow"): ?fresh clears the saved state once, so the walkthrough and sign-up come first.
export const metadata: Metadata = {
  title: "ARENA · Prototypes",
  robots: { index: false, follow: false },
};

const t = en.hub;

type Door = { key: string; href: string; shot: string; alt: string; kind: "phone" | "web"; who: string; what: string; line: string };

const DOORS: Door[] = [
  { key: "players", href: "/phone/?fresh=1", shot: "/hub/players.jpg", alt: "The walkthrough's first scene", kind: "phone", ...t.players },
  { key: "owner-phone", href: "/phone/today", shot: "/hub/merchant-phone.jpg", alt: "The arena owner's Today", kind: "phone", ...t.ownerPhone },
  { key: "owner-web", href: "/m/", shot: "/hub/merchant-web.jpg", alt: "The owner's web dashboard", kind: "web", ...t.ownerWeb },
  // Owner, 12:46: "add 2 more cards for website and coming soon page .. and one empty card to balance the layout";
  // 12:48: "stick with the size of the current cards".
  { key: "website", href: "/website/", shot: "/hub/website.jpg", alt: "The ARENA website", kind: "web", ...t.website },
  { key: "coming-soon", href: "/coming-soon/", shot: "/hub/coming-soon.jpg", alt: "The coming-soon page", kind: "web", ...t.comingSoon },
];

export default function Hub() {
  return (
    <main className={s.page}>
      <svg className={s.lines} viewBox="0 0 800 800" aria-hidden focusable="false">
        <line x1="400" y1="0" x2="400" y2="800" />
        <circle cx="400" cy="400" r="190" />
        <circle cx="400" cy="400" r="5" className={s.spot} />
      </svg>

      <header className={s.hero}>
        <Logo size={28} className={s.logo} />
        <h1 className={s.title}>{t.title}</h1>
        <p className={s.line}>{t.line}</p>
      </header>

      <ul className={s.doors}>
        {DOORS.map((d, i) => (
          <li key={d.key} className={s.item} style={{ animationDelay: `${120 + i * 80}ms` }}>
            <a className={s.door} href={d.href} target="_blank" rel="noopener" aria-label={`${d.who}, ${d.what}: ${d.line} (${t.newTab})`}>
              <div className={s.stage} data-kind={d.kind}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images */}
                <img className={s.shot} src={d.shot} alt={d.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              </div>
              <div className={s.body}>
                <span className={s.what}>{d.what}</span>
                <span className={s.who}>
                  {d.who}
                  <Icon name="open" size={20} className={s.open} />
                </span>
                <span className={s.blurb}>{d.line}</span>
              </div>
              <span className={s.bar} aria-hidden>
                <span className={s.barLive} />
              </span>
            </a>
          </li>
        ))}
        {/* The empty sixth card: it only balances the two rows of three, so it carries a pitch drawn in court lines and
            nothing to read or press. Hidden in one column. */}
        <li className={s.blank} aria-hidden style={{ animationDelay: `${120 + DOORS.length * 80}ms` }}>
          <svg className={s.pitch} viewBox="0 0 200 128" focusable="false">
            <rect x="1" y="1" width="198" height="126" rx="6" />
            <line x1="100" y1="1" x2="100" y2="127" />
            <circle cx="100" cy="64" r="20" />
            <circle cx="100" cy="64" r="2" className={s.pitchSpot} />
            <rect x="1" y="34" width="28" height="60" />
            <rect x="171" y="34" width="28" height="60" />
          </svg>
        </li>
      </ul>

      <footer className={s.foot}>
        <a className={s.footLink} href="/design-system/" target="_blank" rel="noopener">
          {t.designSystem}
          <Icon name="open" size={16} />
        </a>
      </footer>
    </main>
  );
}
