// The page before launch (owner: "a coming soon page to harvest email and add them to wait list ... 3 sections: blend the
// coming soon inspiration with the landing page layout inspiration"). Three sections on a Black canvas:
//   1 the hero: a headline that reveals line by line, one line, the email form and the app's four steps playing on the
//     night map;
//   2 the summary: what ARENA is for players, for arena owners, and the areas and sports of Lagos;
//   3 the close: a second form over court lines that draw themselves, four questions and the footer.
// The patterns come from the landing pages studied (a short hero with the form beside the product, a numbered row of
// what it does, questions on the left and answers on the right, one closing ask); the code and look are ARENA's own.
import type { IconName } from "@arena/icons";
import { Logo, PinMark, type Sport } from "@arena/brand";
import { en } from "@arena/copy";
import { OWNER_ARENAS, OWNER_BOOKINGS, AREAS, showcase } from "@arena/mocks";
import { ArenaCard, ArenaLanes, Icon, cx, type LaneBooking } from "@arena/ui-web";
import { AppPreview } from "./AppPreview";
import { Faq } from "./Faq";
import { DrawIn, Reveal, TextReveal } from "./motion";
import { DEMO } from "./scenes";
import { Waitlist } from "./Waitlist";
import c from "./coming-soon.module.css";

const t = en.comingSoon;
const SPORTS = Object.keys(en.sport) as Sport[];

export function ComingSoon() {
  return (
    <div className={c.page}>
      <a className={c.skip} href="#waitlist">{t.skip}</a>
      <header className={c.top}>
        <Logo size={32} className={c.brand} />
        <span className={cx("t-label", c.status)}>
          <Icon name="clock" size={16} />
          {t.status}
        </span>
      </header>
      <main>
        <Hero />
        <Summary />
        <Close />
      </main>
      <Footer />
    </div>
  );
}

/* ---- 1 · The hero ---- */
function Hero() {
  return (
    <section id="waitlist" className={cx(c.wrap, c.hero)} aria-labelledby="hero-title">
      <div className={c.heroCopy}>
        <TextReveal as="h1" id="hero-title" lines={t.headline} delay={2} className={cx("t-display-xl", c.h1)} />
        <p className={cx("t-lede", c.lede, c.load)} style={{ "--n": 5 } as never}>{t.line}</p>
        <div className={cx(c.heroForm, c.load)} style={{ "--n": 6 } as never}>
          <Waitlist source="hero" />
        </div>
      </div>
      <div className={cx(c.heroPreview, c.load)} style={{ "--n": 7 } as never}>
        <AppPreview />
      </div>
    </section>
  );
}

/* ---- 2 · The summary ---- */
type Item = { icon: string; title: string; line: string };

function Items({ items }: { items: readonly Item[] }) {
  return (
    <ul className={c.items}>
      {items.map((it, i) => (
        <Reveal as="li" key={it.title} index={i} className={c.item}>
          <span className={c.itemIcon}><Icon name={it.icon as IconName} size={24} /></span>
          <span className={c.itemText}>
            <span className="t-body-strong">{it.title}</span>
            <span className={cx("t-body", c.muted)}>{it.line}</span>
          </span>
        </Reveal>
      ))}
    </ul>
  );
}

