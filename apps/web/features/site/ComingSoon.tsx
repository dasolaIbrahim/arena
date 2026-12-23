// The page before launch (owner, 23 Dec 2026: "a coming soon page to harvest email and add them to wait list the coming
// soon page should have a short animation about the product"; 01:16, after the first version: "just 2 sections in
// coming soon page, the hero section and one other section"). ARENA's own posters, alive:
//   1 The hero, one screen on Black: a photo cut into the Live Pin whose Signal dot switches on, the headline at poster
//     scale beside it (under it on a phone), and the waitlist. One orchestrated load, "lights on", in the stylesheet.
//   2 Everything else, one run on Black: a living poster per user group (Posters.tsx), a slow marquee of the sports and
//     the areas, and the footer: the lockup at the width of the page, assembling as it arrives, then one quiet row.
// The posters' grammar (the picture, the words under it, a footer row) is rebuilt in code; no poster image is used.
import { Logo, PinMark, type Sport } from "@arena/brand";
import { en } from "@arena/copy";
import { AREAS } from "@arena/mocks";
import { cx } from "@arena/ui-web";
import { GiantLockup } from "./GiantLockup";
import { Marquee, TextReveal } from "./motion";
import { PhotoPin } from "./PhotoPin";
import { Posters } from "./Posters";
import { Waitlist } from "./Waitlist";
import c from "./coming-soon.module.css";

const t = en.comingSoon;
const SPORTS = Object.keys(en.sport) as Sport[];
/** The photo (tiles/PHOTOS.md: sammy swae, Unsplash): a night game under the floodlights, in the brand's WebP sizes. */
const PHOTO = {
  src: "/tiles/night-stride-960.webp",
  srcSet: "/tiles/night-stride-480.webp 480w, /tiles/night-stride-960.webp 960w, /tiles/night-stride.jpg 1200w",
};

export function ComingSoon() {
  return (
    <div className={c.page}>
      <a className={c.skip} href="#waitlist">{t.skip}</a>
      <header className={cx(c.wrap, c.top)}>
        <Logo size={32} />
        <p className={cx("t-label", c.status)}>
          <span className={c.statusDot} aria-hidden="true" />
          {t.status}
        </p>
      </header>
      <main>
        <Hero />
        <section className={cx(c.wrap, c.rest)}>
          <Posters />
          <Marquee className={c.marquee} label={t.marquee.label} pause={t.marquee.pause} play={t.marquee.play}>
            {SPORTS.map((s) => (
              <li key={s} className={cx("t-display-m", c.sport)}>
                <PinMark sport={s} size={28} />
                {en.sport[s]}
              </li>
            ))}
            {AREAS.map((a) => (
              <li key={a} className={cx("t-display-m", c.area)}>{a}</li>
            ))}
          </Marquee>
        </section>
      </main>
      <Footer />
    </div>
  );
}

/* ---- 1 · The hero ---- */
function Hero() {
  return (
    <section className={cx(c.wrap, c.hero)} aria-labelledby="hero-title">
      <div className={c.heroWords}>
        <TextReveal as="h1" id="hero-title" lines={t.headline} className={c.h1} />
        <p className={cx("t-lede", c.lede)}>
          {/* A sentence to a line, so the break falls where the voice does. */}
          {t.line.split(/(?<=\.)\s/).map((sentence) => <span key={sentence} className={c.sentence}>{sentence}</span>)}
        </p>
        <div id="waitlist" className={c.heroForm}>
          <Waitlist source="hero" />
        </div>
      </div>
      <PhotoPin
        {...PHOTO}
        sizes="(max-width: 860px) 60vw, 560px"
        alt={t.photo}
        position="50% 74%"
        className={c.heroPin}
        photoClassName={c.heroPhoto}
        dotClassName={c.heroDot}
      />
    </section>
  );
}

/* ---- The footer: the lockup at the width of the page, then one quiet row ---- */
function Footer() {
  const f = t.footer;
  return (
    <footer className={cx(c.wrap, c.footer)}>
      <GiantLockup />
      <ul className={cx("t-label", c.footRow)}>
        <li>
          <a className={c.footLink} href={`mailto:${f.contact}`}>{f.contact}</a>
        </li>
        <li>{f.stores} · {f.soon}</li>
        <li>{f.rights}</li>
      </ul>
    </footer>
  );
}
