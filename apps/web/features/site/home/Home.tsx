// The website's home, /website/ (content.md "Home", direction §8 and §13.1), built to the owner's section rule (23 Dec
// 2026, 07:17): every section has a focal point, supporting elements, structure and balance, an element of surprise,
// finishing touches and a background, each taken from a named reference (docs/website/direction.md §19). The photos are
// the brand book's own night photography in the brand's frames; words never sit on a photo; no scrims, no gradients.
import { en, site } from "@arena/copy";
import { MapPin, PinMark, type Sport } from "@arena/brand";
import { naira } from "@arena/format";
import { priceBreakdown, refundPreview } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { Frame, LabelRoll, Magnetic, Marquee, Ripple, ScrollDepth, TextReveal, pictureSrc, pictureSrcSet } from "../motion";
import { Bracket } from "./Bracket";
import { HowSteps } from "./HowSteps";
import { Rolling } from "./Rolling";
import { ScreenRise } from "./ScreenRise";
import { StatusBoard } from "./StatusBoard";
import h from "./home.module.css";

const H = site.home;

/** A headline in lines of so many words. The lines keep their spaces, so the heading reads as one sentence. */
function lines(text: string, ...counts: number[]): string[] {
  const words = text.split(" ");
  let at = 0;
  return counts.map((n, i) => {
    const line = words.slice(at, at + n).join(" ");
    at += n;
    return i < counts.length - 1 ? `${line} ` : `${line}${at < words.length ? ` ${words.slice(at).join(" ")}` : ""}`;
  });
}

/** The real phone screens, captured from the prototype on 22 Dec 2026 (public/website/screens). */
const SCREENS = ["find", "book", "play", "share"] as const;
const screen = (name: (typeof SCREENS)[number], alt: string) => ({
  src: `/website/screens/${name}-390.webp`,
  srcSet: `/website/screens/${name}-390.webp 390w, /website/screens/${name}-780.webp 780w`,
  alt,
});

/** The sports in the marquee, in the copy's order, with their court-from-above pins. */
const SPORT_PINS: readonly Sport[] = ["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"];

// The money cards use the prototype's own rules (packages/mocks): a ₦12,500 slot, and that booking cancelled 6 hours
// before under the Moderate policy.
const price = priceBreakdown(1250000, { online: true });
const refund = refundPreview({ totalKobo: price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "player" });

