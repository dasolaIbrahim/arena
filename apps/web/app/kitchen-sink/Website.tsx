"use client";
// The website's frame and home pieces (23 Dec 2026), from apps/web/features/site/: the label roll, the header (the
// lockup and the Menu pill only), the glass menu row (icon, label, picture), the bank between pages, the hero's headline
// of words and marks with its switch, the marks every display headline carries, the ring's glass tiles, the dark
// sport tiles, the home's cards (numbers, steps, wheel, bento, plans, questions),
// the brand's picture frames, the status board, the rolling sum, the bracket and the footer's big lockup. Each runs
// here as it does on the live site.
import { useEffect, useState, type CSSProperties } from "react";
import { site } from "@arena/copy";
import { Logo, PinMark, STATUS_LABEL } from "@arena/brand";
import { naira } from "@arena/format";
import { motion as tokens } from "@arena/tokens";
import { Glass, GlassScreen, Icon } from "@arena/ui-web";
import { Faq } from "../../features/site/Faq";
import { Frame, LabelRoll, pictureSrc, pictureSrcSet } from "../../features/site/motion";
import { BentoCard } from "../../features/site/home/Bento";
import { Bracket } from "../../features/site/home/Bracket";
import { HeroWords } from "../../features/site/home/HeroStage";
import { Mark } from "../../features/site/home/Mark";
import { PlanCard } from "../../features/site/home/Plans";
import { Rolling } from "../../features/site/home/Rolling";
import { shot } from "../../features/site/home/shots";
import { StatCard } from "../../features/site/home/Stats";
import { StatusBoard } from "../../features/site/home/StatusBoard";
import { StepCards } from "../../features/site/home/StepCards";
import { SPORTS, SportTile } from "../../features/site/home/Tile";
import { Words } from "../../features/site/home/Words";
import { OrbitCard } from "../../features/site/home/Wheel";
import { LiveScreen } from "../../features/site/LiveScreen";
import { FooterLogo } from "../../features/site/shell/FooterLogo";
import shell from "../../features/site/shell/shell.module.css";
import menu from "../../features/site/shell/menu.module.css";
import home from "../../features/site/home/home.module.css";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

/** The bank in a box: cover from the left, hold the name, lift away. */
function BankDemo() {
  const [state, setState] = useState<"idle" | "cover" | "lift">("idle");
  useEffect(() => {
    if (state === "cover") { const t = setTimeout(() => setState("lift"), 900); return () => clearTimeout(t); }
    if (state === "lift") { const t = setTimeout(() => setState("idle"), 500); return () => clearTimeout(t); }
  }, [state]);
  return (
    <div style={{ position: "relative", width: "100%", height: 240, overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-surface-base)" }}>
      <button type="button" className="t-label" onClick={() => setState("cover")} style={{ position: "absolute", inset: "auto auto var(--space-4) var(--space-4)", minHeight: 44, padding: "0 var(--space-5)", borderRadius: "var(--radius-pill)", border: 0, background: "var(--color-surface-raised)", color: "var(--color-text-primary)", cursor: "pointer" }}>
        Play the bank
      </button>
      <div className={shell.bank} data-state={state} data-from="left" data-contained="" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <span key={i} className={shell.column} style={{ "--k": i } as CSSProperties} />)}
        <div className={shell.bankLabel} data-on={state === "cover" || undefined}>
          <PinMark size={48} />
          <span className={shell.bankName}>{site.menu.pages[1]?.label}</span>
        </div>
      </div>
    </div>
  );
}

/** Two menu rows on the full-screen glass: the icon, the label and the line drawn under the row in play (bungee's
 *  menu); no supporting text (owner, 23 Dec 2026). Point at a row, or tab to it. */
