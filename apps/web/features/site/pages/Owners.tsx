"use client";
// For arena owners, /website/owners/ (content.md "Arena owners", direction §21.2). janeb's hero; the dashboard lying back
// and standing up (loop-launch); janeb's stacking cards for going live, the NIN, the day, the calendar and payment
// links; the refund rule a player sees; the escrow line; hosting a tournament; janeb's bento for reviews, numbers, the
// Verified label, referrals and the two screens; bungee's questions; List your arena. Every screen is the prototype's own.
import type { ReactNode } from "react";
import { site } from "@arena/copy";
import { cx } from "@arena/ui-web";
import { Reveal, Tilt } from "../motion";
import { OwnersHero } from "./Heroes";
import { EscrowLine, RefundDial } from "./money";
import { Browser, Closing, Head, Items, LayFlat, Phone, Questions, Stack, fit, shows, twoLines, type Section } from "./parts";
import { Bracket } from "./play";
import p from "./pages.module.css";

const O = site.owners;
const UI = site.pagesUi;

/** One card of janeb's bento: the section's headline and line over its screen, which plays its flow (LiveScreen). */
function BentoCard({ id, sec, className, children }: { id: string; sec: Section; className?: string; children: ReactNode }) {
  return (
    <section className={cx(p.bentoCard, className)} aria-labelledby={id}>
      <div className={p.bentoText} style={fit(twoLines(sec.headline))}>
        <h2 id={id} className={p.h3}>{sec.headline}</h2>
        <p className={p.cardLine}>{sec.line}</p>
      </div>
      <div className={p.bentoMedia}>{children}</div>
    </section>
  );
}

export function Owners() {
  return (
    <div className={p.page}>
      <OwnersHero />

      {/* ── Fill your arenas: the dashboard stands up, your arena as players see it in front ── */}
      <section className={p.section} aria-labelledby="fill-title">
        <div className={p.wrap}>
          <Head id="fill-title" sec={O.fill} center />
          <div className={p.duo}>
            <LayFlat className={p.duoBack}>
              <Browser name="ow-web-arenas" alt={shows(O.fill, 1)} sizes="(min-width: 64rem) 880px, 92vw" />
            </LayFlat>
            <Tilt lean={4} className={p.duoFront}>
              <Phone name="pl-arena" alt={shows(O.fill, 0)} sizes="(min-width: 64rem) 220px, 40vw" />
            </Tilt>
          </div>
        </div>
      </section>

      {/* ── Live · NIN · Today · Calendar · Payment link: janeb's stacking cards ── */}
      <Stack
        id="run-title"
        title={UI.how}
        note={UI.stackNote}
        cards={[
          { key: "live", sec: O.live, media: <Phone name="ow-add-arena" alt={shows(O.live)} /> },
          { key: "verify", sec: O.verify, wide: true, media: <Browser name="ow-web-nin" alt={shows(O.verify)} /> },
          { key: "today", sec: O.today, media: <Phone name="ow-today" alt={shows(O.today)} /> },
          { key: "calendar", sec: O.calendar, wide: true, media: <Browser name="ow-web-bookings" alt={shows(O.calendar)} /> },
          { key: "links", sec: O.links, media: <Phone name="ow-payment-link" alt={shows(O.links)} /> },
        ]}
      />

      {/* ── Your rules: what your player sees before they cancel ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="rules-title">
        <div className={cx(p.wrap, p.split, p.splitFlip)}>
          <div className={p.splitText}>
            <Head id="rules-title" sec={O.rules} />
          </div>
          <div className={p.splitMedia}>
            <Reveal><RefundDial who="owner" /></Reveal>
          </div>
        </div>
      </section>

      {/* ── Every naira, tracked: the escrow line, then the payouts on both screens ── */}
      <section className={p.section} aria-labelledby="payouts-title">
        <div className={p.wrap}>
          <Head id="payouts-title" sec={O.payouts} center />
          <EscrowLine />
          <div className={p.duo}>
            <Reveal className={p.duoBack}>
              <Browser name="ow-web-payouts" alt={shows(O.payouts, 0)} sizes="(min-width: 64rem) 880px, 92vw" />
            </Reveal>
            <Tilt lean={4} className={p.duoFront}>
              <Phone name="ow-earnings" alt={shows(O.payouts, 1)} sizes="(min-width: 64rem) 220px, 40vw" />
            </Tilt>
          </div>
        </div>
      </section>

      {/* ── Host a tournament: the new-tournament screen, and a bracket that fills itself ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="otourn-title">
        <div className={cx(p.wrap, p.split)}>
          <div className={p.splitText}>
            <Head id="otourn-title" sec={O.tournaments}>
              <Items items={O.tournaments.items} />
            </Head>
          </div>
          <div className={cx(p.splitMedia, p.hostMedia)}>
            <Reveal><Browser name="ow-web-tournament" alt={shows(O.tournaments)} /></Reveal>
            <Reveal index={2} className={p.hostBracket}><Bracket compact /></Reveal>
          </div>
        </div>
      </section>

      {/* ── Reviews · Numbers · Verified · Refer · Two screens: janeb's bento ── */}
      <div className={cx(p.section, p.wrap, p.bento)}>
        <Reveal index={0} className={p.bentoWide}>
          <BentoCard id="reviews-title" sec={O.reviews}><Browser name="ow-web-reviews" alt={shows(O.reviews, 0)} /></BentoCard>
        </Reveal>
        <Reveal index={1} className={p.bentoNarrow}>
          <BentoCard id="numbers-title" sec={O.numbers}><Browser name="ow-web-analytics" alt={shows(O.numbers)} /></BentoCard>
        </Reveal>
        <Reveal index={2} className={p.bentoThird}>
          <BentoCard id="badge-title" sec={O.badge}><Browser name="ow-web-badge" alt={shows(O.badge)} /></BentoCard>
        </Reveal>
        <Reveal index={3} className={p.bentoThird}>
          <BentoCard id="refer-title" sec={O.refer}><Browser name="ow-web-referrals" alt={shows(O.refer)} /></BentoCard>
        </Reveal>
        <Reveal index={4} className={p.bentoThird}>
          <BentoCard id="devices-title" sec={O.devices} className={p.bentoDevices}>
            <div className={p.devices}>
              <Browser name="owner" alt={shows(O.devices, 1)} className={p.devicesWeb} />
              <Phone name="ow-more" alt={shows(O.devices, 0)} className={p.devicesPhone} sizes="120px" />
            </div>
            <Items items={O.devices.items} className={p.devicesItems} />
          </BentoCard>
        </Reveal>
      </div>

      <Questions id="oq-title" sec={O.questions} />
      <Closing id="octa-title" sec={O.cta} photo="courts-above" position="50% 40%" />
    </div>
  );
}
