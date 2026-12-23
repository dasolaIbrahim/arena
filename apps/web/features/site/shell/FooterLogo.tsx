"use client";
// The footer's big lockup (direction §6): the Live Pin and the five letters of the wordmark, as the brand's outline
// paths. As the page uncovers the footer, the pin fades up, the letters climb out of their line one after another, and
// the Signal dot lights last: the visitor leaves on the gesture they arrived on. The rise is scrubbed by how much of the
// lockup is uncovered (the full-width footer wordmarks of cursr, spinn, joyful-studies, courtiva and oko rise or crop
// into view the same way), smoothed so it never jitters. Under the pointer the letter lifts and its neighbours follow
// (agenciex splits its footer word into pieces). The whole lockup is the "Back to top" link.
// Reduced motion: the lockup simply stands there, the dot lit.
import { useEffect, useId, useRef, type MouseEvent, type PointerEvent } from "react";
import { site } from "@arena/copy";
import { CENTRE_BAR, DOT, HEAD_PATH, PITCH_CUT } from "@arena/brand";
import { useReduceMotion } from "../motion";
import { CAP, LETTERS, LETTER_SPANS, LOCKUP_H, LOCKUP_W, PIN_K, WORD_X, WORD_Y } from "./glyphs";
import f from "./footer.module.css";

/** Where each part moves on the scrub (0 to 1): the pin first, then the letters 0.06 apart, the dot at the end. */
const PIN_SPAN = 0.25;
const LETTER_AT = 0.2;
const LETTER_STEP = 0.06;
const LETTER_SPAN = 0.26;
const DOT_ON = 0.85;
const DOT_OFF = 0.6;
/** The smoothing's time constant (ms): about the 1 s of duration.reveal from first move to rest. */
const TAU = 140;
/** Pointer lift in screen pixels: the letter, then its neighbours (direction §6). */
const LIFT = [12, 5] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

export function FooterLogo() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduce = useReduceMotion();
  const wrap = useRef<HTMLAnchorElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pin = useRef<SVGGElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const rise = useRef<(SVGGElement | null)[]>([]);
  const lift = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const host = wrap.current;
    if (!host) return;
    const paint = (p: number) => {
      const pp = easeOut(clamp(p / PIN_SPAN));
      if (pin.current) {
        pin.current.style.opacity = String(pp);
        pin.current.style.transform = `translate(0px, ${(1 - pp) * CAP * 0.05}px)`;
      }
      rise.current.forEach((g, i) => {
        if (!g) return;
        const t = easeOut(clamp((p - LETTER_AT - i * LETTER_STEP) / LETTER_SPAN));
        g.style.transform = `translate(0px, ${(1 - t) * CAP * 1.1}px)`;
      });
    };
    const light = (on: boolean) => { if (dot.current) dot.current.toggleAttribute("data-lit", on); };
    if (reduce) {
      paint(1);
      light(true);
      return;
    }
    let shown = 0;
    let lit = false;
    let raf = 0;
    let last = 0;
    let running = false;
    const target = () => {
      const r = host.getBoundingClientRect();
      const page = document.getElementById("main")?.getBoundingClientRect().bottom ?? -Infinity;
      const top = Math.max(r.top, page);
      const bottom = Math.min(r.bottom, window.innerHeight);
      return r.height > 0 ? clamp((bottom - top) / r.height) : 0;
    };
    const frame = (now: number) => {
      const dt = last ? now - last : 16;
      last = now;
      const want = target();
      shown += (want - shown) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(want - shown) < 0.001) shown = want;
      paint(shown);
      if (!lit && shown >= DOT_ON) { lit = true; light(true); }
      else if (lit && shown < DOT_OFF) { lit = false; light(false); }
      raf = running ? requestAnimationFrame(frame) : 0;
    };
    shown = target();
    paint(shown);
    lit = shown >= DOT_ON;
    light(lit);
    // Only while the footer is near the screen.
    const io = new IntersectionObserver(([e]) => {
      running = !!e?.isIntersecting;
      if (running && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    }, { rootMargin: "25% 0px 25% 0px" });
    io.observe(host);
    return () => { io.disconnect(); running = false; cancelAnimationFrame(raf); };
  }, [reduce]);

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (reduce || e.pointerType === "touch" || !svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * LOCKUP_W - WORD_X;
    const unit = LOCKUP_W / r.width;
    const at = LETTER_SPANS.findIndex(([a, b]) => x >= a && x < b);
    lift.current.forEach((g, i) => {
      if (!g) return;
      const d = at < 0 ? 9 : Math.abs(i - at);
      const px = d === 0 ? LIFT[0] : d === 1 ? LIFT[1] : 0;
      g.style.transform = `translate(0px, ${-px * unit}px)`;
    });
  };
  const onLeave = () => lift.current.forEach((g) => { if (g) g.style.transform = ""; });

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.querySelector<HTMLElement>("header a[href]")?.focus({ preventScroll: true });
  };

  const mask = `pin${id}`;
  const clip = `word${id}`;
  return (
    <a ref={wrap} href="#top" className={f.logo} aria-label={site.footer.backToTop} onPointerMove={onMove} onPointerLeave={onLeave} onClick={onClick}>
      <svg ref={svg} className={f.logoSvg} viewBox={`0 0 ${LOCKUP_W} ${LOCKUP_H}`} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clip}>
            <rect x={WORD_X - CAP * 0.1} y={WORD_Y - CAP * 0.3} width={LETTER_SPANS[4]![1] + CAP * 0.2} height={CAP * 1.32} />
          </clipPath>
        </defs>
        <g ref={pin} className={f.pin}>
          <g transform={`scale(${PIN_K}) translate(-6 -1.25)`}>
            <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={-2} width={48} height={50}>
              <path d={HEAD_PATH} fill="#fff" />
              <rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} fill="#000" />
              <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="#000" />
            </mask>
            <path d={HEAD_PATH} fill="currentColor" mask={`url(#${mask})`} />
            <rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} fill="currentColor" />
            <circle ref={dot} className={f.dot} cx={DOT.cx} cy={DOT.cy} r={DOT.r} data-lit="" />
          </g>
        </g>
        <g clipPath={`url(#${clip})`}>
          <g transform={`translate(${WORD_X} ${WORD_Y})`}>
            {LETTERS.map((d, i) => (
              <g key={i} ref={(el) => { lift.current[i] = el; }} className={f.lift}>
                <g ref={(el) => { rise.current[i] = el; }}>
                  <path d={d} fill="currentColor" />
                </g>
              </g>
            ))}
          </g>
        </g>
      </svg>
    </a>
  );
}
