"use client";
// The pieces the four pages share (direction §21): the section heading, the real prototype screens in a phone or a
// browser, the inline list, janeb's stacking cards ("keep scrolling, they stack"), the choice pill, the rolling figures,
// bungee's two-column questions, the closing with the green dot, and the hand-written note with its drawn arrow.
// Tokens only; one easing; transform and opacity only; reduced motion: all shown, all still.
import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { site } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import { Faq } from "../Faq";
import { LiveScreen } from "../LiveScreen";
import { Frame, LabelRoll, Magnetic, Ripple, TextReveal, useReduceMotion, useReveal, type PictureName } from "../motion";
import { FLOWS } from "./flows";
import p from "./pages.module.css";

/** One section of the copy (packages/copy/src/site.ts), as the pages read it. */
export type Section = {
  headline: string;
  line: string;
  items?: readonly string[];
  cards?: ReadonlyArray<{ title: string; line: string }>;
  buttons?: ReadonlyArray<{ label: string; to: string }>;
  note?: string;
  screens: ReadonlyArray<{ route: string; shows: string }>;
};

/** The alt text of a section's nth screen: the copy's own description of it. */
export const shows = (sec: Section, n = 0) => sec.screens[n]?.shows ?? "";

/** A headline in at most two lines, split where the two halves come out closest in length. The spaces stay. */
export function twoLines(text: string): string[] {
  const words = text.split(" ");
  if (words.length < 3) return [text];
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (d < gap) { gap = d; best = i; }
  }
  return [`${words.slice(0, best).join(" ")} `, words.slice(best).join(" ")];
}

/* Sora 800 capitals, advance widths in em (measured in the browser, 23 Dec 2026). A headline's longest line is sized to
   its column from these, so it never breaks inside a line (owner, 23 Dec 2026: "fix everywhere"). */
const CAPS: Readonly<Record<string, number>> = {
  A: 0.79, B: 0.696, C: 0.802, D: 0.778, E: 0.592, F: 0.56, G: 0.833, H: 0.798, I: 0.338, J: 0.644, K: 0.777, L: 0.562,
  M: 0.988, N: 0.885, O: 0.864, P: 0.676, Q: 0.864, R: 0.74, S: 0.659, T: 0.626, U: 0.771, V: 0.75, W: 1.08, X: 0.73,
  Y: 0.658, Z: 0.645, "0": 0.769, "1": 0.43, "2": 0.636, "3": 0.638, "4": 0.682, "5": 0.651, "6": 0.696, "7": 0.618,
  "8": 0.677, "9": 0.696, " ": 0.204, "\u00a0": 0.204, ",": 0.276, ".": 0.276, "'": 0.27, "’": 0.278, "&": 0.745,
  "?": 0.566, "!": 0.324, ":": 0.276, "-": 0.51, "₦": 0.821, "·": 0.276,
};

/** How wide the longest of `lines` runs in Sora 800 capitals, in em, with the letter-spacing and a little room. */
export function fitEm(lines: readonly string[]): number {
  const width = (t: string) => Array.from(t.trim().toUpperCase()).reduce((n, ch) => n + (CAPS[ch] ?? 0.8) - 0.02, 0);
  return Math.ceil(Math.max(1, ...lines.map(width)) * 1.04 * 100) / 100;
}

/** Put on a headline's column: the headline's CSS reads `--fit` and sizes itself so its longest line fits (cqi). */
export const fit = (lines: readonly string[]) => ({ "--fit": fitEm(lines) }) as CSSProperties;

/** Words that come from the app's own copy (not site.ts, where the ties are written in): a short word is tied to the
 *  next with a no-break space, and a time or unit to its number, so no line ends on "a" or "the" (owner, 23 Dec 2026). */
