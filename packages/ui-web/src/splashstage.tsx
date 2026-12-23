"use client";
// SplashStage: put a page behind ARENA's Splash, once per visit, with no flash (owner, 23 Dec 2026: "arena ownsers web
// should start from its own splash screen"). The page is hidden while the splash plays, settles in as the splash leaves
// (a 400 ms fade and an 8 px lift), and takes focus on its heading once the splash has gone.
//
//   <SplashStage storageKey="owner-start" landOn="[data-splash-land] > *"> …the page… </SplashStage>
//
// How it avoids a flash in the static export: the server's HTML is always the "play" state (the splash in it, the page
// hidden behind it). A small gate script, the stage's first child, runs while the HTML is parsed, before the first paint:
// it reads the visit's flag in sessionStorage and marks the stage data-splash-gate="skip" (seen already: the CSS hides the
// splash and shows the page, nothing plays) or "play" (and sets the flag). After hydration the stage takes over; a visit
// that arrives client-side, with no page load, decides here with the same flag. `?splash=1` plays it again, `?splash=0`
// never (reviews and screenshots). The page's own lockup carries data-splash-land; the splash's lockup lands on the
// element `landOn` picks inside it, so the hand-off is one continuous move.
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Splash } from "./splash";
import { SPLASH_FLAG } from "./splashflag";
import s from "./splash.module.css";

export type SplashStageProps = {
  /** The visit's memory key: one once-per-visit flag per key in sessionStorage, so each page has its own. */
  storageKey?: string;
  /** A selector for the page's own lockup, which the splash's lockup lands on. */
  landOn?: string;
  /** Play on every mount and every page load, with no memory (the kit's Replay; the coming-soon page). `?splash=0` still skips a page load. */
  always?: boolean;
  /** Fill a positioned parent instead of the window (the kit). */
  contained?: boolean;
  size?: number;
  /** The page is in: the hand-off has ended, or this visit had seen the splash already. From a client component only. */
  onDone?: () => void;
  /** The loading count under the logo (the website and coming soon). */
  progress?: boolean;
  children: ReactNode;
};

/** The gate script, run in the HTML before the first paint. ES5, no dependencies; it marks the stage it sits in. */
const gateScript = (storageKey: string, always = false) => {
  const key = JSON.stringify(SPLASH_FLAG + storageKey).replace(/</g, "\\u003c");
  return `(function(){try{var s=document.currentScript,e=s&&s.parentElement;if(!e)return;var q=location.search,f=/[?&]splash=1(&|$)/.test(q),o=/[?&]splash=0(&|$)/.test(q),k=${key},n=false,a=${always ? "true" : "false"};try{n=sessionStorage.getItem(k)==="1"}catch(x){}if(o||(!a&&n&&!f)){e.setAttribute("data-splash-gate","skip")}else{e.setAttribute("data-splash-gate","play");try{sessionStorage.setItem(k,"1")}catch(x){}}}catch(x){}})();`;
};

// Without JavaScript nothing could ever bring the page in, so the page shows and the splash stays out.
const NO_JS = "[data-splash-stage] > [data-splash-page]{opacity:1!important;animation:none!important}[data-splash-stage] > [data-splash-overlay]{display:none!important}[data-splash-stage] [data-splash-land]{visibility:visible!important}";

/** The client's version of the gate script's decision, for a visit that arrived without a page load. */
function decide(storageKey: string, always: boolean): "play" | "skip" {
  if (always) return "play";
  const q = new URLSearchParams(location.search).get("splash");
  if (q === "0") return "skip";
  const key = SPLASH_FLAG + storageKey;
  let seen = false;
  try { seen = sessionStorage.getItem(key) === "1"; } catch { /* storage is off: it plays each visit */ }
  if (seen && q !== "1") return "skip";
  try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
  return "play";
}

/**
 * Focus the page's heading, unless the visitor has already moved focus somewhere. If the page hasn't drawn its heading yet
 * (it is still loading behind the skeleton), wait for it for a few seconds.
 */
function focusHeading(root: HTMLElement | null) {
  if (!root) return;
  const find = () => {
    for (const sel of ["[data-splash-focus]", "h1", "h2"]) {
      const el = root.querySelector<HTMLElement>(sel);
      if (el) return el;
    }
    return null;
  };
  const go = () => {
    const now = document.activeElement;
    if (now && now !== document.body && now !== document.documentElement) return true;
    const el = find();
    if (!el) return false;
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    return true;
  };
  if (go()) return;
  const watch = new MutationObserver(() => { if (go()) watch.disconnect(); });
  watch.observe(root, { childList: true, subtree: true });
  window.setTimeout(() => watch.disconnect(), 4000);
}

const noSubscribe = () => () => {};

export function SplashStage({ storageKey = "app", landOn, always = false, contained = false, size, onDone, progress = false, children }: SplashStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The server's HTML is always "play": the splash is in it and the page is hidden. The gate decides before paint.
  const [phase, setPhase] = useState<"play" | "leave" | "done" | "skip">("play");
  const [showSplash, setShowSplash] = useState(true);
  const withGate = useSyncExternalStore(noSubscribe, () => false, () => true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let gate = el.getAttribute("data-splash-gate");
    if (gate === null) {
      gate = decide(storageKey, always);
      el.setAttribute("data-splash-gate", gate);
    }
    if (gate === "skip") {
      setPhase("skip");
      setShowSplash(false);
      onDone?.();
    }
    // The gate is decided once, on mount; onDone is read then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, always]);

  return (
    <div ref={ref} className={s.stage} data-splash-stage="" data-splash={phase} data-progress={progress ? "" : undefined} suppressHydrationWarning>
      {/* Only for the server's HTML and its hydration (a page load). A client-side visit creates no script, and decides itself. */}
      {withGate && <noscript><style>{NO_JS}</style></noscript>}
      {withGate && <script dangerouslySetInnerHTML={{ __html: gateScript(storageKey, always) }} />}
      <div className={s.page} data-splash-page="">{children}</div>
      {showSplash && (
        <Splash
          size={size}
          landOn={landOn}
          progress={progress}
          contained={contained}
          // A skip shows the page at once, under the fading splash; a leave settles it in.
          onLeave={(how) => setPhase(how === "skip" ? "done" : "leave")}
          onDone={() => { setPhase("done"); setShowSplash(false); focusHeading(ref.current); onDone?.(); }}
        />
      )}
    </div>
  );
}