function Summary() {
  const s = t.summary;
  return (
    <section className={cx(c.wrap, c.summary)} aria-labelledby="summary-title">
      <div className={c.sectionHead}>
        <TextReveal as="h2" id="summary-title" on="view" lines={[s.title]} className="t-display-l" />
        <Reveal as="p" index={1} className={cx("t-lede", c.muted)}>{s.line}</Reveal>
      </div>

      <article className={c.block} aria-labelledby="players-title">
        <div className={c.blockText}>
          <div className={c.blockHead}>
            <TextReveal as="h3" id="players-title" on="view" lines={[s.players.title]} className="t-display-m" />
            <Reveal as="p" index={1} className={cx("t-body", c.muted)}>{s.players.line}</Reveal>
          </div>
          <Items items={s.players.items} />
        </div>
        <Reveal className={c.panel}>
          <div className={c.panelCard}>
            <ArenaCard arena={DEMO.arena} />
          </div>
          <p className={cx("t-caption", c.panelNote)}>{t.preview.label} · {t.preview.note}</p>
        </Reveal>
      </article>

      <article className={cx(c.block, c.flip)} aria-labelledby="owners-title">
        <div className={c.blockText}>
          <div className={c.blockHead}>
            <TextReveal as="h3" id="owners-title" on="view" lines={[s.owners.title]} className="t-display-m" />
            <Reveal as="p" index={1} className={cx("t-body", c.muted)}>{s.owners.line}</Reveal>
          </div>
          <Items items={s.owners.items} />
        </div>
        <Reveal className={c.panel}>
          <OwnerLanes />
          <p className={cx("t-caption", c.panelNote)}>{s.owners.panel} · {s.owners.sample}</p>
        </Reveal>
      </article>

      <article className={c.lagos} aria-labelledby="lagos-title">
        <div className={c.blockHead}>
          <TextReveal as="h3" id="lagos-title" on="view" lines={[s.lagos.title]} className="t-display-m" />
          <Reveal as="p" index={1} className={cx("t-body", c.muted)}>{s.lagos.line}</Reveal>
        </div>
        <div className={c.lagosGrid}>
          <div className={c.lagosGroup}>
            <h4 className={cx("t-label", c.groupLabel)}>{s.lagos.sports}</h4>
            <ul className={c.sports}>
              {SPORTS.map((sport, i) => (
                <Reveal as="li" key={sport} index={i} className={c.sport}>
                  <PinMark sport={sport} size={48} />
                  <span className="t-label">{en.sport[sport]}</span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className={c.lagosGroup}>
            <h4 className={cx("t-label", c.groupLabel)}>{s.lagos.areas}</h4>
            <ul className={c.areas}>
              {AREAS.map((a, i) => (
                <Reveal as="li" key={a} index={Math.min(i, 8)} className={cx("t-label", c.area)}>{a}</Reveal>
              ))}
            </ul>
          </div>
        </div>
      </article>

      <ul className={c.facts}>
        {s.facts.map((f, i) => (
          <Reveal as="li" key={f} index={i} className={cx("t-body-strong", c.fact)}>
            <Icon name="check" size={20} />
            {f}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/** The owner's day: two arenas as columns, a block per booking, labelled by how it came in. No names, no money. */
function OwnerLanes() {
  const day = showcase.TODAY;
  const arenas = OWNER_ARENAS.slice(0, 2).map((a) => ({ id: a.id, name: a.name }));
  const ids = new Set(arenas.map((a) => a.id));
  const bookings: LaneBooking[] = OWNER_BOOKINGS
    .filter((b) => ids.has(b.arena.id) && b.status !== "cancelled" && new Date(Date.parse(b.start) + 36e5).toISOString().slice(0, 10) === day)
    .map((b) => ({ id: b.id, arenaId: b.arena.id, start: b.start, end: b.end, source: b.source, label: t.summary.owners.booked, live: b.status === "live" }));
  const first = arenas.slice(0, 1);
  const label = t.summary.owners.panel;
  return (
    <div className={c.lanes}>
      {/* Two arenas on a wide screen; one on a phone, so no column is cut off. */}
      <div className={c.lanesWide}>
        <ArenaLanes arenas={arenas} from={15} till={22} bookings={bookings} now={showcase.NOW.toISOString()} label={label} />
      </div>
      <div className={c.lanesNarrow}>
        <ArenaLanes arenas={first} from={15} till={22} bookings={bookings.filter((b) => b.arenaId === first[0]?.id)} now={showcase.NOW.toISOString()} label={label} />
      </div>
    </div>
  );
}

/* ---- 3 · The close ---- */
function Close() {
  const q = t.close;
  return (
    <section className={cx(c.wrap, c.close)} aria-labelledby="close-title">
      <div className={c.pitch}>
        <DrawIn viewBox="0 0 1050 680" preserveAspectRatio="xMidYMid slice" className={c.pitchLines}>
          <rect x="1" y="1" width="1048" height="678" rx="4" pathLength={1} style={{ "--i": 0 } as never} />
          <line x1="525" y1="0" x2="525" y2="680" pathLength={1} style={{ "--i": 1 } as never} />
          <circle cx="525" cy="340" r="250" pathLength={1} style={{ "--i": 2 } as never} />
          <path d="M0 138H165V542H0M1050 138H885V542H1050" pathLength={1} style={{ "--i": 3 } as never} />
          <path d="M0 248H55V432H0M1050 248H995V432H1050" pathLength={1} style={{ "--i": 4 } as never} />
        </DrawIn>
        <div className={c.pitchBody}>
          <TextReveal as="h2" id="close-title" on="view" lines={[q.title]} className={cx("t-display-l", c.closeTitle)} />
          <Reveal as="p" index={1} className={cx("t-lede", c.muted)}>{q.line}</Reveal>
          <Reveal index={2} className={c.closeForm}>
            <Waitlist source="close" align="center" />
          </Reveal>
        </div>
      </div>

      <div className={c.faqGrid}>
        <TextReveal as="h2" on="view" lines={[q.faq.title]} className={cx("t-display-m", c.faqTitle)} />
        <Reveal index={1}>
          <Faq items={q.faq.items} />
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const f = t.footer;
  return (
    <footer className={c.footer}>
      <div className={cx(c.wrap, c.footGrid)}>
        <div className={c.footBrand}>
          <Logo size={28} />
          <p className={cx("t-body", c.muted)}>{f.line}</p>
        </div>
        <div className={c.footMeta}>
          <a className={cx("t-label", c.footLink)} href={`mailto:${f.contact}`}>{f.contact}</a>
          <p className={cx("t-label", c.muted, c.stores)}>
            <Icon name="clock" size={16} />
            {f.stores} · {f.soon}
          </p>
        </div>
        <p className={cx("t-caption", c.muted, c.rights)}>{f.rights}</p>
      </div>
    </footer>
  );
}
