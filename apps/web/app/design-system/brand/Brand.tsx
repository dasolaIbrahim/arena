"use client";
// The brand book as web UI (owner, 19 Dec 2026: "add the brand identity document as a 5th module or menu where it opend
// the brand identity in web ui.. using everything in the final brand identity document"). Source: the final edition,
// docs/source/ARENA_Brand_Identity_Final_ed2.pdf (69 pages), folded into docs/15_brand_final.md. One tab per chapter, in
// the book's order, in the book's own words. The mark, the lockups, the badges, the pins and the reveal are drawn live
// from @arena/brand and the tokens, so this page can never drift from the product.
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  AppIcon, CENTRE_BAR, DOT, HEAD_PATH, LOCKUP, Logo, MapPin, MARK_BOX, PIN_VIEWBOX, PinMark, PinShape, PITCH_CUT,
  StatusSymbol, Wordmark, WORDMARK, type Sport, type Status,
} from "@arena/brand";
import { en } from "@arena/copy";
import { brand, font, motion, palette } from "@arena/tokens";
import { Button, Icon, Rows, StatusBadge } from "@arena/ui-web";
import { AppPage } from "../AppPage";
import ds from "../ds.module.css";
import s from "./brand.module.css";

type IconName = ComponentProps<typeof Icon>["name"];
type Ground = "black" | "night" | "signal" | "chalk";
const ground = (g: Ground) => `var(--palette-${g})`;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

/* ── Small pieces ─────────────────────────────────────────────────────────── */

function Section({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className={s.section}>
      <h2 className="t-title-l">{title}</h2>
      {lead && <p className={`t-body ${ds.muted} ${ds.measure}`}>{lead}</p>}
      {children}
    </section>
  );
}

function Sub({ children }: { children: ReactNode }) {
  return <h3 className={`t-label ${ds.muted}`}>{children}</h3>;
}

function Figure({ value, line }: { value: ReactNode; line: string }) {
  return (
    <div className={ds.pair}>
      <span className="t-score-m">{value}</span>
      <span className={`t-caption ${ds.muted}`}>{line}</span>
    </div>
  );
}

/** A name and its line, side by side (the Overview's rule row). */
function Rule({ name, line }: { name: ReactNode; line: ReactNode }) {
  return (
    <div className={ds.rule}>
      <span className="t-body-strong">{name}</span>
      <span className={`t-body ${ds.muted}`}>{line}</span>
    </div>
  );
}

/** A name over its line. */
function Pair({ name, line }: { name: ReactNode; line: ReactNode }) {
  return (
    <div className={ds.pair}>
      <span className="t-body-strong">{name}</span>
      <span className={`t-caption ${ds.muted}`}>{line}</span>
    </div>
  );
}

/* ── 01 Logo ──────────────────────────────────────────────────────────────── */

const ANATOMY = [
  ["The head", "A stadium seen from above, four wide to three high. It makes this pin ARENA's and no one else's"],
  ["The pitch", "The field of play, cut into the head. It says this is a place to play"],
  ["The live dot", "Signal green, set into the right shoulder. Someone is playing there now"],
  ["The point", "It drops the pin on the map. The game is here, near you"],
] as const;

const BAR_CLEAR = (PITCH_CUT.w - CENTRE_BAR.w) / 2;
const CONSTRUCTION = [
  ["Stadium", `${brand.mark.head[0]} by ${brand.mark.head[1]} units with round ends. This is the head`],
  ["Flanks", "Straight lines from each end down to the tip"],
  ["Pitch", `${brand.mark.pitchCut[0]} by ${brand.mark.pitchCut[1]}, cut out of the centre of the head`],
  ["Centre bar", `${brand.mark.centreBar[0]} by ${brand.mark.centreBar[1]}, with ${BAR_CLEAR} units of space all round`],
  ["Live dot", `${brand.mark.dotRadius * 2} across, set into a ${brand.mark.dotRing} unit cut`],
] as const;

/** The construction drawing, live from the numbers the mark is drawn with. For checking the files, never for redrawing. */
function Construction() {
  const g = brand.mark.grid;
  const lines = Array.from({ length: g / 4 + 1 }, (_, i) => i * 4);
  return (
    <svg viewBox={`0 0 ${g} ${g}`} className={s.drawing} role="img" aria-label={`The Live Pin on its ${g}-unit construction grid`}>
      <g stroke="var(--color-line-default)" strokeWidth={0.12}>
        {lines.map((v) => <line key={`x${v}`} x1={v} y1={0} x2={v} y2={g} />)}
        {lines.map((v) => <line key={`y${v}`} x1={0} y1={v} x2={g} y2={v} />)}
      </g>
      <rect x={MARK_BOX.x} y={MARK_BOX.y} width={MARK_BOX.w} height={MARK_BOX.h} fill="none" stroke="var(--color-line-strong)" strokeWidth={0.2} strokeDasharray="0.8 0.8" />
      <g fill="none" stroke="var(--color-brand-pin)" strokeWidth={0.5} strokeLinejoin="round">
        <path d={HEAD_PATH} />
        <rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} />
        <rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} />
      </g>
      <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="none" stroke="var(--color-line-strong)" strokeWidth={0.2} strokeDasharray="0.8 0.8" />
      <circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill="var(--color-brand-live)" />
    </svg>
  );
}

const LOCKUPS = [
  { name: "Horizontal lockup", line: "The default. Use it wherever there's room beside the pin: headers, posters, the website, documents, the end of a film", el: <Logo size={40} /> },
  { name: "Stacked lockup", line: "Square and tall spaces: title cards, the end of a film, merchandise", el: <Logo variant="stacked" size={72} /> },
  { name: "Mark", line: "Small spaces, and places that already say ARENA: the app icon, the map, avatars", el: <Logo variant="mark" size={64} /> },
  { name: "Wordmark", line: "Only when the pin is already nearby, or in a line of text such as a legal footer", el: <Logo variant="wordmark" size={40} /> },
];

const VERSIONS: Array<{ name: string; line: string; ground: Ground; pin: Ground; dot: "live" | "mono"; ring?: boolean }> = [
  { name: "Colour on Black", line: "The primary logo", ground: "black", pin: "chalk", dot: "live" },
  { name: "Colour on Night", line: "The second dark ground", ground: "night", pin: "chalk", dot: "live" },
  { name: "Black on Signal", line: "The dot keeps a Black ring", ground: "signal", pin: "black", dot: "live", ring: true },
  { name: "Colour on Chalk", line: "The light variant", ground: "chalk", pin: "black", dot: "live" },
  { name: "Chalk, one colour", line: "When colour isn't possible", ground: "black", pin: "chalk", dot: "mono" },
  { name: "Black, one colour", line: "Print in one ink, light grounds", ground: "chalk", pin: "black", dot: "mono" },
];

