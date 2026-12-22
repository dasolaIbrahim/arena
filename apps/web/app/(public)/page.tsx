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
// onboarding flow"): ?fresh clears the saved state once, so the walkthrough and sign-up come first. Owners start fresh too
// (13:16: "the merchant onboarding flow for both mobile and web is no where to be found"): sign-up, then the first arena.
export const metadata: Metadata = {
  title: "ARENA · Prototypes",
  robots: { index: false, follow: false },
};

const t = en.hub;

type Words = { who: string; what: string; line: string };
type Door = Words & ({ key: string; empty?: false; href: string; shot: string; kind: "phone" | "web" } | { key: string; empty: true });

// Two rows of three (owner, 22 Dec 19:13: "add admin portal to this and an empty card for the website... 3 card on a row").
// 12:46: "add 2 more cards for website and coming soon page"; 12:48: "stick with the size of the current cards".
// 13:42: "delete the public site for now": /website/ is off (features/site keeps its sections, which coming soon shares);
// its card stays as the empty one until the public site comes back.
const DOORS: Door[] = [
  { key: "players", href: "/phone/?fresh=1", shot: "/hub/players.jpg", kind: "phone", ...t.players },
  { key: "owner-phone", href: "/phone/become-a-merchant?fresh=1", shot: "/hub/merchant-phone.jpg", kind: "phone", ...t.ownerPhone },
  { key: "owner-web", href: "/m/start/?fresh=1", shot: "/hub/merchant-web.jpg", kind: "web", ...t.ownerWeb },
  { key: "admin", href: "/admin/?fresh=1", shot: "/hub/admin.jpg", kind: "web", ...t.admin },
  { key: "website", empty: true, ...t.website },
  { key: "coming-soon", href: "/coming-soon/", shot: "/hub/coming-soon.jpg", kind: "web", ...t.comingSoon },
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
            {d.empty ? (
              <div className={s.door} data-empty>
                <div className={s.stage}>
                  <svg className={s.emptyLines} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
                    <line x1="200" y1="0" x2="200" y2="300" />
                    <circle cx="200" cy="150" r="72" />
                    <circle cx="200" cy="150" r="3" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <div className={s.body}>
                  <span className={s.what}>{d.what}</span>
                  <span className={s.who}>{d.who}</span>
                  <span className={s.blurb}>{d.line}</span>
                </div>
                <span className={s.bar} aria-hidden>
                  <span className={s.barLive} />
                </span>
              </div>
            ) : (
            <a className={s.door} href={d.href} target="_blank" rel="noopener">
              <div className={s.stage} data-kind={d.kind}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images */}
                <img className={s.shot} src={d.shot} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              </div>
              <div className={s.body}>
                <span className={s.what}>{d.what}</span>
                <span className={s.who}>
                  {d.who}
                  <Icon name="open" size={20} className={s.open} />
                </span>
                <span className={s.blurb}>{d.line}</span>
                <span className={s.vh}> ({t.newTab})</span>
              </div>
              <span className={s.bar} aria-hidden>
                <span className={s.barLive} />
              </span>
            </a>
            )}
          </li>
        ))}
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
