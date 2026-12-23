"use client";
// Walkthrough (owner, 23 Dec 2026, 02:24: "add walkthrough screen after the splash screen"): the owners' story on the web,
// one arena in four moments on one stage. StoryProgress is the reusable part (ui-web); the stage is built from the arena
// card, the Live Pin with its status badge, booking rows and the money figures. The previews are the stage's end states
// (what reduced motion shows); the live one plays the whole story and again on Replay.
import { useEffect, useState } from "react";
import { Button, StoryProgress } from "@arena/ui-web";
import { SCENES, SCENE_MS } from "@/features/merchant/start/walk-data";
import { WalkStage } from "@/features/merchant/start/WalkStage";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";
import k from "./walkthrough.module.css";

const itemLabel = (n: number, total: number) => `Step ${n} of ${total}`;

const BEATS: [string, string][] = [
  ["1 · List your arena", "The card rises, the pin lands and the badge reads Available: live the moment it's published"],
  ["2 · Get booked online", "The card lifts away, four bookings fill the day one by one, the badge turns Booked"],
  ["3 · Paid every day", "The bookings fold into the money: Held, then Next payout, then Paid, a beat apart"],
  ["4 · Run your day", "Today's games come in, the badge goes Live and its dot pulses"],
  ["Autoplay", "About 3.2 s a scene; it waits while the pointer is over it, while a control has keyboard focus and while the tab is hidden"],
  ["Keys", "← → step · Enter next, or List your arena on the last scene · Esc skips · a swipe on the stage steps too"],
  ["Reduced motion", "No autoplay; the stage cross-fades in 150 ms and shows each scene's end state"],
  ["Who sees it", "A new owner, once per browser (localStorage); ?walkthrough=1 plays it again, ?fresh=1 clears the flag, ?mode=login and ?step= skip it"],
];

/** The whole story, looping on demand: scene by scene on the same clock as the page. */
function Live() {
  const [n, setN] = useState(0);
  const [scene, setScene] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    let t = 0;
    const play = (i: number) => {
      if (!alive) return;
      setScene(i);
      if (i < SCENES - 1) t = window.setTimeout(() => play(i + 1), SCENE_MS[i]);
    };
    setScene(null);
    t = window.setTimeout(() => play(0), 400);
    return () => { alive = false; window.clearTimeout(t); };
  }, [n]);
  return (
    <div className={k.live}>
      <div className={s.row}>
        <Button variant="secondary" size="m" icon="play" onClick={() => setN((x) => x + 1)}>Replay</Button>
      </div>
      <div className={k.frame}><WalkStage scene={scene} /></div>
    </div>
  );
}

/** The progress bar on its own clock, with Pause and Replay. */
function Autoplay() {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  return (
    <div className={k.bar}>
      <StoryProgress
        total={SCENES}
        current={cur}
        duration={1600}
        paused={paused}
        onDone={() => setCur((c) => Math.min(c + 1, SCENES - 1))}
        onPick={setCur}
        label="Walkthrough progress"
        itemLabel={itemLabel}
      />
      <div className={s.row}>
        <Button variant="secondary" size="m" icon={paused ? "play" : "pause"} onClick={() => setPaused((p) => !p)}>{paused ? "Resume" : "Pause"}</Button>
        <Button variant="ghost" size="m" onClick={() => { setCur(-1); requestAnimationFrame(() => setCur(0)); }}>Replay</Button>
      </div>
    </div>
  );
}

export function WalkthroughKit() {
  return (
    <Section id="walkthrough" title="Walkthrough" note="The owners' story after the splash: one arena, four moments on one stage. Skip, Back and Next, four progress segments, about 3.2 s a scene">
      <div className={s.specs}>
        <Spec label="Story progress · autoplay, 1.6 s a segment here · tap a segment to jump" wide>
          <Autoplay />
        </Spec>
        <Spec label="Story progress · not started · scene 2 · last scene (no autoplay: the open segment is full)">
          <div className={k.bars}>
            <StoryProgress total={SCENES} current={-1} label="Walkthrough progress" itemLabel={itemLabel} />
            <StoryProgress total={SCENES} current={1} label="Walkthrough progress" itemLabel={itemLabel} />
            <StoryProgress total={SCENES} current={SCENES - 1} label="Walkthrough progress" itemLabel={itemLabel} />
          </div>
        </Spec>
        <Spec label="The stage, playing · the whole story on one stage" wide>
          <Live />
        </Spec>
        {[0, 1, 2, 3].map((i) => (
          <Spec key={i} label={`End state · ${BEATS[i]![0]}`}>
            <div className={k.frame}><WalkStage scene={i} still /></div>
          </Spec>
        ))}
        <Spec label="The story, the controls and who sees it" wide>
          <ol className={k.timeline}>
            {BEATS.map(([what, how]) => (
              <li key={what}><span className={`t-label ${k.when}`}>{what}</span><span className="t-body">{how}</span></li>
            ))}
          </ol>
        </Spec>
      </div>
    </Section>
  );
}
