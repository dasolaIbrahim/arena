"use client";
// Splash (owner, 23 Dec 2026, about 01:59: "arena ownsers web should start from its own splash screen"): ARENA's own
// reveal for the web, from @arena/ui-web. The brand book's sequence (docs/15 ed. 2 p 59): the pin fades up, the wordmark
// slides in, the dot lights and pulses once, then the splash leaves: the lockup lands on the page's own lockup while the
// ground fades and the page settles in. 1.6 s in all. The previews play on load and again on Replay. The website and coming
// soon add the loader (owner, 23 Dec 2026, 10:47 and 11:13): a progress bar and the percentage under the logo, the pitch
// drawing in behind, and the floodlights striking on at 100%.
import { useState } from "react";
import { Logo } from "@arena/brand";
import { Button, SplashStage } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";
import k from "./splash.module.css";

/** A stand-in for a page: its lockup (the landing spot), a heading and a panel. */
function MiniPage({ land }: { land?: string }) {
  return (
    <div className={k.page}>
      <div className={k.top}>
        <div data-splash-land="" data-kit-land={land}><Logo size={16} /></div>
      </div>
      <div className={k.body}>
        <div className={k.intro}>
          <div className={k.title} />
          <div className={`${k.line} ${k.short}`} />
        </div>
        <div className={k.panel}>
          <div className={k.field} />
          <div className={k.field} />
          <div className={k.go} />
        </div>
      </div>
    </div>
  );
}

const TIMELINE: [string, string][] = [
  ["0–250 ms", "The pin fades up and lifts 6 px"],
  ["500–750 ms", "The wordmark slides in from the left"],
  ["1000 ms", "The dot lights Signal and pulses once, 1 → 1.3 over 400 ms"],
  ["1200–1600 ms", "The splash leaves: the lockup lands on the page's own, the ground fades, the page lifts in"],
  ["The loader", "With progress: a bar the lockup's width and the percentage under the logo run on a linear clock to 100% in 2.4 s (held at 90% until the page has loaded, 4 s at most); the pitch's centre circle and halfway line draw in behind, faint"],
  ["At 100%", "The floodlights strike on: the lines catch twice and settle bright; a beat later the splash leaves, about 3.4 s in all"],
  ["Any tap, click or key", "Skips it: a 150 ms fade"],
  ["Reduced motion", "The logo whole and still, the dot lit, then one 200 ms cross-fade"],
  ["Once per visit", "A flag in sessionStorage per page; ?splash=1 plays it again, ?splash=0 never"],
];

export function SplashKit() {
  const [n, setN] = useState(0);
  return (
    <Section id="splash" title="Splash" note="ARENA's own reveal for the web, 1.6 s: Black ground, the Chalk lockup, the Signal dot. The owners' start opens on it once per visit; the website and coming soon add the loader: a bar, the count, and the pitch whose lights strike on at 100%">
      <div className={s.row}>
        <Button variant="secondary" size="m" icon="play" onClick={() => setN((x) => x + 1)}>Replay</Button>
      </div>
      <div className={s.specs}>
        <Spec label="Lands on the page's lockup · the owners' start">
          <div className={k.host}>
            <SplashStage key={`land${n}`} always contained size={48} landOn='[data-kit-land="a"] > *'>
              <MiniPage land="a" />
            </SplashStage>
          </div>
        </Spec>
        <Spec label="The loader · the bar, the count and the pitch, then the lights strike on · the website and coming soon">
          <div className={k.host}>
            <SplashStage key={`count${n}`} always contained size={48} progress landOn='[data-kit-land="b"] > *'>
              <MiniPage land="b" />
            </SplashStage>
          </div>
        </Spec>
        <Spec label="No landing · drifts out with the ground">
          <div className={k.host}>
            <SplashStage key={`fade${n}`} always contained size={48}>
              <MiniPage />
            </SplashStage>
          </div>
        </Spec>
        <Spec label="The timeline" wide>
          <ol className={k.timeline}>
            {TIMELINE.map(([when, what]) => (
              <li key={when}><span className={`t-label ${k.when}`}>{when}</span><span className="t-body">{what}</span></li>
            ))}
          </ol>
        </Spec>
      </div>
    </Section>
  );
}
