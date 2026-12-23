"use client";
// About, /website/about/ (content.md "About", direction §21.4). janeb's hero with the pin pill; the purpose as janeb's
// mixed-weight statement; the rules we play by (core values, on the Night panel); Lagos in bungee's moving strip of
// shaped windows; how we play fair, in three cards with the prototype's own numbers; janeb's project cards for the two
// sides; janeb's contact pill; the green dot.
import { useState, type CSSProperties } from "react";
import { en, site } from "@arena/copy";
import { naira } from "@arena/format";
import { priceBreakdown, refundPreview } from "@arena/mocks";
import type { IconName } from "@arena/icons";
import { Icon, cx } from "@arena/ui-web";
import { Chars, Frame, Marquee, Reveal, TextReveal, useReveal, type PictureName } from "../motion";
import { AboutHero } from "./Heroes";
import { Closing, Head, Phone, fit, shows, twoLines } from "./parts";
import p from "./pages.module.css";

const A = site.about;
const C = site.pagesUi.about.contact;

// The prototype's worked example (packages/mocks): a ₦12,500 slot, and that booking cancelled 6 hours before (Moderate).
const price = priceBreakdown(1250000, { online: true });
const refund = refundPreview({ totalKobo: price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "player" });

/** bungee's carousel: shaped windows (Arch and rounded, never the Pin twice) moving left at one steady speed. */
const STRIP: ReadonlyArray<{ tile: PictureName; shape: "arch" | "rounded"; ratio: string; position?: string }> = [
  { tile: "court-floodlight", shape: "arch", ratio: "3 / 4" },
  { tile: "hoop-shot", shape: "rounded", ratio: "4 / 5" },
  { tile: "courts-above", shape: "arch", ratio: "4 / 5" },
  { tile: "ball-head", shape: "rounded", ratio: "3 / 4", position: "55% 30%" },
  { tile: "hoop-night", shape: "arch", ratio: "3 / 4" },
  { tile: "phone-wall-top", shape: "rounded", ratio: "4 / 5" },
];

/** One glyph per value, each on the dark tile (one tone: the raised surface, the Chalk glyph). */
// No surprises · Paid online · Held until played · Live at once (the lights come on) · One clear action (the one dot) · Fair by design.
const VALUE_ICONS: readonly IconName[] = ["eye", "card", "clock", "floodlights", "live", "verified"];

/** A value: the tile, the name rising letter by letter as the row comes in (bungee's big links; milastone per letter),
 *  and its one line. Under the pointer the row stays lit and the others step back to Stone (sherbet, nightfold). */
function ValueRow({ title, line, icon, index }: { title: string; line: string; icon: IconName; index: number }) {
  const [ref, state] = useReveal<HTMLLIElement>();
  return (
    <li ref={ref} className={p.value} data-reveal={state} style={{ "--i": index } as CSSProperties}>
      <span className={p.valueTile} aria-hidden="true"><Icon name={icon} size={24} /></span>
      <h3 className={p.valueName}>
        <span className="sr-only">{title}</span>
        <Chars text={title} className={p.valueChars} charClassName={p.valueChar} />
      </h3>
      <p className={p.valueLine}>{line}</p>
    </li>
  );
}

/** The rules we play by: ARENA's core values, from its own principles and locked decisions (owner, 23 Dec 2026). */
export function Values() {
  const V = A.values;
  return (
    <section className={cx(p.section, p.night)} aria-labelledby="values-title">
      <div className={cx(p.wrap, p.values)}>
        <div className={p.valuesHead}><Head id="values-title" sec={V} /></div>
        <ul className={p.valueList}>
          {V.cards.map((c, i) => <ValueRow key={c.title} title={c.title} line={c.line} icon={VALUE_ICONS[i] ?? "check"} index={i} />)}
        </ul>
      </div>
    </section>
  );
}

export function ContactPill() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={p.contact}>
      <div className={p.contactPill}>
        <a className={p.contactEmail} href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        <button type="button" className={p.contactCopy} onClick={copy} aria-live="polite">
          <Icon name={copied ? "check" : "document"} size={20} />
          <span>{copied ? C.copied : C.copy}</span>
        </button>
      </div>
      <dl className={p.contactInfo}>
        <div><dt>{C.email}</dt><dd><a href={`mailto:${site.contact.email}`}>{site.contact.emailLabel}</a></dd></div>
        <div><dt>{C.whatsapp}</dt><dd>{C.whatsappLine}</dd></div>
        <div><dt>{C.based}</dt><dd>{C.basedLine}</dd></div>
      </dl>
    </div>
  );
}

