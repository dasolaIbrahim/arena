// The page before launch (owner, 23 Dec 2026: "a coming soon page to harvest email and add them to wait list"). v4, after
// v3's background was "low quality" (07:11) and the dot screen that followed "looks like AI slop" (07:44): v1's hero
// alone, one screen on Black, its motion cloned from the owner's references in ARENA's code and brand (no copied code,
// images, fonts or text; no gradients, glows, blur or scrims).
//   The top: the lockup (the loader's lockup lands on it) and the Coming soon pill.
//   The hero, one focal point: the owner's line as the headline, FIND, BOOK, / PLAY AND SHARE / LOCAL SPORT.; under it
//   the line and the waitlist, on Black. On the right (under the words on a phone), the brand book's floodlit court at
//   night in the Arch (NightArch.tsx), with the app playing Find · Book · Play · Share on a solid card cut into its
//   lower corner.
//   The foot, the page's only footer (owner, 02:20): the sports and the areas moving slowly along a chalk touchline.
// One load sequence, after the loader hands over: the headline rises, then the line and the form; the court's lights
// come up, the app lands in front of it, and the foot draws in, a beat apart.
import Link from "next/link";
import { Logo, PinMark, type Sport } from "@arena/brand";
import { en } from "@arena/copy";
import { AREAS } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { Fragment } from "react";
import { AppPreview } from "./AppPreview";
import { Marquee } from "./motion";
import { NightArch } from "./NightArch";
import { Waitlist } from "./Waitlist";
import c from "./coming-soon.module.css";

const t = en.comingSoon;
const SPORTS = Object.keys(en.sport) as Sport[];

export function ComingSoon() {
  return (
    <div className={c.page}>
      <a className={c.skip} href="#waitlist">{t.skip}</a>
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
          <h1 id="hero-title" className={c.h1}>
            {/* Three lines at every width (owner, 08:20: "3 lines max"), set like the owner's Globus hero (09:25): sentence
                case, the last word on a tilted Chalk label, the Live Pin with its lit dot standing for the full stop. The
                spaces keep the words apart for anything that reads the text. */}
            {t.headline.map((line, i) => {
              if (i < t.headline.length - 1) return <Fragment key={line}>{i > 0 && <br />}{`${line} `}</Fragment>;
              const [, lead = "", word = line] = /^(.*\s)?(\S+?)[.!?]?$/.exec(line) ?? [];
              return (
                <Fragment key={line}>
                  <br />
                  {lead}
                  <span className={c.mark}>{word}</span>
                  <span className={c.stop} aria-hidden="true"><PinMark size={48} /></span>
                </Fragment>
              );
            })}
          </h1>
          <p className={c.lede}>
            {/* A sentence to a line, so the break falls where the voice does. */}
            {t.line.split(/(?<=\.)\s/).map((sentence) => <span key={sentence} className={c.sentence}>{sentence}</span>)}
          </p>
          <div id="waitlist" className={c.form}>
            <Waitlist source="hero" />
          </div>
        </div>
        <div className={c.visual}>
          <NightArch />
          <AppPreview className={c.preview} />
        </div>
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