export const tie = (text: string) =>
  text.replace(/(?<![\p{L}\p{N}'’-])(a|an|the|of|to|in|or|on|at|by|as|no) (?=\S)/giu, "$1\u00a0").replace(/(\d) (pm|am|km|m|min|hours?)\b/g, "$1\u00a0$2");

/** A section's heading: the display headline rising line by line as it comes into view, then its one line. */
export function Head({ id, sec, as = "h2", size = "h2", center, children }: {
  id: string; sec: Pick<Section, "headline" | "line">; as?: "h2" | "h3"; size?: "h2" | "h3"; center?: boolean; children?: ReactNode;
}) {
  const lines = twoLines(sec.headline);
  return (
    <div className={cx(p.head, center && p.headCenter)} style={fit(lines)}>
      <TextReveal as={as} id={id} on="view" lines={lines} className={size === "h2" ? p.h2 : p.h3} />
      {sec.line && <p className={p.lede}>{sec.line}</p>}
      {children}
    </div>
  );
}

/** A short inline list, " · " between the items (owner, 18 Dec 2026). */
export function Items({ items, className }: { items?: readonly string[]; className?: string }) {
  if (!items?.length) return null;
  return <p className={cx(p.items, className)}>{site.inline(items)}</p>;
}

/* ───────────── The real screens ───────────── */

/** A phone screen from the prototype, in a raised bezel. It plays its flow (LiveScreen, owner 23 Dec 2026: "make sure
 *  the screen is animated"): `name` is the flow's first frame, and flows.ts holds the frames after it and the taps. An
 *  empty `alt` hides it from screen readers (a picture beside its own words). */
export function Phone({ name, alt, sizes = "(min-width: 64rem) 240px, 56vw", className, style }: {
  name: string; alt: string; sizes?: string; className?: string; style?: CSSProperties;
}) {
  const f = FLOWS[name];
  return (
    <div className={cx(p.phone, className)} style={style} aria-hidden={alt ? undefined : true}>
      <LiveScreen frames={f?.frames ?? [name]} taps={f?.taps} alt={alt} sizes={sizes} className={p.phoneImg} />
    </div>
  );
}

/** A screen of the owners' web dashboard, in a plain browser window, playing its flow (LiveScreen) the same way. */
export function Browser({ name, alt, sizes = "(min-width: 64rem) 640px, 92vw", className }: { name: string; alt: string; sizes?: string; className?: string }) {
  const f = FLOWS[name];
  return (
    <div className={cx(p.browser, className)} aria-hidden={alt ? undefined : true}>
      <div className={p.browserBar} aria-hidden="true"><span className={p.browserUrl} /></div>
      <LiveScreen frames={f?.frames ?? [name]} taps={f?.taps} alt={alt} desktop sizes={sizes} className={p.browserImg} />
    </div>
  );
}

/* ───────────── The hand-written note ───────────── */

/** A small turned note with a hand-drawn arrow that draws itself in as it comes into view (janeb). */
export function SideNote({ children, className }: { children: string; className?: string }) {
  const [ref, state] = useReveal<HTMLParagraphElement>();
  return (
    <p ref={ref} className={cx(p.sideNote, className)} data-reveal={state} aria-hidden="true">
      <span className={p.sideNoteText}>{children}</span>
      <svg className={p.sideArrow} viewBox="0 0 72 56" focusable="false">
        <path pathLength={1} d="M4 8 C 22 4, 44 10, 52 26 C 58 37, 58 44, 56 50" />
        <path pathLength={1} d="M48 43 L 56 51 L 63 41" />
      </svg>
    </p>
  );
}

/* ───────────── janeb's stacking cards ───────────── */

export type StackCard = { key: string; sec: Section; media: ReactNode; wide?: boolean };

/** "Keep scrolling, they stack": a sticky heading on the left, cards on the right that pin one over the other; the card
 *  underneath steps back and its words dim as the next one covers it. Scroll-linked, so it never moves on its own. */
export function Stack({ id, title, note, cards, anchor = "how", stepLabel = site.pagesUi.step }: {
  id: string; title: string; note: string; cards: readonly StackCard[]; anchor?: string; stepLabel?: (n: number, of: number) => string;
}) {
  const list = useRef<HTMLOListElement>(null);
  const reduce = useReduceMotion();
  useEffect(() => {
    const el = list.current;
    if (!el || reduce) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
    const wide = window.matchMedia("(min-width: 64rem)");
    let raf = 0;
    const frame = () => {
      raf = 0;
      items.forEach((card, i) => {
        const next = items[i + 1];
        if (!next || !wide.matches) { card.style.removeProperty("--p"); return; }
        const top = card.getBoundingClientRect().top;
        const covered = 1 - (next.getBoundingClientRect().top - top) / card.offsetHeight;
        card.style.setProperty("--p", Math.max(0, Math.min(1, covered)).toFixed(3));
      });
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      items.forEach((c) => c.style.removeProperty("--p"));
    };
  }, [reduce]);
  return (
    <section className={p.section} aria-labelledby={id} id={anchor}>
      <div className={cx(p.wrap, p.stack)}>
        <div className={p.stackIntro} style={fit(twoLines(title))}>
          <TextReveal as="h2" id={id} on="view" lines={twoLines(title)} className={p.h2} />
          <SideNote className={p.stackNote}>{note}</SideNote>
        </div>
        <ol className={p.stackList} ref={list}>
          {cards.map((c, i) => (
            <li key={c.key} className={cx(p.card, c.wide && p.cardWide)} data-card="" style={{ "--i": i } as CSSProperties}>
              <div className={p.cardBody} style={fit(twoLines(c.sec.headline))}>
                <p className={p.cardNum} aria-hidden="true">{String(i + 1).padStart(2, "0")}</p>
                <h3 className={p.h3}><span className="sr-only">{stepLabel(i + 1, cards.length)}: </span>{c.sec.headline}</h3>
                <p className={p.cardLine}>{c.sec.line}</p>
                <Items items={c.sec.items} className={p.cardItems} />
                {c.sec.note && <p className={p.cardNote}>{c.sec.note}</p>}
              </div>
              <div className={p.cardMedia}>{c.media}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── The product laid flat ───────────── */

/** A screen that lies back on the table and stands up to face you as it scrolls in (loop-launch's and getpixl's product
 *  reveal). Scroll-linked; flat when still, with reduced motion, or before the page has run any script. */
export function LayFlat({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    let on = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      el.style.setProperty("--lay", Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.7))).toFixed(3));
    };
    const kick = () => { if (on && !raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { on = !!e?.isIntersecting; kick(); }, { rootMargin: "10% 0px" });
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      el.style.removeProperty("--lay");
    };
  }, [reduce]);
  return (
    <div ref={ref} className={cx(p.lay, className)}>
      <div className={p.layInner}>{children}</div>
    </div>
  );
}

/* ───────────── The choice pill ───────────── */

/** A radio group drawn as one pill with a Chalk thumb that slides to the choice. Arrow keys move it; 44 px targets. */
export function Choice<T extends string>({ label, options, value, onChange, className }: {
  label: string; options: ReadonlyArray<{ value: T; label: string }>; value: T; onChange: (v: T) => void; className?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  const key = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + options.length) % options.length;
    const next = options[n];
    if (!next) return;
    onChange(next.value);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className={cx(p.choice, className)} style={{ "--n": options.length, "--at": at } as CSSProperties}>
      <span className={p.choiceThumb} aria-hidden="true" />
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          className={p.choiceItem}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => key(e, i)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────── Rolling figures ───────────── */

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A figure whose digits roll to their place (okayish's and milastone's counters): each digit is a strip of 0 to 9,
 *  twice over, moved by transform. `spin` turns every digit a full lap the first time the figure scrolls into view; a
 *  new value rolls each digit the short way. Read whole by screen readers. */
export function Odometer({ value, className, spin }: { value: string; className?: string; spin?: boolean }) {
  const [ref, state] = useReveal<HTMLSpanElement>();
  const lap = spin && state === "hidden" ? 0 : 10;
  const chars = Array.from(value);
  return (
    <span ref={ref} className={cx(p.odo, className)} data-reveal={state} data-spin={spin ? "" : undefined}>
      <span className="sr-only">{value}</span>
      <span className={p.odoChars} aria-hidden="true">
        {chars.map((ch, i) => {
          const k = chars.length - i;
          return DIGITS.includes(ch) ? (
            <span key={`d${k}`} className={p.odoDigit}>
              <span className={p.odoStrip} style={{ "--d": Number(ch) + lap } as CSSProperties}>
                {DIGITS.concat(DIGITS).map((d, j) => <span key={j}>{d}</span>)}
              </span>
            </span>
          ) : (
            <span key={`c${k}${ch}`}>{ch}</span>
          );
        })}
      </span>
    </span>
  );
}

/* ───────────── Links ───────────── */

/** A secondary pill: a raised tone that fills Chalk under the pointer, its label rolling (joyful-studies, the home's). */
export function PillLink({ href, children, light }: { href: string; children: string; light?: boolean }) {
  return (
    <a className={cx(p.pill, light && p.pillLight)} href={href}>
      <LabelRoll>{children}</LabelRoll>
      <Icon name="chevron" size={20} className={p.pillIcon} />
    </a>
  );
}

/* ───────────── bungee's questions ───────────── */

/** Questions in two columns (bungee's "FAQ."): the heading and a help link on the left, held while the answers scroll. */
export function Questions({ id, sec }: { id: string; sec: Section }) {
  const items = (sec.cards ?? []).map((c) => ({ q: c.title, a: c.line }));
  const b = sec.buttons?.[0];
  return (
    <section className={p.section} aria-labelledby={id}>
      <div className={cx(p.wrap, p.qa)}>
        <div className={p.qaHead}>
          <Head id={id} sec={sec}>{b && <PillLink href={b.to}>{b.label}</PillLink>}</Head>
        </div>
        <Faq items={items} />
      </div>
    </section>
  );
}

/* ───────────── The closing ───────────── */

/** "Tap the green dot": the photo in the Pin (once per page), the headline, the page's one Signal button at its largest. */
export function Closing({ id, sec, photo = "phone-wall", position = "50% 12%" }: { id: string; sec: Section; photo?: PictureName; position?: string }) {
  const b = sec.buttons?.[0];
  return (
    <section className={p.closing} aria-labelledby={id}>
      <div className={cx(p.wrap, p.closingGrid)}>
        <Frame shape="pin" tile={photo} alt="" sizes="(min-width: 64rem) 360px, 70vw" position={position} className={p.closingPin} depth={0.1} />
        <div className={p.closingCopy} style={fit(twoLines(sec.headline))}>
          <TextReveal as="h2" id={id} on="view" lines={twoLines(sec.headline)} className={p.display} />
          <p className={p.lede}>{sec.line}</p>
          <div className={p.closingRow}>
            {b && (
              <Magnetic>
                <Ripple>
                  <a className={p.closingGo} href={b.to} data-main-cta="">
                    <span>{b.label}</span>
                    <Icon name="chevron" size={20} />
                  </a>
                </Ripple>
              </Magnetic>
            )}
            {sec.note && <p className={p.note}>{sec.note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
