import type { Metadata } from "next";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { Icon, ScrollCue } from "@arena/ui-web";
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
// A card with an href is a link that opens in a new tab; without one it is a plain card that does nothing (the website, while it is in
// design). Without a shot it shows the pitch drawing. So when /website/ ships, the lead adds href: "/website/" and, later, a shot.
type Door = Words & { key: string; empty?: false; href?: string; shot?: string; kind?: "phone" | "web" };
type EmptyDoor = { key: string; empty: true };

// Three rows of three (owner, 22 Dec 19:13: "add admin portal to this and an empty card for the website... 3 card on a row").
// 12:46: "add 2 more cards for website and coming soon page"; 12:48: "stick with the size of the current cards".
// 13:42: "delete the public site for now": /website/ is off (features/site keeps its sections, which coming soon shares).
// 23 Dec: "this page is supposed to be a 3 card per row.. add the push notification prototype to the last card": the push prototype (/push).
// 23 Dec: "add one more row ... website card should come before coming soon page, the last 2 empty cards one should contain the design
// system and the last one should be left empty for now": Website (no link yet) before Coming soon, the design system eighth, the ninth empty.
const DOORS: (Door | EmptyDoor)[] = [
  { key: "players", href: "/phone/?fresh=1", shot: "/hub/players.jpg", kind: "phone", ...t.players },
  { key: "owner-phone", href: "/phone/become-a-merchant?fresh=1", shot: "/hub/merchant-phone.jpg", kind: "phone", ...t.ownerPhone },
  { key: "owner-web", href: "/m/start/?fresh=1", shot: "/hub/merchant-web.jpg", kind: "web", ...t.ownerWeb },
  { key: "admin", href: "/admin/?fresh=1", shot: "/hub/admin.jpg", kind: "web", ...t.admin },
  { key: "website", href: undefined, shot: undefined, ...t.website },
  { key: "coming-soon", href: "/coming-soon/", shot: "/hub/coming-soon.jpg", kind: "web", ...t.comingSoon },
  { key: "push", href: "/push/", shot: "/hub/push.jpg", kind: "web", ...t.push },
  { key: "design-system", href: "/design-system/", shot: "/hub/design-system.jpg", kind: "web", ...t.designSystem },
  { key: "empty", empty: true },
];

// The pitch drawing: the empty card's picture (and the Website card's, until it has a shot). Decorative.
function Pitch() {
  return (
    <svg className={s.emptyLines} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <line x1="200" y1="0" x2="200" y2="300" />
      <circle cx="200" cy="150" r="72" />
      <circle cx="200" cy="150" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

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
        {DOORS.map((d, i) => {
          const delay = { animationDelay: `${120 + i * 80}ms` };
          // The empty card: a pitch and nothing else. Hidden from screen readers (nothing to say) and from the narrow layouts.
          if (d.empty) {
            return (
              <li key={d.key} className={s.item} data-empty-only style={delay} aria-hidden>
                <div className={s.door} data-static data-empty>
                  <div className={s.stage}>
                    <Pitch />
                  </div>
                  <span className={s.bar} aria-hidden>
                    <span className={s.barLive} />
                  </span>
                </div>
              </li>
            );
          }
          const inner = (
            <>
              <div className={s.stage} data-kind={d.kind}>
                {d.shot ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images
                  <img className={s.shot} src={d.shot} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                ) : (
                  <Pitch />
                )}
              </div>
              <div className={s.body}>
                <span className={s.what}>{d.what}</span>
                <span className={s.who}>
                  {d.who}
                  {d.href && <Icon name="open" size={20} className={s.open} />}
                </span>
                <span className={s.blurb}>{d.line}</span>
                {d.href && <span className={s.vh}> ({t.newTab})</span>}
              </div>
              <span className={s.bar} aria-hidden>
                <span className={s.barLive} />
              </span>
            </>
          );
          return (
            <li key={d.key} className={s.item} style={delay}>
              {d.href ? (
                <a className={s.door} href={d.href} target="_blank" rel="noopener">
                  {inner}
                </a>
              ) : (
                <div className={s.door} data-static>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <ScrollCue label={t.scroll} />
    </main>
  );
}