function MenuRowDemo() {
  const [on, setOn] = useState(-1);
  const rows = [
    { page: site.menu.pages[1]!, icon: "team" as const },
    { page: site.menu.pages[2]!, icon: "pitch" as const },
  ];
  return (
    <div style={{ position: "relative", width: "100%", padding: "var(--space-6)", overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-surface-base)" }}>
      <GlassScreen aria-hidden="true" style={{ position: "absolute", inset: 0 }} />
      <ul className={menu.list} data-active={on >= 0 || undefined} onMouseLeave={() => setOn(-1)} style={{ position: "relative" }}>
        {rows.map(({ page, icon }, r) => (
          <li key={page.to}>
            <a className={menu.row} href="#website" data-on={r === on || undefined} onMouseEnter={() => setOn(r)} onFocus={() => setOn(r)} onBlur={() => setOn(-1)} onClick={(e) => e.preventDefault()}>
              <span className={menu.icon}><Icon name={icon} size={32} /></span>
              <span className={menu.title}>{page.label}</span>
              <span className={menu.line} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The header: the lockup and the Menu pill, nothing else (owner, 23 Dec 2026: "there is no need for top menu"). */
function HeaderDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ width: "100%", borderRadius: "var(--radius-lg)", background: "var(--color-surface-canvas)", ["--gutter" as string]: "var(--space-6)", ["--bar-h" as string]: "72px" }}>
      <div className={shell.bar}>
        <a href="#website" className={shell.home} aria-label={site.shell.home}><Logo size={28} /></a>
        <button type="button" className={shell.menuButton} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span className={shell.lines} aria-hidden="true"><span /><span /></span>
          <span className={shell.menuLabel}>
            <span aria-hidden={open || undefined}>{site.menu.open}</span>
            <span aria-hidden={!open || undefined}>{site.menu.close}</span>
          </span>
        </button>
      </div>
    </div>
  );
}

/** The hero's headline: light words, one heavy word, the switch and a mark in each row, the drawn note at Live. The
 *  switch flips on once it has grown in (owner, 23 Dec 2026: "add a switch to the landing page hero also"); flip it
 *  for Live or Closed. */
function HeroWordsDemo() {
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);
  const hero = site.home.hero;
  return (
    <div style={{ width: "100%", textAlign: "center", ["--hero-size" as string]: "var(--type-display-xl-size)", ["--step" as string]: "calc(var(--duration-feedback) / 2)", ["--gutter" as string]: "var(--space-6)" }}>
      <h3 className="sr-only">{hero.headline}</h3>
      <HeroWords rows={hero.rows ?? []} note={hero.note} on={on} seen={seen}
        onFlip={(v) => { setSeen(true); setOn(v); }}
        onIn={() => window.setTimeout(() => { setOn(true); setSeen(true); }, tokens.duration.feedback)} />
    </div>
  );
}

function RollDemo() {
  const [run, setRun] = useState(0);
  return (
    <button type="button" onClick={() => setRun((n) => n + 1)} style={{ border: 0, background: "none", color: "inherit", cursor: "pointer", padding: 0 }}>
      <span className="t-display-l" style={{ display: "block" }} key={run}><Rolling value={naira(1287500)} /></span>
    </button>
  );
}

export function WebsiteKit() {
  return (
    <Section id="website" title="Website" note="The website's frame and home, the root of the live site since 23 Dec 2026: every effect is reproduced from a named studio reference in our own code, on plain grounds with the brand book's photos in the brand's frames.">
      <div className={s.specs}>
        <Spec label="Header · the lockup and the Menu pill only; every link lives in the menu page (owner, 23 Dec 2026)" wide>
          <HeaderDemo />
        </Spec>
        <Spec label="Hero headline · words, the Players hero's switch and status pills, the note aimed at Live (owner, 23 Dec 2026) · flip the switch" wide>
          <HeroWordsDemo />
        </Spec>
        <Spec label="Marks · the hero's grammar on every display headline: status pills (the hero's tones), a dark status pill, an icon pill, icon chips, the app tile, the live dot. In the headline's em: 0.88 em tall, 0.3 em on the icon's side, 0.42 em after the word, 0.16 em between (owner, 23 Dec 2026)" wide>
          <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-4)", fontSize: "var(--type-display-xl-size)" }}>
            <Mark mark={{ look: "status", status: "live", label: STATUS_LABEL.live }} tone="status" />
            <Mark mark={{ look: "status", status: "available", label: (site.home.hero.rows?.[1]?.[1] as { label?: string } | undefined)?.label ?? "" }} tone="status" />
            <Mark mark={{ look: "status", status: "booked", label: STATUS_LABEL.booked }} tone="status" />
            <Mark mark={{ look: "status", status: "full", label: STATUS_LABEL.full }} />
            <Mark mark={{ look: "icon", icon: "card", label: naira(1287500) }} />
            <Mark mark={{ look: "chip", icon: "phone" }} />
            <Mark mark={{ look: "chip", icon: "pitch" }} />
            <Mark mark={{ look: "app" }} />
            <Mark mark={{ look: "dot" }} />
          </span>
        </Spec>
        <Spec label="A display headline with its marks · held to their word, rising in with the line (owner, 23 Dec 2026: the hero's grammar everywhere)" wide>
          <Words text={site.home.how.headline} marks={[{ after: "phone", node: <Mark mark={{ look: "chip", icon: "phone" }} /> }, { after: "pitch", node: <Mark mark={{ look: "chip", icon: "pitch" }} /> }]} className={home.h2} />
        </Spec>
        <Spec label="Ring tiles · the design system's Glass card round the hero's phone: one dark tone, one radius, the Chalk pin; the glass blurs what passes behind (owner, 23 Dec 2026: use glass for the icon containers)" wide>
          <div style={{ position: "relative", display: "flex", gap: "var(--space-4)", width: "100%", padding: "var(--space-8)", overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-surface-canvas)", ["--tile" as string]: "var(--space-20)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export; one small photo behind the glass */}
            <img src={pictureSrc("court-floodlight", 480)} alt="" style={{ position: "absolute", top: "var(--space-4)", bottom: "var(--space-4)", left: "var(--space-12)", width: "40%", objectFit: "cover", borderRadius: "var(--radius-lg)" }} />
            {SPORTS.slice(0, 4).map((sport) => (
              <Glass key={sport} as="span" variant="card" className={home.ringTile} style={{ position: "relative", transform: "none" }}>
                <PinMark sport={sport} dot="mono" size={40} color="var(--palette-chalk)" className={home.ringPin} />
              </Glass>
            ))}
          </div>
        </Spec>
        <Spec label="Sport tiles · dark, one tone: the raised surface, the Chalk pin and its dot (owner, 23 Dec 2026: all the icons in dark mode)">
          <span style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
            {SPORTS.map((sport) => <SportTile key={sport} sport={sport} />)}
          </span>
        </Spec>
        <Spec label="Label roll · nav links, buttons, footer links (oko, agenciex, janeb)">
          <a href="#website" className="t-label" style={{ color: "var(--color-text-primary)", textDecoration: "none" }}><LabelRoll>{site.tryIt.label}</LabelRoll></a>
          <a href="#website" className={home.pill} style={{ marginTop: 0 }}><LabelRoll>{site.home.players.buttons?.[0]?.label ?? ""}</LabelRoll></a>
        </Spec>
        <Spec label="Menu rows · icon and label on the full-screen glass (GlassScreen), the line draws under the row in play (bungee)" wide>
          <MenuRowDemo />
        </Spec>
        <Spec label="Number cards · the booking rules: the figure pops and rolls, the corner glyph moves once (okayish)" wide>
          <ul className={home.statsGrid} style={{ width: "100%", marginTop: 0 }}>
            {(site.home.stats.cards ?? []).slice(0, 2).map((c, i) => (
              <StatCard key={c.title} figure={c.title} label={c.line} tone={i === 0 ? "night" : "chalk"} glyph={<Icon name={i === 0 ? "clock" : "location"} size={32} />} move={i === 0 ? "turn" : "drop"} index={i} />
            ))}
          </ul>
        </Spec>
        <Spec label="Step cards · each step a card under its playing phone; the step in play is lit (sherbet, owner 23 Dec 2026)" wide>
          <div style={{ width: "100%" }}>
            <StepCards steps={(site.home.how.cards ?? []).slice(0, 2)} screens={[shot("find", site.home.how.screens[0]?.shows ?? ""), shot("book", site.home.how.screens[1]?.shows ?? "")]} />
          </div>
        </Spec>
        <Spec label="Wheel cards · the app's own pieces that turn round the phone (okayish)" wide>
          <ul style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)", margin: 0, padding: 0, listStyle: "none" }}>
            {(site.home.orbit.cards ?? []).slice(0, 4).map((c, i) => <OrbitCard key={c.title} title={c.title} line={c.line} index={i} />)}
          </ul>
        </Spec>
        <Spec label="Bento card · a feature on its own ground (sherbet)">
          <div style={{ width: "100%" }}>
            <BentoCard title={site.players.team.headline} line={site.players.team.line} />
          </div>
        </Spec>
        <Spec label="Plan card · the price first: the total rolls, the rows under it (sherbet's plans)">
          <ul style={{ width: "100%", margin: 0, padding: 0, listStyle: "none" }}>
            <PlanCard icon="eye" title={site.home.money.cards?.[0]?.title ?? ""} line={site.home.money.cards?.[0]?.line ?? ""} figure={<Rolling value={naira(1287500)} />} note="Total" />
          </ul>
        </Spec>
        <Spec label="Question cards · the answer opens under its card (sherbet's questions)" wide>
          <div style={{ width: "100%" }}>
            <Faq look="cards" items={(site.players.questions.cards ?? []).slice(0, 2).map((c) => ({ q: c.title, a: c.line }))} />
          </div>
        </Spec>
        <Spec label="The bank · two lamps per column, Night leads (joyful-studies' two-layer wipe)" wide>
          <BankDemo />
        </Spec>
        <Spec label="Picture frames · Pin (the face in the head) · Arch (places) · rounded (brand book p 31-53)" wide>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-end", width: "100%" }}>
            <div style={{ width: 180 }}><Frame shape="pin" tile="phone-wall" alt="" sizes="180px" position="50% 12%" /></div>
            <div style={{ width: 200 }}><Frame shape="arch" tile="hoop-night" alt="" sizes="200px" ratio="4 / 5" /></div>
            <div style={{ width: 320 }}><Frame shape="rounded" tile="court-floodlight" alt="" sizes="320px" ratio="16 / 9" /></div>
          </div>
        </Spec>
        <Spec label="Live screen · every product screen moves the way the app moves: a tap, the next screen pushes in, then back to the first (owner, 23 Dec 2026)">
          <div style={{ width: 220, borderRadius: "var(--radius-xl)", overflow: "hidden" }}>
            <LiveScreen frames={["find", "book", "play"]} taps={[{ x: 46, y: 55 }, { x: 76, y: 93 }]} alt="Find a pitch, pick a time, then check in" sizes="220px" />
          </div>
        </Spec>
        <Spec label="Status board · the legend lights with the scroll, each pin drops as its word lights (halvorne, oko)" wide>
          <div style={{ width: "100%" }}><StatusBoard cards={site.home.live.cards ?? []} src={pictureSrc("courts-above", 1280)} srcSet={pictureSrcSet("courts-above")} /></div>
        </Spec>
        <Spec label="Rolling sum · the rightmost digit first (milastone, spinn) · click to replay">
          <RollDemo />
        </Spec>
        <Spec label="Bracket · drawn round by round, the champion's pin lights">
          <div style={{ width: "100%" }}><Bracket /></div>
        </Spec>
        <Spec label="Footer lockup · scrubbed by how much of it is in view, the dot lights last (cursr, spinn, oko)" wide>
          <div style={{ width: "100%", padding: "var(--space-6)" }}><FooterLogo /></div>
        </Spec>
      </div>
    </Section>
  );
}
