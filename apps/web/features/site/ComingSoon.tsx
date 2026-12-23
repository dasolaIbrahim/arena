// The page before launch (owner, 23 Dec 2026: "a coming soon page to harvest email and add them to wait list"). v3, after
// v2 was "ugly" and v1's hero "makes more sense" ("this is better", 02:07): v1's hero alone, one screen on Black.
//   The top: the lockup (the loader's lockup lands on it) and the Coming soon pill.
//   The hero: LIGHTS ON / IN LAGOS / SOON, the line and the waitlist on the left; the app playing Find · Book · Play ·
//   Share on the right (under the words on a phone). Behind it, two floodlight beams in solid tones (Ground.tsx).
//   The foot, the page's only footer (owner, 02:20): the sports and the areas moving slowly along a chalk touchline.
// One load sequence, after the loader hands over: the lights come on, the touchline draws, the headline rises line by
// line, then the line, the form, the app and the foot. Patterns from the owner's ten Framer references (a short hero with
// the form beside the product, a status pill, text rising out of its line, a rolling button label, a magnetic pull, a
// product that leans toward the pointer), rebuilt in ARENA's code and brand: no copied code, assets, text or gradients.
import Link from "next/link";
import { Logo, PinMark, type Sport } from "@arena/brand";
import { en } from "@arena/copy";
import { AREAS } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { AppPreview } from "./AppPreview";
import { Ground } from "./Ground";
import { Marquee, TextReveal } from "./motion";
import { Waitlist } from "./Waitlist";
import c from "./coming-soon.module.css";

const t = en.comingSoon;
const SPORTS = Object.keys(en.sport) as Sport[];

export function ComingSoon() {
  return (
    <div className={c.page}>
      <a className={c.skip} href="#waitlist">{t.skip}</a>
      <Ground />
      <header className={cx(c.wrap, c.top)}>
        {/* The loader's lockup lands on the Logo (the first child of [data-splash-land]). */}
        <Link className={c.lockup} href="/" aria-label={t.home} data-splash-land="">
          <Logo size={32} />
        </Link>
        <p className={cx("t-label", c.status)}>
          <Icon name="clock" size={16} className={c.clock} />
          {t.status}
        </p>
      </header>

      <main className={cx(c.wrap, c.hero)}>
        <div className={c.copy}>
          <TextReveal as="h1" id="hero-title" lines={t.headline} className={c.h1} />
          <p className={c.lede}>
            {/* A sentence to a line, so the break falls where the voice does. */}
            {t.line.split(/(?<=\.)\s/).map((sentence) => <span key={sentence} className={c.sentence}>{sentence}</span>)}
          </p>
          <div id="waitlist" className={c.form}>
            <Waitlist source="hero" />
          </div>
        </div>
        <AppPreview className={c.preview} />
      </main>

      <footer className={cx(c.wrap, c.foot)}>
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
      </footer>
    </div>
  );
}