/** The lockup on a Signal ground: the dot's cut ring is filled Black so the dot still reads (book p 14). */
function LockupWithRing({ size, color, ring }: { size: number; color: string; ring: string }) {
  const C = size / LOCKUP.markC;
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  return (
    <span role="img" aria-label="ARENA" className={s.lockup} style={{ gap: LOCKUP.gapC * C }}>
      <svg viewBox={PIN_VIEWBOX} width={w} height={size} style={{ display: "block", overflow: "visible" }} aria-hidden>
        <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill={ring} />
        <PinShape fill={color} dot="live" />
      </svg>
      <Wordmark cap={C} color={color} />
    </span>
  );
}

/** The horizontal lockup's width in C: mark, gap, wordmark. */
const LOCKUP_WIDTH_C = LOCKUP.markC * (MARK_BOX.w / MARK_BOX.h) + LOCKUP.gapC + WORDMARK.widthC;
const WORDMARK_MIN_CAP = brand.minPx.wordmark / WORDMARK.widthC;
const MINIMUMS = [
  { el: <Logo variant="mark" size={brand.minPx.mark} />, name: `${brand.minPx.mark} px · Mark`, line: "6 mm in print. Smaller than 24 px, use the app icon instead" },
  { el: <Logo size={(brand.minPx.lockup / LOCKUP_WIDTH_C) * LOCKUP.markC} />, name: `${brand.minPx.lockup} px wide · Horizontal lockup`, line: "25 mm in print. The pitch still reads at this size" },
  { el: <Logo variant="stacked" size={(brand.minPx.stacked / WORDMARK.widthC) * LOCKUP.stackedMarkC} />, name: `${brand.minPx.stacked} px wide · Stacked lockup`, line: "18 mm in print. Any smaller, switch to the horizontal lockup" },
  { el: <Wordmark cap={WORDMARK_MIN_CAP} title="ARENA" />, name: `${brand.minPx.wordmark} px wide · Wordmark`, line: `18 mm in print. The capitals are ${Math.round(WORDMARK_MIN_CAP)} px tall here` },
];

const MISUSE = [
  ["Don't stretch it", "Scale it as one piece. The head is always four to three"],
  ["Don't rotate it", "The point faces straight down, like a pin on a map"],
  ["Don't recolour the dot", "The dot is always Signal green. Any other colour means something else"],
  ["Don't move the dot", "It sits in its cut on the right shoulder and nowhere else"],
  ["Don't redraw or round the pin", "A round head is any map pin. Use the files, never a copy"],
  ["Don't outline it", "The pin is solid. An outline loses the pitch at small sizes"],
  ["Don't add shadows or glows", "Flat colour only, on screen and in print"],
  ["Don't fill it with a gradient", "One flat colour for the body, Signal for the dot"],
  ["Don't drop it on a busy photo", "Find a calm area or add the Black scrim"],
  ["Don't type the name", "The wordmark is drawn. Use the lockup file, never live text"],
  ["Don't put status colours on the pin", "Status colours live on badges. The pin never turns red or amber"],
  ["Don't lose it in the ground", "A dark pin on Black disappears. Stick to the approved pairs"],
] as const;

const CLEAR_LOCKUP_SIZE = 40;
const CLEAR_MARK_SIZE = 56;

