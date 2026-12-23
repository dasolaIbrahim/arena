"use client";
// The coming-soon page's second section: one living poster per user group, in the brand posters' grammar (the picture,
// then the words under it in display capitals, one line, a footer row).
//   Players, on Night (poster 02): the app's own walkthrough stage drawing the night map and playing Find · Book · Play
//   · Share, twice, then resting on the map with its pins (useStory).
//   Arena owners, on Chalk (poster 05): the owner's real lanes component, their day filling with bookings as it comes
//   into view. Sample content, labelled so.
// Each poster lifts a little under the pointer and its picture grows a touch; its one button takes you up to the form.
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { en } from "@arena/copy";
import { OWNER_ARENAS, OWNER_BOOKINGS, showcase } from "@arena/mocks";
import { motion as tokens } from "@arena/tokens";
import { ArenaLanes, cx, type LaneBooking } from "@arena/ui-web";
import { Ripple, TextReveal, useReveal } from "./motion";
import { Stage } from "./Stage";
import { useStory } from "./useStory";
import c from "./coming-soon.module.css";

const t = en.comingSoon;

export function Posters() {
  return (
    <div className={c.posters}>
      <PlayersPoster />
      <OwnersPoster />
    </div>
  );
}

function Poster({ id, ground, title, items, picture, meta, control }: {
  id: string; ground: "night" | "chalk"; title: readonly string[]; items: readonly string[]; picture: ReactNode; meta: string; control?: ReactNode;
}) {
  return (
    <article className={c.poster} data-ground={ground} data-theme={ground === "chalk" ? "chalk" : undefined} aria-labelledby={id}>
      <div className={c.picture}>
        <div className={c.pictureInner}>{picture}</div>
      </div>
      <div className={c.posterWords}>
        <TextReveal as="h2" id={id} on="view" lines={title} className={cx("t-display-l", c.posterTitle)} />
        <p className={cx("t-body", c.posterLine)}>{items.join(" · ")}</p>
      </div>
      <div className={c.posterFoot}>
        <ToForm />
        <p className={cx("t-caption", c.posterMeta)}>{meta}</p>
        {control}
      </div>
    </article>
  );
}

/** Takes you up to the one form and puts the cursor in it (or on "You're on the list" if you've joined). */
function ToForm() {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    const form = document.getElementById("waitlist");
    if (!form) return;
    e.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    const target = form.querySelector<HTMLElement>('input[name="email"]') ?? form.querySelector<HTMLElement>('[tabindex="-1"]');
    target?.focus({ preventScroll: true });
  };
  return (
    <Ripple className={c.footGo}>
      <a className={cx("t-label", c.toForm)} href="#waitlist" onClick={go}>{t.toForm}</a>
    </Ripple>
  );
}

function PlayersPoster() {
  const box = useRef<HTMLDivElement>(null);
  const story = useStory(box);
  const playing = story.mode === "playing";
  const control = story.reduce ? undefined : (
    <button type="button" className={c.storyToggle} onClick={story.toggle} aria-label={playing ? t.preview.pause : t.preview.play}>
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {playing ? <path d="M9 6v12M15 6v12" /> : <path d="M8 5.5v13l10.5-6.5z" />}
      </svg>
    </button>
  );
  return (
    <Poster
      id="players-title"
      ground="night"
      title={t.players.title}
      items={t.players.items}
      meta={`${t.preview.label} · ${t.preview.note}`}
      control={control}
      picture={
        <div ref={box} className={c.story}>
          <motion.div className={c.storyFade} style={{ opacity: story.fade }}>
            <Stage p={story.p} className={c.stage} />
          </motion.div>
        </div>
      }
    />
  );
}

/* ---- The owner's day ---- */
const DAY = showcase.TODAY;
const NOW = showcase.NOW.toISOString();
const ARENAS = OWNER_ARENAS.slice(0, 2).map((a) => ({ id: a.id, name: a.name }));
const IDS = new Set(ARENAS.map((a) => a.id));
/** Today's bookings at the first two arenas, in the order they start, labelled by how they came in. No names, no money. */
const BOOKINGS: LaneBooking[] = OWNER_BOOKINGS
  .filter((b) => IDS.has(b.arena.id) && b.status !== "cancelled" && new Date(Date.parse(b.start) + 36e5).toISOString().slice(0, 10) === DAY)
  .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
  .map((b) => ({ id: b.id, arenaId: b.arena.id, start: b.start, end: b.end, source: b.source, label: t.owners.booked, live: b.status === "live" }));
const FIRST = ARENAS.slice(0, 1);
/** The afternoon and evening on a wide poster; on a narrow one, one arena's evening at full size (no clipped blocks). */
const FROM = 15;
const TILL = 22;
const EVENING = 17;
const lagosHour = (iso: string) => new Date(Date.parse(iso) + 36e5).getUTCHours();

/** The lanes fill one booking at a time once the poster is in view; on the server and with reduced motion, the whole day. */
function OwnerDay() {
  const [ref, state] = useReveal<HTMLDivElement>();
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (state !== "shown") return;
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      n += 1;
      setCount(n);
      if (n < BOOKINGS.length) timer = setTimeout(tick, tokens.duration.feedback);
    };
    timer = setTimeout(tick, tokens.duration.enter);
    return () => clearTimeout(timer);
  }, [state]);
  const shown = state === undefined ? BOOKINGS : BOOKINGS.slice(0, state === "hidden" ? 0 : count);
  return (
    <div ref={ref} className={c.day} aria-hidden="true">
      {/* Two arenas where the poster is wide enough; one on a narrow poster, so no column is cut off. */}
      <div className={c.dayWide}>
        <ArenaLanes arenas={ARENAS} from={FROM} till={TILL} bookings={shown} now={NOW} label={t.owners.panel} />
      </div>
      <div className={c.dayNarrow}>
        <ArenaLanes arenas={FIRST} from={EVENING} till={TILL} bookings={shown.filter((b) => b.arenaId === FIRST[0]?.id && lagosHour(b.start) >= EVENING)} now={NOW} label={t.owners.panel} />
      </div>
    </div>
  );
}

function OwnersPoster() {
  return (
    <Poster id="owners-title" ground="chalk" title={t.owners.title} items={t.owners.items} meta={`${t.owners.panel} · ${t.owners.sample}`} picture={<OwnerDay />} />
  );
}