export function About() {
  const [priceCard, refundCard, fairCard] = A.fair.cards;
  return (
    <div className={p.page}>
      <AboutHero />

      {/* ── Purpose: janeb's mixed-weight statement ── */}
      <section className={p.section} aria-labelledby="purpose-title">
        <div className={cx(p.wrap, p.statement)} style={fit(twoLines(A.purpose.headline))}>
          <TextReveal as="h2" id="purpose-title" on="view" lines={twoLines(A.purpose.headline)} className={p.display} />
          <Reveal as="p" className={p.statementLine}>{A.purpose.line}</Reveal>
        </div>
      </section>

      <Values />

      {/* ── Starting in Lagos: bungee's moving strip ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="lagos-title">
        <div className={p.wrap}><Head id="lagos-title" sec={A.lagos} /></div>
        <Marquee label={A.lagos.headline} pause={site.shell.pause} play={site.shell.play} className={p.strip} style={{ "--marquee-gap": "var(--space-5)", "--marquee-duration": "calc(var(--duration-reveal) * 36)" } as CSSProperties}>
          {STRIP.map((s) => (
            <li key={s.tile} className={cx(p.stripItem, s.shape === "arch" && p.stripArch)}>
              <Frame shape={s.shape} tile={s.tile} alt="" sizes="(min-width: 64rem) 300px, 60vw" ratio={s.ratio} position={s.position} />
            </li>
          ))}
        </Marquee>
      </section>

      {/* ── How we play fair: three cards, the prototype's own numbers ── */}
      <section className={p.section} aria-labelledby="fair-title">
        <div className={p.wrap}>
          <Head id="fair-title" sec={A.fair} center />
          <div className={p.fair}>
            <Reveal index={0} className={p.fairCard}>
              <dl className={p.fairSum}>
                <div><dt>{en.book.slot}</dt><dd>{naira(price.slot.amount)}</dd></div>
                <div><dt>{en.book.serviceFee}</dt><dd>{naira(price.serviceFee.amount)}</dd></div>
                <div className={p.fairTotal}><dt>{en.book.total}</dt><dd>{naira(price.total.amount)}</dd></div>
              </dl>
              <h3 className={p.h3}>{priceCard?.title}</h3>
              <p className={p.cardLine}>{priceCard?.line}</p>
            </Reveal>
            <Reveal index={1} className={p.fairCard}>
              <dl className={p.fairSum}>
                <div><dt>{en.cancelFlow.youPaid}</dt><dd>{naira(price.total.amount)}</dd></div>
                <div><dt>{en.cancelFlow.paystackFee}</dt><dd>{`\u2212${naira(refund.paystackFee.amount)}`}</dd></div>
                <div className={p.fairTotal}><dt>{en.cancelFlow.youGetBack}</dt><dd>{naira(refund.youGetBack.amount)}</dd></div>
              </dl>
              <h3 className={p.h3}>{refundCard?.title}</h3>
              <p className={p.cardLine}>{refundCard?.line}</p>
            </Reveal>
            <Reveal index={2} className={cx(p.fairCard, p.fairPhone)}>
              <div className={p.fairCrop}><Phone name="ab-strike" alt={shows(A.fair, 1)} sizes="200px" /></div>
              <h3 className={p.h3}>{fairCard?.title}</h3>
              <p className={p.cardLine}>{fairCard?.line}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── One app, two sides: janeb's project cards ── */}
      <section className={cx(p.section, p.band)} aria-labelledby="groups-title">
        <div className={p.wrap}>
          <Head id="groups-title" sec={A.groups} />
          <div className={p.doors}>
            {A.groups.buttons.map((b, i) => (
              <Reveal key={b.to} index={i}>
                <a className={p.door} href={b.to} data-cursor="view" data-cursor-label={site.shell.view}>
                  <span className={p.doorArt}>
                    <Phone name={i === 0 ? "pl-home" : "ow-today"} alt="" className={p.doorPhone} sizes="(min-width: 64rem) 220px, 44vw" />
                  </span>
                  <span className={p.doorCaption}>
                    <span className={p.doorTitle}>{b.label}</span>
                    <span className={p.doorGo} aria-hidden="true"><Icon name="chevron" size={24} /></span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Say hello: janeb's contact pill ── */}
      <section className={p.section} aria-labelledby="contact-title">
        <div className={p.wrap}>
          <Head id="contact-title" sec={A.contact} center />
          <ContactPill />
        </div>
      </section>

      <Closing id="acta-title" sec={A.cta} />
    </div>
  );
}