function PinChapter() {
  return (
    <div className={s.chapter}>
      <Section title="The Live Pin" lead="There's a game near you, and it's on now. One shape that works on a map, on a phone and on a wall.">
        <div className={s.construction}>
          <div className={s.stage} style={{ background: ground("black") }}>
            <PinMark size={160} title="The Live Pin, the primary logo: Chalk pin, Signal dot, on Black" />
          </div>
          <Rows pad={14}>
            {ANATOMY.map(([k, v], i) => <Rule key={k} name={`${i + 1} · ${k}`} line={v} />)}
          </Rows>
        </div>
        <p className={`t-caption ${ds.muted}`}>The primary logo: Chalk pin, Signal dot, on Black</p>
      </Section>

      <Section title="Construction" lead={`Five parts on a ${brand.mark.grid}-unit grid. Use this drawing to check the files, never to redraw the pin.`}>
        <div className={s.construction}>
          <Construction />
          <Rows pad={14}>
            {CONSTRUCTION.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
          </Rows>
        </div>
        <div className={s.figures}>
          <Figure value={brand.mark.grid} line="units on the grid" />
          <Figure value="4:3" line="the head, a stadium from above" />
          <Figure value={brand.mark.dotRadius * 2} line="units across the live dot" />
          <Figure value="2.17" line={`px for the walls when the mark is ${brand.minPx.mark} px tall`} />
        </div>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>Scale the mark as one piece. These numbers are for checking the files, never for redrawing.</p>
      </Section>

      <Section title="Lockups" lead="The horizontal lockup is the default. Use it wherever there's room beside the pin.">
        <div className={s.cols2}>
          {LOCKUPS.map((l) => (
            <div key={l.name} className={s.figure}>
              <div className={s.stage}>{l.el}</div>
              <Pair name={l.name} line={l.line} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Lockup geometry" lead="C is the height of the capitals. The parts are locked together in the files, so never re-space them by eye.">
        <div className={s.stage}><Logo size={64} /></div>
        <div className={s.figures}>
          <Figure value={`${WORDMARK.widthC} C`} line="The wordmark's width" />
          <Figure value={`${LOCKUP.markC} C`} line="The mark's height beside the wordmark" />
          <Figure value={`${LOCKUP.gapC} C`} line="From the dot to the A" />
          <Figure value={`${LOCKUP.stackedMarkC} C`} line={`The mark's height in the stacked lockup, ${LOCKUP.stackedGapC} C above the caps`} />
        </div>
      </Section>

      <Section title="Colour versions" lead="Chalk with the Signal dot on Black is the primary logo. Use it wherever you can.">
        <div className={s.cols3}>
          {VERSIONS.map((v) => (
            <div key={v.name} className={s.figure}>
              <div className={s.tile} style={{ background: ground(v.ground) }}>
                {v.ring ? <LockupWithRing size={28} color={ground(v.pin)} ring={ground("black")} /> : <Logo size={28} color={ground(v.pin)} dot={v.dot} />}
              </div>
              <Pair name={v.name} line={v.line} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="On photography" lead="Put the logo on a calm, dark part of the picture. When the picture is bright or busy, lay a Black scrim under the logo. Chalk stays easy to read.">
        <div className={s.photo}>
          <img src="/tiles/hoops-night.jpg" alt="A basketball court under floodlights at night, with the ARENA lockup in its dark lower corner" loading="lazy" />
          <span className={s.scrim} aria-hidden />
          <span className={s.onPhoto}><Logo size={28} /></span>
        </div>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>The scrim runs from clear to 72% Black over the lower 55% of the picture. Mirror it when the logo sits at the top.</p>
      </Section>

      <Section title="Clear space" lead="X is the live dot with its ring. Keep X clear on every side, at every size. Nothing enters it.">
        <div className={s.cols2}>
          <div className={s.figure}>
            <div className={s.stage}>
              <span className={s.clear} style={{ padding: brand.clearSpace.lockup * (CLEAR_LOCKUP_SIZE / LOCKUP.markC) }}><Logo size={CLEAR_LOCKUP_SIZE} /></span>
            </div>
            <Pair name="Lockups" line="X is half the height of the capitals" />
          </div>
          <div className={s.figure}>
            <div className={s.stage}>
              <span className={s.clear} style={{ padding: brand.clearSpace.mark * CLEAR_MARK_SIZE }}><Logo variant="mark" size={CLEAR_MARK_SIZE} /></span>
            </div>
            <Pair name="Mark" line={`X is ${brand.clearSpace.mark} of the mark's height`} />
          </div>
        </div>
      </Section>

      <Section title="Minimum sizes" lead="Below these sizes the pitch and the dot start to close up. Pixels on screen, millimetres in print. Everything here is at actual size.">
        <Rows pad={16}>
          {MINIMUMS.map((m) => (
            <div key={m.name} className={s.minRow}>
              <span className={s.minSpecimen}>{m.el}</span>
              <Pair name={m.name} line={m.line} />
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Misuse" lead="Twelve things the book shows wrong on purpose. Use the files as they are. If you're ever unsure, use the primary logo on Black. It's always right.">
        <div className={s.dont}>
          {MISUSE.map(([k, v]) => <Pair key={k} name={k} line={v} />)}
        </div>
      </Section>
    </div>
  );
}

/* ── 02 Colour and type ───────────────────────────────────────────────────── */

const PALETTE: Array<{ name: string; hex: string; cmyk: string; job: string }> = [
  { name: "Signal", hex: palette.signal, cmyk: "85 0 46 11", job: "The main green. The live dot, key buttons, highlights and big colour fields" },
  { name: "Black", hex: palette.black, cmyk: "9 0 9 96", job: "The base. Most screens, posters and films start here" },
  { name: "Night", hex: palette.night, cmyk: "75 0 27 77", job: "The second ground. Cards, panels, maps and the app icon" },
  { name: "Pitch", hex: palette.pitch, cmyk: "80 0 37 38", job: "A small supporting green for pills, icon tiles and charts" },
  { name: "Chalk", hex: palette.chalk, cmyk: "0 1 4 5", job: "Type and the logo on dark grounds, and the light variant's ground" },
  { name: "Mint", hex: palette.mint, cmyk: "8 0 5 6", job: "Quiet panels and tints in the light variant" },
  { name: "Stone", hex: palette.stone, cmyk: "5 0 3 43", job: "Secondary text on Black, and dividers" },
];

const SHARE: Array<[string, string, number]> = [
  ["Black", palette.black, 40], ["Night", palette.night, 22], ["Signal", palette.signal, 18], ["Chalk", palette.chalk, 10],
  ["Pitch", palette.pitch, 4], ["Mint", palette.mint, 4], ["Stone", palette.stone, 2],
];

const PAIRS: Array<{ name: string; fg: string; bg: string; line: string; dotOnly?: boolean }> = [
  { name: "Chalk on Black", fg: palette.chalk, bg: palette.black, line: "Easy to read at any size. Headlines, body text, the logo" },
  { name: "Chalk on Night", fg: palette.chalk, bg: palette.night, line: "Easy to read at any size. Cards, panels, the app icon" },
  { name: "Black on Signal", fg: palette.black, bg: palette.signal, line: "Easy to read at any size. Buttons, badges, colour fields" },
  { name: "Signal on Black", fg: palette.signal, bg: palette.black, line: "Easy to read at any size. Live labels and big numbers" },
  { name: "Black on Chalk", fg: palette.black, bg: palette.chalk, line: "Easy to read at any size. The light variant" },
  { name: "Stone on Black", fg: palette.stone, bg: palette.black, line: "Fine for text at any size. Secondary text and captions" },
  { name: "Black on Pitch", fg: palette.black, bg: palette.pitch, line: "Fine for text at any size. Available and booked pills" },
  { name: "Signal on Chalk", fg: palette.signal, bg: palette.chalk, line: "Never for text. The dot only", dotOnly: true },
];

function ColourChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Signal" lead="ARENA's main green. It lights the live dot, the main buttons and the biggest moments in the brand.">
        <div className={s.signal}>
          <span className={s.signalChip} aria-hidden />
          <div className={s.figures}>
            <Figure value={palette.signal} line="HEX" />
            <Figure value={rgb(palette.signal)} line="RGB" />
            <Figure value="85 0 46 11" line="CMYK" />
          </div>
        </div>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>In the app it stays rare: the one main button, the live dot and live labels. Never a large background (owner, 18 Dec 2026).</p>
      </Section>

      <Section title="Palette" lead="Seven colours. Black is the base, Night the second ground, and Signal brings it to life.">
        <Rows pad={14}>
          {PALETTE.map((c) => (
            <div key={c.name} className={s.swatchRow}>
              <span className={ds.chip} style={{ background: c.hex }} />
              <Pair name={c.name} line={c.job} />
              <span className={`t-caption ${ds.muted} ${s.mono} ${s.values}`}><span>{c.hex}</span><span>RGB {rgb(c.hex)}</span><span>CMYK {c.cmyk}</span></span>
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Dark first" lead="Black and Night carry most of every screen, poster and film. Signal brings it to life.">
        <div className={s.share} role="img" aria-label={SHARE.map(([n, , p]) => `${n} ${p}%`).join(", ")}>
          {SHARE.map(([n, hex, p]) => <span key={n} style={{ width: `${p}%`, background: hex }} />)}
        </div>
        <div className={s.legend}>
          {SHARE.map(([n, hex, p]) => (
            <span key={n} className={`t-caption ${s.legendItem}`}><span className={s.legendDot} style={{ background: hex }} />{n} {p}%</span>
          ))}
        </div>
        <p className={`t-caption ${ds.muted}`}>A typical screen, poster or film frame</p>
      </Section>

      <Section title="Checked pairs" lead="Kick-off 7 pm, set in every pair the brand uses. Seven read at any size; one is never for text.">
        <div className={s.pairs}>
          {PAIRS.map((p) => (
            <div key={p.name} className={s.figure}>
              <div className={s.pairSample} style={{ background: p.bg, color: p.fg }}>
                {p.dotOnly ? <StatusSymbol status="live" size={20} /> : <span className="t-title-m">Kick-off 7 pm</span>}
              </div>
              <Pair name={p.name} line={p.line} />
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

const WEIGHTS = [
  { cls: "t-lede", text: "Book a court", line: "Regular, 400. Everything you read" },
  { cls: "t-title-m", text: "Book a court", line: "SemiBold, 600. Names, labels and emphasis" },
  { cls: "t-display-m", text: "Book a court", line: "ExtraBold, 800. Display, always in capitals" },
];

const SCALE: Array<{ key: keyof typeof font.scale; cls: string; text: string; role: string }> = [
  { key: "displayXL", cls: "t-display-xl", text: "Play", role: "Display" },
  { key: "displayL", cls: "t-display-l", text: "Play tonight", role: "Display" },
  { key: "displayM", cls: "t-display-m", text: "Book your slot", role: "Display, the app's headline" },
  { key: "titleL", cls: "t-title-l", text: "Two slots left at 7 pm, ₦3,000 each", role: "Title" },
  { key: "lede", cls: "t-lede", text: "8 people are playing right now, 1.2 km away", role: "Lede" },
  { key: "body", cls: "t-body", text: "Book a half-court in Yaba by the hour and split it with your team", role: "Body" },
  { key: "caption", cls: "t-caption", text: "Basketball, floodlit, open till 11 pm", role: "Caption" },
];

function TypeChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Sora ExtraBold" lead="Weight 800, always in capitals. Round, open and sure of itself, like the numbers on a scoreboard.">
        <p className={s.alphabet}>ABCDEFGHIJKLM<br />NOPQRSTUVWXYZ<br />0123456789</p>
        <p className={s.numbers}>₦3,000 · 7 PM · 1.2 KM</p>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>Headlines, scores, prices and film titles. Never body text, and never under 20 px.</p>
      </Section>

      <Section title="Display type in use">
        <p className={s.headline}>There's a game on near you</p>
        <p className={`t-caption ${ds.muted}`}>Three to six words in capitals, on two or three lines, set close.</p>
      </Section>

      <Section title="One typeface" lead="ARENA's one typeface. The same family sets a caption, a long paragraph and a poster headline.">
        <Rows pad={16}>
          {WEIGHTS.map((w) => (
            <div key={w.line} className={ds.typeRow}>
              <span className={w.cls}>{w.text}</span>
              <span className={`t-caption ${ds.muted}`}>{w.line}</span>
            </div>
          ))}
        </Rows>
        <p className={`t-body ${ds.muted} ${ds.measure}`}>Sentence case everywhere. Tabular figures for prices, times and scores. Money as ₦3,000 and time as 7 pm.</p>
      </Section>

      <Section title="Type scale" lead="The book runs seven sizes, from a caption to a cover: 264 · 200 · 112 · 60 · 32 · 24 · 18. The app runs six: 56 · 40 · 24 · 20 · 17 · 14, nothing in between.">
        <Rows pad={20}>
          {SCALE.map((r) => {
            const x = font.scale[r.key] as { size: number; line: number; weight: number };
            return (
              <div key={r.key} className={ds.typeRow}>
                <span className={`${r.cls} ${ds.specimen}`}>{r.text}</span>
                <span className={`t-caption ${ds.muted}`}>{r.role} · {x.size}/{x.line} · {x.weight}</span>
              </div>
            );
          })}
        </Rows>
      </Section>

      <Section title="The licence" lead="Copyright 2019 The Sora Project Authors. SIL Open Font License 1.1.">
        <p className={`t-body ${ds.muted} ${ds.measure}`}>The licence lets ARENA use Sora in the app, on the web, in print and in film, and ship it inside the app. It can't be sold on its own, and a changed version needs a new name.</p>
      </Section>
    </div>
  );
}

/* ── 03 System ────────────────────────────────────────────────────────────── */

const STATUSES: Array<[Status, string, string]> = [
  ["live", "Live", "People are playing now"],
  ["available", "Available", "You can book a slot"],
  ["booked", "Booked", "Your slot is confirmed"],
  ["full", "Full", "No slots left today"],
  ["ask", "Ask", "Ask the venue owner"],
  ["closed", "Closed", "This arena is closed"],
];
const ON_THE_MARK: Record<Status, string> = { live: "Live, 8 playing", available: "Free at 6 pm", booked: "Booked, Thu 7 pm", full: "Full tonight", ask: "Ask the venue", closed: "Closed till Friday" };
const STATUS_RULES = [
  ["Never colour alone", "Each status has its own glyph, so it reads in greyscale and for people who can't tell red from green"],
  ["Badges only", "Status colours sit on badges and pills. Never on the pin, the wordmark, buttons or grounds"],
  ["One at a time", "A pin or a card shows its most urgent status. Live comes before Booked, Booked before Available"],
] as const;

function StatusChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Six badges" lead="Six badges tell people what's happening at a court before they tap. Each one is a colour and a glyph.">
        <Rows pad={14}>
          {STATUSES.map(([st, label, means]) => (
            <div key={st} className={s.statusRow}>
              <span><StatusBadge status={st} size="full">{label}</StatusBadge></span>
              <span className={`t-body ${ds.muted}`}>{means}</span>
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Three rules">
        <Rows pad={14}>
          {STATUS_RULES.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
      </Section>

      <Section title="On the mark" lead="A status badge takes the live dot's place, inside its cut, with a ring in the ground colour. The pin never changes.">
        <div className={s.statusMarks}>
          {STATUSES.map(([st, label]) => (
            <div key={st} className={s.markItem}>
              <PinMark size={64} status={st} title={`ARENA, ${label}`} />
              <StatusBadge status={st} size="compact">{ON_THE_MARK[st]}</StatusBadge>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

const SPORTS: Array<[Sport, string]> = [
  ["football5", "Football, 5-a-side"], ["basketball", "Basketball"], ["tennis", "Tennis"], ["padel", "Padel"],
  ["volleyball", "Volleyball"], ["track", "Track and field"], ["swimming", "Swimming"],
];
const APP_ICON_SPEC = [
  ["Ground", "Night, flat, edge to edge"],
  ["Pin", `Chalk, from the mark file, ${brand.appIcon.pinHeight * 100}% of the icon's height`],
  ["Dot", "Signal green at every size"],
  ["iOS", "One square master at 1024 px, plus dark and tinted versions. The system rounds the corners"],
  ["Android", "An adaptive icon. The pin stays inside the safe circle, so every launcher shape keeps it whole"],
  ["Web", "A favicon, and touch icons for phones and tablets"],
] as const;
const ICON_RULES = [
  ["Grid", "24 by 24, drawn inside 2 to 22"],
  ["Stroke", "1.75 at 24 px, with round ends and corners"],
  ["Corners", "Radius 2, like the pin's rounded pitch"],
  ["Sports", "The court seen from above, like the pin"],
  ["Colour", "One colour, taken from the text beside it"],
] as const;
const ICON_GROUPS: Array<[string, Array<[IconName, string]>]> = [
  ["Sports", [["pitch", "Football"], ["basketball", "Basketball"], ["tennis", "Tennis"], ["volleyball", "Volleyball"], ["padel", "Padel"], ["track", "Track and field"], ["pool", "Swimming"]]],
  ["Amenities", [["floodlights", "Floodlights"], ["showers", "Showers"], ["parking", "Parking"], ["tuck_shop", "Tuck shop"], ["seating", "Seating"], ["cctv", "CCTV"], ["accessible", "Accessibility"], ["verified", "Verified arena"], ["location", "Location pin"]]],
  ["Navigation", [["home", "Home"], ["search", "Search"], ["map", "Map"], ["list", "List"], ["filter", "Filter"], ["tournaments", "Tournaments"], ["live", "Live feed"], ["notifications", "Notifications"], ["profile", "Profile"], ["bookings", "Bookings"]]],
];
const ICON_SIZES = [16, 20, 24, 32] as const;
/** iOS rounds its icons at about 22% of the side; a circle is the strictest Android launcher shape. In 76-unit icon space. */
const IOS_RADIUS = Math.round(brand.appIcon.square * 0.22);

function PinsChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Pins by sport" lead="One pin for every sport. The head, the point and the dot never change. Only the court inside does.">
        <div className={s.marks}>
          {SPORTS.map(([sport, name]) => (
            <div key={sport} className={s.markItem}>
              <MapPin sport={sport} size={48} title={name} />
              <span className="t-caption">{name}</span>
            </div>
          ))}
        </div>
        <Sub>Adding a sport</Sub>
        <p className={`t-body ${ds.muted} ${ds.measure}`}>
          Keep the head, the point and the dot. Draw the court from above in the window where the pitch was, with lines {brand.mapPin.lineUnits} units thick. Never a ball or a player.
          Map pins run from {brand.mapPin.px[0]} to {brand.mapPin.px[1]} px. Smaller than that, use the plain mark.
        </p>
      </Section>

      <Section title="App icon" lead="The mark on Night with the dot lit. On a home screen it's the one bright point in a row of icons.">
        <div className={s.appIcons}>
          <Pair name={<AppIcon size={96} radius={IOS_RADIUS} />} line="iOS, default" />
          <Pair name={<AppIcon size={96} radius={brand.appIcon.square / 2} />} line="Android, circle" />
          <Pair name={<AppIcon size={96} />} line="The square master" />
          <Pair name={<span className={s.sizes}><AppIcon size={32} radius={IOS_RADIUS} /><AppIcon size={16} radius={IOS_RADIUS} /></span>} line="Browser tab" />
        </div>
        <Rows pad={12}>
          {APP_ICON_SPEC.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>Small sizes: one colour where the system asks for it, as in the Android status bar.</p>
      </Section>

      <Section title="Icon rules">
        <Rows pad={12}>
          {ICON_RULES.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
        <div className={s.sizes}>
          {ICON_SIZES.map((n) => (
            <span key={n} className={s.iconItem}><Icon name="map" size={n} /><span className={`t-caption ${ds.muted}`}>{n} px</span></span>
          ))}
        </div>
      </Section>

      <Section title="Icon set" lead="Thirty-two icons drawn to the same grid, stroke and corners as the pin, so they sit beside the logo without a seam.">
        {ICON_GROUPS.map(([group, icons]) => (
          <div key={group} className={ds.group}>
            <Sub>{group}</Sub>
            <div className={s.icons}>
              {icons.map(([name, label]) => (
                <span key={name} className={s.iconItem}><span className={s.iconBox}><Icon name={name} size={24} /></span><span className="t-caption">{label}</span></span>
              ))}
            </div>
          </div>
        ))}
        <div className={ds.group}>
          <Sub>Status</Sub>
          <div className={s.icons}>
            {STATUSES.map(([st, label]) => (
              <span key={st} className={s.iconItem}><span className={s.iconBox}><StatusSymbol status={st} size={24} /></span><span className="t-caption">{label}</span></span>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}

/* ── 05 Motion and voice ──────────────────────────────────────────────────── */

const REVEAL_STEPS: Array<[number, string]> = [
  [motion.reveal.pinIn[0], "The pin fades up"],
  [motion.reveal.pinIn[1], "The pin is set"],
  [motion.reveal.wordmarkIn[0], "The wordmark slides in"],
  [motion.reveal.wordmarkIn[1], "The wordmark is set"],
  [motion.reveal.dotOn[0], "The dot lights"],
];
const REVEAL_SIZE = 64;

/** The reveal from the book (p 59), performed with the real parts: the pin body, the wordmark, then the dot. */
function Reveal() {
  const last = REVEAL_STEPS.length - 1;
  const [step, setStep] = useState(last);
  const timers = useRef<number[]>([]);
  const id = useId();
  const maskId = `reveal${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const play = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(last);
      return;
    }
    setStep(-1);
    // Everything hides over one change, then the book's timeline runs from there.
    REVEAL_STEPS.forEach(([at], i) => timers.current.push(window.setTimeout(() => setStep(i), at + motion.duration.change)));
  };

  const C = REVEAL_SIZE / LOCKUP.markC;
  const w = (REVEAL_SIZE * MARK_BOX.w) / MARK_BOX.h;
  return (
    <div className={s.reveal}>
      <div className={s.revealStage}>
        <span className={s.lockup} style={{ gap: LOCKUP.gapC * C }} role="img" aria-label="ARENA">
          <svg viewBox={PIN_VIEWBOX} width={w} height={REVEAL_SIZE} style={{ display: "block", overflow: "visible", color: "var(--color-brand-pin)" }} aria-hidden>
            <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={-2} width={48} height={50}>
              <path d={HEAD_PATH} fill="#fff" />
              <rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} fill="#000" />
              <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="#000" />
            </mask>
            <g className={`${s.part} ${step >= 0 ? "" : s.hidden}`}>
              <path d={HEAD_PATH} fill="currentColor" mask={`url(#${maskId})`} />
              <rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} fill="currentColor" />
            </g>
            <circle className={`${s.dot} ${step >= last ? "" : s.hidden}`} cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill="var(--color-brand-live)" />
          </svg>
          <Wordmark cap={C} className={`${s.part} ${step >= 2 ? "" : `${s.hidden} ${s.slid}`}`} />
        </span>
      </div>
      <Rows pad={10}>
        {REVEAL_STEPS.map(([at, line], i) => (
          <div key={at} className={`${s.step} ${i <= step ? "" : ds.muted}`}>
            <span className="t-body-strong tnum">{at} ms</span>
            <span className="t-body">{line}</span>
          </div>
        ))}
      </Rows>
      <div className={ds.motionFoot}>
        <Button variant="secondary" size="m" onClick={play}>Play</Button>
        <span className={ds.liveDot}>
          <StatusSymbol status="live" size={24} pulse />
          <span className={`t-caption ${ds.muted}`}>The live dot: 1 → {motion.pulse.scaleTo} over {motion.duration.pulse} ms, at most every {motion.duration.pulseEvery / 1000} s</span>
        </span>
      </div>
    </div>
  );
}

const DURATIONS = [
  [motion.duration.feedback, "Feedback, like a tap"],
  [motion.duration.change, "A change on screen"],
  [motion.duration.enter, "Something that enters"],
] as const;
const EXPLAINERS = [
  ["Game tonight", "A warm Lagos night, and a game already on"],
  ["Book a court", "From the map to a booked slot in a few taps"],
  ["Run a tournament", "Teams, fixtures and the final score"],
  ["Own a court", "For venue owners: list a court, fill the slots"],
] as const;
const BEATS = ["Game tonight?", "Find a court", "See who's playing", "Book your slot", "Then go play", "Share the game", "End card"];

function MotionChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Motion" lead="Motion is the live dot coming on. Everything else moves as little as it can.">
        <Reveal />
      </Section>

      <Section title="Three durations, one easing" lead="One easing for everything: a quick start and a long, soft stop. No bounce. The live dot pulses at most once every two seconds, and only while something is live. With reduced motion on, the dot stays lit and still.">
        <Rows pad={14}>
          {DURATIONS.map(([ms, line]) => <Rule key={ms} name={<span className="tnum">{ms} ms</span>} line={line} />)}
        </Rows>
        <p className={`t-caption ${ds.muted}`}>cubic-bezier({motion.easing.brand.join(", ")})</p>
      </Section>

      <Section title="Explainer series" lead="Four short films under one mark, each with its own look. Nine by sixteen, with voice-over and original music.">
        <Rows pad={14}>
          {EXPLAINERS.map(([k, v], i) => <Rule key={k} name={<span><span className="tnum">0{i + 1}</span> · {k}</span>} line={v} />)}
        </Rows>
      </Section>

      <Section title="Launch film" lead="Seven beats in 26 seconds: a question, the app in four steps, and the end card. There's a 15 second cut for stories and a 12 second version for X.">
        <div className={s.figures}>
          <Figure value="26 s" line="The launch film, nine by sixteen" />
          <Figure value="15 s" line="The cut for stories and ads" />
          <Figure value="12 s" line="The version for X" />
        </div>
        <p className={`t-body ${ds.muted}`}>{BEATS.map((b, i) => `0${i + 1} ${b}`).join(" · ")}</p>
      </Section>
    </div>
  );
}

const TONE = [
  ["Short", "Verb first, one idea per line", "Book a court"],
  ["Specific", "A place, a time, a distance or a score", "Yaba Court, 7 pm, 1.2 km"],
  ["Local", "Lagos names, Lagos time, Naira", "5-a-side in Surulere"],
  ["Calm", "Sure, fair and friendly. No shouting, no exclamation marks", "Your slot is locked in"],
] as const;
const WORDS = [
  ["players", "users"], ["court, pitch", "facility"], ["book a slot", "make a reservation"], ["it's on", "event in progress"],
  ["near you", "in your vicinity"], ["7 pm", "19:00 hrs"], ["₦3,000", "NGN 3000.00"], ["your team", "your squad of sports enthusiasts"],
] as const;
const HEADLINES = ["Tap the green dot", "There's a game on near you", "It's on in Lekki", "Lights on at 8 tonight", "The game is 2.1 km away", "Your slot is locked in"];
const NOT_HEADLINES = [
  ["The ultimate sports experience!", "Hype that could be anyone's"],
  ["Revolutionising recreation in Lagos", "Nobody talks like this"],
  ["Seamless booking for sports enthusiasts", "Company words. Say what happens"],
  ["Click here to sign up today.", "A weak ask, and a full stop on a headline"],
] as const;
const NOTIFICATIONS = [
  { ...en.notify.liveNow, text: en.notify.liveNow.body(8, "basketball", "Yaba Court", "1.2 km") },
  { ...en.notify.booked, text: en.notify.booked.body("Thursday, 7 pm", "Pitch 2") },
  { ...en.notify.fullTonight, text: en.notify.fullTonight.body("Yaba Court", "Ilupeju", "8 pm", "3.4 km") },
  { ...en.notify.slotOpened, text: en.notify.slotOpened.body("Lekki Five", "6 pm", "5-a-side") },
  { ...en.notify.closedToday, text: en.notify.closedToday.body("Ajah Turf", "Friday") },
];

function VoiceChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Voice and tone" lead="ARENA talks like the captain who organises the game: short, specific and on your side.">
        <Rows pad={16}>
          {TONE.map(([k, v, eg]) => (
            <div key={k} className={ds.rule}>
              <Pair name={k} line={v} />
              <span className="t-title-m">{eg}</span>
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Words we use">
        <div className={s.words}>
          <Sub>Write</Sub>
          <Sub>Not</Sub>
        </div>
        <Rows pad={12}>
          {WORDS.map(([yes, no]) => (
            <div key={yes} className={s.words}>
              <span className="t-body-strong">{yes}</span>
              <span className={`t-body ${ds.muted}`}>{no}</span>
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Headlines" lead="Name a place, a time or an action. Keep it to six words, and let the capitals do the shouting.">
        <div className={ds.group}>
          {HEADLINES.map((h) => <p key={h} className="t-display-m">{h}</p>)}
        </div>
        <Sub>Not these</Sub>
        <Rows pad={12}>
          {NOT_HEADLINES.map(([h, why]) => (
            <div key={h} className={ds.rule}>
              <span className={`t-body ${ds.muted}`}>{h}</span>
              <span className={`t-caption ${ds.muted}`}>{why}</span>
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Notifications" lead="Every notification carries the app icon and the same status badge as the app, so people know what happened before they read a word.">
        <Rows pad={16}>
          {NOTIFICATIONS.map((n) => (
            <div key={n.title} className={s.notif}>
              <AppIcon size={40} radius={IOS_RADIUS} outline />
              <div className={ds.pair}>
                <StatusBadge status={n.status} size="compact">{n.title}</StatusBadge>
                <span className="t-body">{n.text}</span>
              </div>
            </div>
          ))}
        </Rows>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>On Android the status bar shows the mark in one colour, because the system asks for it.</p>
      </Section>
    </div>
  );
}

/* ── 04 In use ────────────────────────────────────────────────────────────── */

const IN_PRODUCT = [
  ["Find", "Every court near you on one map, with the live ones lit"],
  ["See who's playing", "Who's there, and how many slots are left"],
  ["Book", "Pick a time and pay in one tap"],
  ["Share", "The final score as a card, ready for the group chat"],
] as const;
const PHOTO_RULES = [
  ["Lagos players, Lagos courts", "Beaches, rooftops, school pitches and floodlit cages"],
  ["Floodlight and evening", "Warm pools of light with dark around them. It's where the dark brand comes from"],
  ["Warm skin, never green", "Grade for true, warm skin. Green belongs to the brand, never to a face"],
  ["In the moment", "Mid-game or just after it. A portrait works when it's warm and direct"],
] as const;
const PHOTO_DONTS = [
  ["Don't tint people green", "Green is the brand's colour, never a face's. Keep skin warm and true"],
  ["Don't grade it cold", "Our light is warm floodlight. Keep the warmth"],
  ["Don't make duotones", "Real colour for real people. A duotone turns them into a graphic"],
  ["Don't crop through a face", "Keep the whole head in, or crop well clear of it"],
  ["Don't use small files", "Use a file at least twice the size it's shown at"],
  ["Don't bury the picture", "A scrim sits under the logo only, and never darker than 72%"],
] as const;
const POSTER_PARTS = [
  ["Lockup", "Horizontal, 300 px wide, top left on the 96 px margins"],
  ["Picture", "One container, or no photo at all: the pin, a map or a bracket"],
  ["Headline", "Display capitals at 112 px, three to six words on two lines"],
  ["Support line", "Sora at 34 px. One sentence, no full stop"],
  ["Footer", "The app icon, a short line and the two store buttons"],
] as const;
const GALLERY = [
  { src: "/brand/poster-01-tap-the-green-dot.jpg", title: "01 · Tap the green dot", line: "A person on their phone, inside the pin, with the live dot on its shoulder. Dark, the default, and the light version", alt: "Poster 01, Tap the green dot: a player on their phone cut into the pin's outline, in the dark and the light version" },
  { src: "/brand/poster-02-game-on-near-you.jpg", title: "02 · There's a game on near you", line: "The map: a Night ground, streets as soft lines, Chalk pins with Signal dots, one chalk pill beside the chosen pin", alt: "Poster 02, There's a game on near you: a Night-green map with chalk pins and a pill reading Live now, Legends Court" },
  { src: "/brand/poster-04-lights-on-at-8.jpg", title: "04 · Lights on at 8 tonight", line: "The circle container with the Signal dot on its rim, on a Night ground", alt: "Poster 04, Lights on at 8 tonight: a floodlit court inside a circle with a Signal dot on its rim" },
  { src: "/brand/poster-08-the-game-is-2-1-km-away.jpg", title: "08 · The game is 2.1 km away", line: "The app's own card on a photo: the pill first, the name, then where and how many are playing", alt: "Poster 08, The game is 2.1 km away: a chalk card reading Live now, Legends Court over a night court" },
  { src: "/brand/poster-09-kick-off-in-20-min.jpg", title: "09 · Kick-off in 20 min", line: "The pin at poster size, run off the edge, with the live dot as the hero", alt: "Poster 09, Kick-off in 20 min: a giant pin running off the left edge with a large Signal dot" },
  { src: "/brand/poster-10-5-a-side-tonight.jpg", title: "10 · 5-a-side tonight", line: "The match-day bill: the lockup as a masthead, then Where, Kick-off and Players, then one Available pill", alt: "Poster 10, 5-a-side tonight: the lockup above a fixture table of where, kick-off and players" },
  { src: "/brand/poster-11-13-badges-and-bracket.jpg", title: "11 · 8 playing in Yaba now · 13 · Run your own tournament", line: "The six status badges in a row under the pin, and a bracket at poster size with the pin on the winner", alt: "Posters 11 and 13: the six status badges under a large pin, and a tournament bracket of four Lagos teams" },
  { src: "/brand/on-the-street-dusk.jpg", title: "On the street", line: "Launch posters at the court, where the people who play will see them. At dusk the dark grounds still read", alt: "Two launch posters on a court at dusk: Tap the green dot and Kick-off in 20 min" },
];
const APPLICATIONS = [
  { src: "/brand/shelter-and-story.jpg", title: "A lit bus shelter at night · A story on ARENA's own channel", alt: "A lit bus shelter showing the It's on in Lekki poster at night, and a phone showing Lights on at 8 tonight as a story" },
  { src: "/brand/cap-and-plaque.jpg", title: "Cap, embroidered mark · The plaque for verified venues", alt: "A black cap with the embroidered pin, and a Night-green Verified Arena plaque hung outside a venue" },
];
const MORE_APPLICATIONS = ["The map, in hand", "Tee, stacked lockup", "Tote", "Cards, Night on the front and Chalk on the back"];

/** The four containers, drawn with the brand's own shapes; the pin one is the head path as a clip. */
function Containers() {
  const id = useId();
  const clipId = `pinclip${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const g = brand.mark.grid;
  return (
    <div className={s.containers}>
      <svg width={0} height={0} aria-hidden style={{ position: "absolute" }}>
        <clipPath id={clipId} clipPathUnits="objectBoundingBox"><path d={HEAD_PATH} transform={`scale(${1 / g})`} /></clipPath>
      </svg>
      <div className={s.figure}>
        <div className={`${s.shape} ${s.shapeRect}`}><img src="/tiles/night-run.jpg" alt="A footballer running under floodlights" loading="lazy" /></div>
        <Pair name="Rounded rectangle" line="The default. Radius 36 on a poster, 24 on panels, 16 on cards" />
      </div>
      <div className={s.figure}>
        <div className={s.shape} style={{ clipPath: `url(#${clipId})` }}>
          <img src="/tiles/night-stride.jpg" alt="A player mid-stride on a night pitch, inside the pin's outline" loading="lazy" />
          <svg className={s.shapeDot} viewBox={`0 0 ${g} ${g}`} aria-hidden>
            <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="var(--color-surface-canvas)" />
            <circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill="var(--color-brand-live)" />
          </svg>
        </div>
        <Pair name="Pin" line="The pin's own outline, with its dot. Once per layout, and large" />
      </div>
      <div className={s.figure}>
        <div className={`${s.shape} ${s.shapeArch}`}><img src="/tiles/hoops-night.jpg" alt="A floodlit basketball court, inside an arch" loading="lazy" /></div>
        <Pair name="Arch" line="The pin's head as a window. For places: courts, pitches, skylines" />
      </div>
      <div className={s.figure}>
        <div className={`${s.shape} ${s.shapeCircle}`}><img src="/tiles/avatar.jpg" alt="A player's portrait, inside a circle" loading="lazy" /></div>
        <Pair name="Circle" line="People and avatars, with the face in the middle third" />
      </div>
    </div>
  );
}

function UseChapter() {
  return (
    <div className={s.chapter}>
      <Section title="In the product" lead="Frames from the launch film. Night maps, Chalk cards, and Signal only where something is live or needs a tap.">
        <Rows pad={14}>
          {IN_PRODUCT.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
      </Section>

      <Section title="Real people, real courts" lead="Photography: Lagos players on Lagos courts, at night, under warm floodlight.">
        <Rows pad={14}>
          {PHOTO_RULES.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
        <Sub>Six things that stop a picture feeling like ARENA</Sub>
        <div className={s.dont}>
          {PHOTO_DONTS.map(([k, v]) => <Pair key={k} name={k} line={v} />)}
        </div>
      </Section>

      <Section title="Image containers" lead="Four shapes hold every photo. The rounded rectangle is the default and the others come from the pin.">
        <Containers />
      </Section>

      <Section title="Poster system" lead="Every poster is built from five parts on one grid, 1200 by 1800 px. Dark is the default, and each layout has a light version.">
        <Rows pad={14}>
          {POSTER_PARTS.map(([k, v], i) => <Rule key={k} name={<span><span className="tnum">{i + 1}</span> · {k}</span>} line={v} />)}
        </Rows>
        <div className={s.footerDemo}>
          <AppIcon size={40} radius={IOS_RADIUS} outline />
          <Pair name={en.brand.name} line={en.brand.footer} />
        </div>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>The footer is the app's voice. The end card says {en.brand.endCard}; the store line says {en.brand.getApp} · {en.brand.launching}.</p>
      </Section>

      <Section title="The posters" lead="Sixteen posters on one grid. These carry the most for the product; the rest are in the book, pages 46 to 51.">
        <div className={s.gallery}>
          {GALLERY.map((p) => (
            <figure key={p.src} className={s.figure}>
              <img src={p.src} alt={p.alt} loading="lazy" width={1200} height={963} />
              <figcaption><Pair name={p.title} line={p.line} /></figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Out in the city" lead="Launch posters at the court, where the people who play will see them.">
        <div className={s.gallery}>
          {APPLICATIONS.map((p) => (
            <figure key={p.src} className={s.figure}>
              <img src={p.src} alt={p.alt} loading="lazy" width={1200} height={675} />
              <figcaption><Pair name={p.title} line="From the book, pages 53 and 56" /></figcaption>
            </figure>
          ))}
        </div>
        <p className={`t-body ${ds.muted}`}>Also in the book: {MORE_APPLICATIONS.join(" · ")}.</p>
      </Section>
    </div>
  );
}

/* ── 06 Files ─────────────────────────────────────────────────────────────── */

const FILES = [
  ["140", "Logos", "The mark, both lockups and the wordmark, as vectors and as pictures in three sizes"],
  ["59", "App icon", "Every size for iOS, Android, the stores and the web"],
  ["48", "Status", "The six badges, and the mark carrying each one"],
  ["98", "Pins", "The pin for each sport, on dark and light grounds"],
  ["207", "Icons", "All 32 icons, as vectors and pictures in Black and Chalk"],
  ["2", "Design values", "Colours, type sizes and corner radii, ready for design files and code"],
  ["3", "Fonts", "Sora, as desktop and web files, with its licence"],
  ["PDF", "This book", "As a PDF, and as a web page that works offline"],
] as const;

function FilesChapter() {
  return (
    <div className={s.chapter}>
      <Section title="Files" lead="Everything in this book ships as a file: 557 in all, 3 MB. Use the files as they are, and never redraw from a screenshot.">
        <Rows pad={14}>
          {FILES.map(([n, k, v]) => (
            <div key={k} className={s.fileRow}>
              <span className="t-score-m">{n}</span>
              <Pair name={k} line={v} />
            </div>
          ))}
        </Rows>
      </Section>

      <Section title="Next steps">
        <Rows pad={14}>
          <Rule name="Trademark" line="The name and the Live Pin haven't been searched or registered yet. A trademark search and registration, in Nigeria and anywhere else ARENA will launch, is the next step before launch." />
          <Rule name="The files win" line="If this book and the files ever disagree, the files are right. Note the difference so the book can be fixed." />
          <Rule name="In this studio" line="The asset package hasn't arrived yet. Everything on this page is drawn from the book; the files replace it under the same names and props." />
        </Rows>
        <p className={`t-caption ${ds.muted} ${ds.measure}`}>Photos in the book: Unsplash and StockSnap, credited on page 67. Brand identity, final edition, December 2026.</p>
      </Section>
    </div>
  );
}

/* ── The brand in one page ────────────────────────────────────────────────── */

const FEELS = [
  ["Live", "It's on now, and you can see it"],
  ["Trusted", "Real venues, clear prices, no surprises"],
  ["Communal", "The regulars, the crowd, the group chat"],
  ["Competitive", "Fair games and results that count"],
  ["Effortless", "From where to booked in two taps"],
] as const;
const PILLARS = [en.pillars.find, en.pillars.book, en.pillars.play, en.pillars.share];

function PurposeChapter() {
  return (
    <div className={s.chapter}>
      <section className={s.section}>
        <h2 className={s.headline}>{en.brand.purpose}</h2>
        <p className={`t-lede ${ds.measure}`}>ARENA is the home of local sport in Lagos. It makes every court easy to find, easy to book and easy to see when a game is on.</p>
      </section>

      <Section title="Personality">
        <div className={ds.pair}>
          <span className="t-display-m">The confident captain</span>
          <span className={`t-body ${ds.muted} ${ds.measure}`}>Organises the game, knows every court, keeps it fair and doesn't shout about it.</span>
        </div>
      </Section>

      <Section title="What it feels like">
        <Rows pad={14}>
          {FEELS.map(([k, v]) => <Rule key={k} name={k} line={v} />)}
        </Rows>
      </Section>

      <Section title={PILLARS.map((p) => p.title).join(" · ")}>
        <div className={s.cols2}>
          {PILLARS.map((p) => (
            <div key={p.title} className={ds.pair}>
              <span className="t-display-m">{p.title}</span>
              <span className={`t-body ${ds.muted}`}>{p.line}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ── The page ─────────────────────────────────────────────────────────────── */

const ITEMS = [
  { id: "purpose", label: "Purpose", content: <PurposeChapter /> },
  { id: "pin", label: "The Live Pin", content: <PinChapter /> },
  { id: "colour", label: "Colour", content: <ColourChapter /> },
  { id: "type", label: "Type", content: <TypeChapter /> },
  { id: "status", label: "Status", content: <StatusChapter /> },
  { id: "pins", label: "Pins and icons", content: <PinsChapter /> },
  { id: "motion", label: "Motion", content: <MotionChapter /> },
  { id: "voice", label: "Voice", content: <VoiceChapter /> },
  { id: "use", label: "In use", content: <UseChapter /> },
  { id: "files", label: "Files", content: <FilesChapter /> },
];

export function Brand() {
  return <AppPage title="Brand" items={ITEMS} />;
}
