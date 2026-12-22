// The public website (PW3, docs/screens/admin_and_public.md), at /website/ in the prototype because / is the hub.
// Black canvas, calm and spaced: the header, the walkthrough as a scroll-linked hero, then one section each for players
// and arena owners, the live counter with the store links, and the footer. Court lines are the only illustration.
import type { IconName } from "@arena/icons";
import { Logo, StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { arenaName, clock, day, km, naira } from "@arena/format";
import { OWNER_BOOKINGS, earnings, showcase } from "@arena/mocks";
import { Icon, StatusBadge, cx } from "@arena/ui-web";
import { Hero } from "./Hero";
import { DEMO } from "./scenes";
import { StoreLinks } from "./StoreLinks";
import s from "./site.module.css";

const t = en.site;

type Feature = { icon: IconName; title: string; line: string };
const PLAYERS: Feature[] = [
  { icon: "map", ...t.players.find },
  { icon: "bookings", ...t.players.book },
  { icon: "live", ...t.players.play },
  { icon: "share", ...t.players.share },
];
const OWNERS: Feature[] = [
  { icon: "calendar", ...t.owners.fill },
  { icon: "phone", ...t.owners.phone },
  { icon: "share", ...t.owners.links },
  { icon: "card", ...t.owners.payouts },
];

export function Website() {
  return (
    <div className={s.page}>
      <header className={s.top}>
        <a className={s.home} href="/website/" aria-label={t.home}>
          <Logo size={28} />
        </a>
        <nav className={s.topNav} aria-label={t.home}>
          <a className={s.navLink} href="#players">{t.nav.players}</a>
          <a className={s.navLink} href="#owners">{t.nav.owners}</a>
          <a className={s.getApp} href="#get-the-app">{t.nav.getApp}</a>
        </nav>
      </header>

      <main>
        <Hero />
        <Players />
        <Owners />
        <GetApp />
      </main>

      <Footer />
    </div>
  );
}

function Features({ items }: { items: Feature[] }) {
  return (
    <ul className={s.features}>
      {items.map((f) => (
        <li key={f.title} className={s.feature}>
          <Icon name={f.icon} size={24} className={s.featureIcon} />
          <span className={s.featureText}>
            <span className="t-body-strong">{f.title}</span>
            <span className={cx("t-body", s.muted)}>{f.line}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Players: a night game on a lit pitch, the live arena's card on it, and the four things they do. */
function Players() {
  const a = DEMO.arena;
  return (
    <section id="players" className={s.section} aria-labelledby="players-title">
      <div className={s.split}>
        <figure className={s.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images */}
          <img src="/site/night-run.jpg" alt={t.players.photo} width={960} height={1440} loading="lazy" decoding="async" />
          <span className={s.photoPill}>
            <StatusBadge status="live" size="full" tone="inverse">{en.status.live(a.liveCount)}</StatusBadge>
          </span>
          <figcaption className={s.photoCard}>
            <span className="t-body-strong">{arenaName(a)}</span>
            <span className={cx("t-caption", s.muted)}>{t.players.card.meta(a.area, km(a.distanceKm ?? 0), naira(a.priceWeekday.amount))}</span>
          </figcaption>
        </figure>
        <div className={s.text}>
          <div className={s.intro}>
            <h2 id="players-title" className={s.title}>{t.players.title}</h2>
            <p className={s.lede}>{t.players.line}</p>
          </div>
          <Features items={PLAYERS} />
        </div>
      </div>
    </section>
  );
}

/** Arena owners: today's takings on Night, as the owner's phone shows it, and the four things ARENA does for them. */
function Owners() {
  const today = day(showcase.NOW.toISOString());
  const todays = OWNER_BOOKINGS.filter((b) => day(b.start) === today && b.status !== "cancelled");
  // One booking from each way in that isn't the app: a walk-in, a call, a payment link.
  const rows = (["walk_in", "offline", "payment_link"] as const)
    .map((src) => todays.find((b) => b.source === src && b.status !== "completed"))
    .filter((b) => b !== undefined)
    .sort((x, y) => x.start.localeCompare(y.start));
  const taken = naira(earnings().today.amount);
  return (
    <section id="owners" className={s.section} aria-labelledby="owners-title">
      <div className={cx(s.split, s.flip)}>
        <div className={s.text}>
          <div className={s.intro}>
            <h2 id="owners-title" className={s.title}>{t.owners.title}</h2>
            <p className={s.lede}>{t.owners.line}</p>
          </div>
          <Features items={OWNERS} />
        </div>
        <div className={s.panel} role="img" aria-label={`${t.owners.panel.taken}: ${taken}, ${t.owners.panel.bookings(todays.length)}`}>
          <div className={s.panelHead}>
            <span className={cx("t-caption", s.onPanelMuted)}>{t.owners.panel.taken} · {today}</span>
            <span className="t-score-l">{taken}</span>
            <span className={cx("t-caption", s.onPanelMuted)}>{t.owners.panel.bookings(todays.length)}</span>
          </div>
          <ul className={s.panelRows}>
            {rows.map((b) => (
              <li key={b.id} className={s.panelRow}>
                <span className={cx("t-body-strong", s.panelTime)}>{clock(b.start)}</span>
                <span className={s.panelWho}>
                  <span className="t-body-strong">{b.player.name}</span>
                  <span className={cx("t-caption", s.onPanelMuted)}>{b.arena.name} · {t.owners.panel.source[b.source]}</span>
                </span>
                {b.status === "live" && (
                  <span className={cx("t-label", s.panelLive)}>
                    <StatusSymbol status="live" size={16} />
                    {en.status.live()}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** The close: the live counter, the line, and the store links, over a whole pitch drawn in the quiet line tone. */
function GetApp() {
  return (
    <section id="get-the-app" className={s.section} aria-labelledby="get-title">
      <div className={s.poster}>
        <PitchLines className={s.posterLines} />
        <div className={s.posterBody}>
          {/* TODO(api): the live count comes from the realtime feed; until then the walkthrough's DEMO number. */}
          <StatusBadge status="live" size="full">{en.walkthrough.ticker(DEMO.liveInLagos)}</StatusBadge>
          <div className={s.intro}>
            <h2 id="get-title" className={cx(s.title, s.titleBig)}>{t.getApp.title}</h2>
            <p className={s.lede}>{t.getApp.line}</p>
          </div>
          <StoreLinks />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.footBrand}>
        <Logo size={24} />
        <p className={cx("t-body", s.muted)}>{t.footer.line}</p>
      </div>
      <nav className={s.footNav} aria-label={t.footer.nav}>
        <a className={s.navLink} href="#players">{t.nav.players}</a>
        <a className={s.navLink} href="#owners">{t.nav.owners}</a>
        <a className={s.navLink} href="#get-the-app">{t.nav.getApp}</a>
      </nav>
      <p className={cx("t-caption", s.muted)}>{t.footer.rights}</p>
    </footer>
  );
}

/** A whole pitch from above: the touchlines, the halfway line, the centre circle and spot, and the boxes at both ends. */
function PitchLines({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1050 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="1048" height="678" rx="4" />
      <line x1="525" y1="0" x2="525" y2="680" />
      <circle cx="525" cy="340" r="92" />
      <circle cx="525" cy="340" r="4" className={s.spot} />
      <path d="M0 138H165V542H0M1050 138H885V542H1050" />
      <path d="M0 248H55V432H0M1050 248H995V432H1050" />
      <path d="M165 266A92 92 0 0 1 165 414M885 266A92 92 0 0 0 885 414" />
    </svg>
  );
}
