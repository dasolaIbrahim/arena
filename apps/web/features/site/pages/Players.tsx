"use client";
// For players, /website/players/ (content.md "Players", direction §21.1). janeb's hero; janeb's stacking cards for
// Find, Book, Pay and Check in; a Just me / Your team switch that swaps the real screens; the refund you see before you
// cancel, rolling in naira; the trophy cabinet that flips to the player card; tournaments; the ₦1,000 invite; bungee's
// questions; the green dot. Every screen is the prototype's own (public/website/screens).
import { useState } from "react";
import { en, site } from "@arena/copy";
import { cx } from "@arena/ui-web";
import { Reveal, Tilt } from "../motion";
import { PlayersHero } from "./Heroes";
import { RefundDial } from "./money";
import { Choice, Closing, Head, Odometer, Phone, PillLink, Questions, Stack, shows } from "./parts";
import p from "./pages.module.css";

const P = site.players;
const UI = site.pagesUi;

/** Just me or Your team: the checkout's own choice, swapping the screen behind it (funky-elements' click swap). */
function TeamSwap() {
  const [team, setTeam] = useState(false);
  const opts = [
    { value: "me", label: P.team.items[0]! },
    { value: "team", label: P.team.items[1]! },
  ] as const;
  return (
    <div className={p.split}>
      <div className={p.splitText}>
        <Head id="team-title" sec={P.team}>
          <Choice label={en.book.bookingFor} options={opts} value={team ? "team" : "me"} onChange={(v) => setTeam(v === "team")} className={p.splitChoice} />
        </Head>
      </div>
      <div className={p.splitMedia}>
        <div className={p.swap} data-on={team ? "" : undefined}>
          <div className={p.swapA} aria-hidden={team || undefined}><Phone name="pl-checkout" alt={shows(P.team, 0)} /></div>
          <div className={p.swapB} aria-hidden={!team || undefined}><Phone name="pl-team" alt={shows(P.team, 1)} /></div>
        </div>
      </div>
    </div>
  );
}

/** The trophy cabinet, and behind it the player card: a tap turns the phone over (the app's own "Tap to flip"). */
function FlipPhone() {
  const [back, setBack] = useState(false);
  const F = en.playerCard.flip;
  return (
    <div className={p.flipWrap}>
      <div className={p.flip} data-back={back ? "" : undefined}>
        <div className={p.flipFront} aria-hidden={back || undefined}><Phone name="pl-trophies" alt={shows(P.progress, 0)} /></div>
        <div className={p.flipBack} aria-hidden={!back || undefined}><Phone name="pl-card" alt={shows(P.progress, 1)} /></div>
      </div>
      <button type="button" className={p.flipButton} aria-pressed={back} aria-label={back ? F.toFront : F.toBack} onClick={() => setBack((b) => !b)}>
        <span aria-hidden="true">{F.hint}</span>
      </button>
    </div>
  );
}

export function Players() {
  return (
    <div className={p.page}>
      <PlayersHero />

      {/* ── Find · Book · Pay · Check in: janeb's stacking cards ── */}
      <Stack
        id="how-title"
        title={UI.how}
        note={UI.stackNote}
        cards={[
          { key: "find", sec: P.find, media: <Phone name="pl-explore" alt={shows(P.find)} /> },
          { key: "book", sec: P.book, media: <Phone name="pl-times" alt={shows(P.book)} /> },
          { key: "pay", sec: P.pay, media: <Phone name="pl-checkout" alt={shows(P.pay)} /> },
          { key: "checkIn", sec: P.checkIn, media: <Phone name="pl-checkin" alt={shows(P.checkIn)} /> },
        ]}
      />

      {/* ── Your team ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="team-title">
        <div className={p.wrap}><TeamSwap /></div>
      </section>

      {/* ── Your refund, before you cancel ── */}
      <section className={p.section} aria-labelledby="cancel-title">
        <div className={cx(p.wrap, p.split, p.splitFlip)}>
          <div className={p.splitText}>
            <Head id="cancel-title" sec={P.cancel} />
          </div>
          <div className={p.splitMedia}>
            <Reveal><RefundDial who="player" /></Reveal>
          </div>
        </div>
      </section>

      {/* ── Badges ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="progress-title">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="progress-title" sec={P.progress} />
          </div>
          <div className={p.splitMedia}><FlipPhone /></div>
        </div>
      </section>

      {/* ── Tournaments ── */}
      <section className={p.section} aria-labelledby="ptourn-title">
        <div className={cx(p.wrap, p.split, p.splitFlip)}>
          <div className={p.splitText}>
            <Head id="ptourn-title" sec={P.tournaments}>
              {P.tournaments.buttons[0] && <PillLink href={P.tournaments.buttons[0].to}>{P.tournaments.buttons[0].label}</PillLink>}
            </Head>
          </div>
          <div className={p.splitMedia}>
            <Tilt lean={4}><Phone name="pl-tournaments" alt={shows(P.tournaments)} /></Tilt>
          </div>
        </div>
      </section>

      {/* ── Bring your people: the two ₦1,000s roll up from nothing ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="invite-title">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="invite-title" sec={P.invite} />
            <dl className={p.figures}>
              {UI.players.invite.map((f, i) => (
                <Reveal key={f.line} index={i} className={p.figure}>
                  <dt className={p.figureLabel}>{f.line}</dt>
                  <dd className={p.figureValue}><Odometer value={f.title} spin /></dd>
                </Reveal>
              ))}
            </dl>
          </div>
          <div className={p.splitMedia}><Phone name="pl-invite" alt={shows(P.invite)} /></div>
        </div>
      </section>

      <Questions id="pq-title" sec={P.questions} />
      <Closing id="pcta-title" sec={P.cta} />
    </div>
  );
}
