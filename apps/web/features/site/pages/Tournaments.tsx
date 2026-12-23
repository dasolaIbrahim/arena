"use client";
// Tournaments, /website/tournaments/ (content.md "Tournaments", direction §21.3). janeb's hero with the format switch;
// join in a few taps; every score (the live bracket and the league table from the prototype's fixtures); who it's for in
// big type rows (rotating-face, cursr); league or knockout, each card drawing its shape; hosting at your arena on Night,
// the screen standing up (loop-launch); the results card that leans to the pointer; janeb's awards list; the green dot.
import { site } from "@arena/copy";
import { cx } from "@arena/ui-web";
import { Reveal, Tilt } from "../motion";
import { TournamentsHero } from "./Heroes";
import { Browser, Closing, Head, Items, LayFlat, Phone, PillLink, shows } from "./parts";
import { Awards, Bracket, ResultsCard, Standings, TypeRows } from "./play";
import p from "./pages.module.css";

const T = site.tournaments;

/** League or knockout, each card with its own shape drawn in chalk line as it comes into view. */
function FormatCards() {
  const [league, knockout] = T.formats.cards;
  return (
    <div className={p.formats}>
      <Reveal index={0} className={p.formatCard}>
        <svg className={p.formatArt} viewBox="0 0 240 150" aria-hidden="true" focusable="false">
          <rect x="2" y="2" width="236" height="146" rx="14" pathLength={1} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M2 ${32 + i * 29} H 238`} pathLength={1} />)}
          <path d="M36 2 V 148 M182 2 V 148 M210 2 V 148" pathLength={1} />
        </svg>
        <h3 className={p.h3}>{league?.title}</h3>
        <p className={p.cardLine}>{league?.line}</p>
      </Reveal>
      <Reveal index={1} className={p.formatCard}>
        <svg className={p.formatArt} viewBox="0 0 240 150" aria-hidden="true" focusable="false">
          {[0, 1, 2, 3].map((i) => <rect key={i} x="2" y={6 + i * 36} width="64" height="20" rx="10" pathLength={1} />)}
          <path d="M66 16 H 82 V 52 H 66 M82 34 H 98 M66 88 H 82 V 124 H 66 M82 106 H 98" pathLength={1} />
          <rect x="98" y="24" width="60" height="20" rx="10" pathLength={1} />
          <rect x="98" y="96" width="60" height="20" rx="10" pathLength={1} />
          <path d="M158 34 H 174 V 106 H 158 M174 70 H 190" pathLength={1} />
          <rect x="190" y="60" width="48" height="20" rx="10" pathLength={1} />
        </svg>
        <h3 className={p.h3}>{knockout?.title}</h3>
        <p className={p.cardLine}>{knockout?.line}</p>
      </Reveal>
    </div>
  );
}

export function Tournaments() {
  return (
    <div className={p.page}>
      <TournamentsHero />

      {/* ── Join in a few taps ── */}
      <section className={p.section} aria-labelledby="join-title" id="how">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="join-title" sec={T.join}>
              <ol className={p.steps}>
                {T.join.items.map((it, i) => (
                  <Reveal as="li" key={it} index={i} className={p.stepItem}>
                    <span className={p.stepNum} aria-hidden="true">{i + 1}</span>
                    <span>{it}</span>
                  </Reveal>
                ))}
              </ol>
              <p className={p.small}>{T.join.note}</p>
            </Head>
          </div>
          <div className={p.splitMedia}><Phone name="tn-detail" alt={shows(T.join)} /></div>
        </div>
      </section>

      {/* ── Follow every score: a live bracket and a finished league, from the prototype ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="follow-title">
        <div className={p.wrap}>
          <Head id="follow-title" sec={T.follow} center>
            <Items items={T.follow.items} />
          </Head>
          <div className={p.scores}>
            <Reveal index={0} className={p.scoreCard}><Bracket /></Reveal>
            <Reveal index={1} className={p.scoreCard}><Standings /></Reveal>
          </div>
        </div>
      </section>

      {/* ── Start your own: who it's for, in big type rows ── */}
      <section className={p.section} aria-labelledby="start-title">
        <div className={cx(p.wrap, p.split, p.splitFlip)}>
          <div className={p.splitText}>
            <Head id="start-title" sec={T.start} />
            <TypeRows items={T.start.items} />
          </div>
          <div className={p.splitMedia}><Tilt lean={4}><Phone name="tn-new" alt={shows(T.start)} /></Tilt></div>
        </div>
      </section>

      {/* ── League or knockout ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="formats-title">
        <div className={p.wrap}>
          <Head id="formats-title" sec={T.formats} center />
          <FormatCards />
        </div>
      </section>

      {/* ── Host one at your arena: Night, the screen standing up ── */}
      <section className={cx(p.section, p.night)} aria-labelledby="host-title">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="host-title" sec={T.host}>
              {T.host.buttons[0] && <PillLink href={T.host.buttons[0].to} light>{T.host.buttons[0].label}</PillLink>}
            </Head>
          </div>
          <div className={p.splitMedia}>
            <LayFlat><Browser name="ow-web-tournament" alt={shows(T.host)} /></LayFlat>
          </div>
        </div>
      </section>

      {/* ── Share the bracket: the results card ── */}
      <section className={p.section} aria-labelledby="share-title">
        <div className={cx(p.wrap, p.split, p.splitFlip)}>
          <div className={p.splitText}>
            <Head id="share-title" sec={T.share} />
          </div>
          <div className={p.splitMedia}><ResultsCard /></div>
        </div>
      </section>

      {/* ── Win the accolades: janeb's awards list ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="accolades-title">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="accolades-title" sec={T.accolades} />
            <Awards />
          </div>
          <div className={p.splitMedia}><Phone name="pl-trophies" alt={shows(T.accolades)} /></div>
        </div>
      </section>

      <Closing id="tcta-title" sec={T.cta} photo="hoop-night" position="50% 30%" />
    </div>
  );
}