export function Home() {
  const { hero, how, live, players, owners, tournaments, sports, money, cta } = H;
  const [getApp, seeHow] = hero.buttons ?? [];
  return (
    <div className={h.home}>
      {/* ── Hero ── */}
      <section className={h.hero} aria-labelledby="home-title">
        <div className={h.wrap}>
          <div className={h.heroTop}>
            <TextReveal as="h1" id="home-title" lines={lines(hero.headline, 1, 2, 2)} className={h.display} />
            <div className={h.heroAside}>
              <p className={h.heroLine}>
                {/* A sentence to a line, so the break falls where the voice does. */}
                {hero.line.split(/(?<=\.)\s/).map((s) => <span key={s} className={h.sentence}>{s}</span>)}
              </p>
              <div className={h.actions}>
                {getApp && (
                  <Magnetic>
                    <Ripple>
                      <a className={h.go} href={getApp.to} data-main-cta=""><LabelRoll>{getApp.label}</LabelRoll></a>
                    </Ripple>
                  </Magnetic>
                )}
                {seeHow && (
                  <a className={h.textLink} href={seeHow.to}>
                    <LabelRoll>{seeHow.label}</LabelRoll>
                    <Icon name="down" size={16} className={h.textLinkIcon} />
                  </a>
                )}
              </div>
            </div>
          </div>
          <figure className={h.heroPhoto}>
            <ScrollDepth depth={0.1} className={h.heroDepth}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; srcset is ours */}
              <img className={h.heroImg} src={pictureSrc("court-floodlight", 1280)} srcSet={pictureSrcSet("court-floodlight")}
                sizes="(min-width: 80rem) 1200px, 100vw" width={1920} height={1280} alt="" fetchPriority="high" decoding="async" />
              <span className={h.heroPin} aria-hidden="true"><MapPin sport="basketball" status="live" pulse size={48} /></span>
            </ScrollDepth>
          </figure>
        </div>
      </section>

      {/* ── From phone to pitch ── */}
      <section id="how" className={cx(h.band, h.how)} aria-labelledby="how-title">
        <div className={h.wrap}>
          <HowSteps
            title={<TextReveal as="h2" id="how-title" on="view" lines={lines(how.headline, 2, 2)} className={h.h2} />}
            line={how.line}
            steps={how.cards ?? []}
            screens={SCREENS.map((n, i) => screen(n, how.screens[i]?.shows ?? ""))}
          />
        </div>
      </section>

      {/* ── Green means it's on ── */}
      <section className={h.live} aria-labelledby="live-title">
        <div className={h.wrap}>
          <div className={h.head}>
            <TextReveal as="h2" id="live-title" on="view" lines={lines(live.headline, 2, 2)} className={h.h2} />
            <p className={h.lede}>{live.line}</p>
          </div>
          <StatusBoard cards={live.cards ?? []} src={pictureSrc("courts-above", 1280)} srcSet={pictureSrcSet("courts-above")} />
        </div>
      </section>

      {/* ── Play tonight, near you ── */}
      <section className={h.players} aria-labelledby="players-title">
        <div className={cx(h.wrap, h.split)}>
          <a className={h.photoLink} href={players.buttons?.[0]?.to} tabIndex={-1} aria-hidden="true" data-cursor="view" data-cursor-label={site.shell.view}>
            <Frame shape="arch" tile="hoop-night" alt="" sizes="(min-width: 64rem) 460px, 100vw" ratio="4 / 5" depth={0.25} position="50% 40%" />
          </a>
          <div className={h.splitCopy}>
            <TextReveal as="h2" id="players-title" on="view" lines={lines(players.headline, 2, 2)} className={h.h2} />
            <p className={h.lede}>{players.line}</p>
            {players.buttons?.[0] && (
              <a className={h.pill} href={players.buttons[0].to}>
                <LabelRoll>{players.buttons[0].label}</LabelRoll>
                <Icon name="chevron" size={16} className={h.pillIcon} />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ── Fill your arena every night ── */}
      <section className={h.owners} aria-labelledby="owners-title">
        <div className={h.wrap}>
          <div className={h.panel}>
            <div className={h.panelHead}>
              <TextReveal as="h2" id="owners-title" on="view" lines={lines(owners.headline, 3, 2)} className={h.h2} />
              <div className={h.panelAside}>
                <p className={h.panelLine}>{owners.line}</p>
                {owners.buttons?.[0] && (
                  <a className={cx(h.pill, h.pillLight)} href={owners.buttons[0].to}>
                    <LabelRoll>{owners.buttons[0].label}</LabelRoll>
                    <Icon name="chevron" size={16} className={h.pillIcon} />
                  </a>
                )}
              </div>
            </div>
            <ScreenRise className={h.ownerShot}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; srcset is ours */}
              <img src="/website/screens/owner-960.webp" srcSet="/website/screens/owner-960.webp 960w, /website/screens/owner-1600.webp 1600w"
                sizes="(min-width: 80rem) 1072px, 92vw" width={1600} height={1000} alt={owners.screens[0]?.shows ?? ""} loading="lazy" decoding="async" />
            </ScreenRise>
          </div>
        </div>
      </section>

      {/* ── Join or start a tournament ── */}
      <section className={h.tournaments} aria-labelledby="tournaments-title">
        <div className={cx(h.wrap, h.split, h.splitFlip)}>
          <div className={h.splitCopy}>
            <TextReveal as="h2" id="tournaments-title" on="view" lines={lines(tournaments.headline, 3, 2)} className={h.h2} />
            <p className={h.lede}>{tournaments.line}</p>
            {tournaments.buttons?.[0] && (
              <a className={h.pill} href={tournaments.buttons[0].to}>
                <LabelRoll>{tournaments.buttons[0].label}</LabelRoll>
                <Icon name="chevron" size={16} className={h.pillIcon} />
              </a>
            )}
          </div>
          <Bracket className={h.bracket} />
        </div>
      </section>

      {/* ── Whatever you play ── */}
      <section className={h.sports} aria-labelledby="sports-title">
        <div className={h.wrap}>
          <div className={h.head}>
            <TextReveal as="h2" id="sports-title" on="view" lines={lines(sports.headline, 1, 2)} className={h.h2} />
            <p className={h.lede}>{sports.line}</p>
          </div>
        </div>
        <Marquee label={sports.headline} pause={site.shell.pause} play={site.shell.play} className={h.marquee}>
          {(sports.items ?? []).map((item, i) => (
            <li key={item} className={h.sport}>
              <PinMark sport={SPORT_PINS[i]} dot="mono" size={56} className={h.sportPin} />
              <span>{item}</span>
            </li>
          ))}
        </Marquee>
      </section>

      {/* ── See what you pay ── */}
      <section className={cx(h.band, h.money)} aria-labelledby="money-title">
        <div className={h.wrap}>
          <div className={h.head}>
            <TextReveal as="h2" id="money-title" on="view" lines={lines(money.headline, 2, 2)} className={h.h2} />
            <p className={h.lede}>{money.line}</p>
          </div>
          <div className={h.moneyGrid}>
            {money.cards?.[0] && (
              <article className={cx(h.card, h.cardMain)}>
                <span className={h.cardIcon}><Icon name="eye" size={24} /></span>
                <h3 className={h.cardTitle}>{money.cards[0].title}</h3>
                <p className={h.cardLine}>{money.cards[0].line}</p>
                <dl className={h.rows}>
                  <div><dt>{en.book.slot}</dt><dd>{naira(price.slot.amount)}</dd></div>
                  <div><dt>{en.book.serviceFee}</dt><dd>{naira(price.serviceFee.amount)}</dd></div>
                  <div className={h.rowTotal}><dt>{en.book.total}</dt><dd><Rolling value={naira(price.total.amount)} /></dd></div>
                </dl>
              </article>
            )}
            <div className={h.moneyStack}>
              {money.cards?.[1] && (
                <article className={h.card}>
                  <span className={h.cardIcon}><Icon name="back" size={24} /></span>
                  <h3 className={h.cardTitle}>{money.cards[1].title}</h3>
                  <p className={h.cardLine}>{money.cards[1].line}</p>
                  <dl className={h.rows}>
                    <div><dt>{en.cancelFlow.youPaid}</dt><dd>{naira(price.total.amount)}</dd></div>
                    <div className={h.rowBack}><dt>{en.cancelFlow.youGetBack}</dt><dd><Rolling value={naira(refund.youGetBack.amount)} /></dd></div>
                  </dl>
                </article>
              )}
              {money.cards?.[2] && (
                <article className={h.card}>
                  <span className={h.cardIcon}><Icon name="card" size={24} /></span>
                  <h3 className={h.cardTitle}>{money.cards[2].title}</h3>
                  {/* The chips are the card's line, split, so the line itself is not repeated above them. */}
                  <ul className={h.chips}>
                    {(money.items ?? []).map((m) => <li key={m}>{m}</li>)}
                  </ul>
                </article>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Tap the green dot ── */}
      <section className={h.cta} aria-labelledby="cta-title">
        <div className={cx(h.wrap, h.ctaGrid)}>
          <Frame shape="pin" tile="phone-wall" alt="" sizes="(min-width: 64rem) 360px, 70vw" position="50% 12%" className={h.ctaPin} depth={0.1} />
          <div className={h.ctaCopy}>
            <TextReveal as="h2" id="cta-title" on="view" lines={lines(cta.headline, 2, 2)} className={h.display} />
            <p className={h.lede}>{cta.line}</p>
            <div className={h.ctaRow}>
              {cta.buttons?.[0] && (
                <Magnetic>
                  <Ripple>
                    <a className={h.dotButton} href={cta.buttons[0].to} data-main-cta="">
                      <span>{cta.buttons[0].label}</span>
                      <Icon name="chevron" size={20} />
                    </a>
                  </Ripple>
                </Magnetic>
              )}
              <p className={h.note}>{cta.note}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
