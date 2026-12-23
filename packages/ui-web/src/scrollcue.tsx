"use client";
// ScrollCue (owner, 23 Dec 2026: "add an indicator that shows that you can scroll"): a small solid pill at the bottom of
// the window, there only while the page is at the top and more of it waits below. The chevron nudges down 4 px over
// 400 ms at most every 2 s (the Live dot's rhythm); the pill fades away once the page moves and comes back at the top.
// A tap brings `to` into view, or most of a screen. With reduced motion the chevron stays still and the page jumps.
// `inline` sits in the flow and always shows (the kit). Words come in as props (the copy lives in @arena/copy).
import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { cx } from "./cx";
import s from "./scrollcue.module.css";

export type ScrollCueProps = { label: string; to?: string; inline?: boolean; className?: string };

export function ScrollCue({ label, to, inline = false, className }: ScrollCueProps) {
  const [show, setShow] = useState(inline);
  useEffect(() => {
    if (inline) return;
    const check = () => {
      const below = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      setShow(window.scrollY < 24 && below > 48);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(document.body);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [inline]);
  const go = () => {
    if (inline) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const target = to ? document.getElementById(to) : null;
    if (target) target.scrollIntoView({ behavior, block: "start" });
    else window.scrollBy({ top: Math.round(window.innerHeight * 0.8), behavior });
  };
  return (
    <button type="button" className={cx(s.cue, inline && s.inline, className)} data-show={show || undefined} inert={!show} onClick={go}>
      <span>{label}</span>
      <span className={s.chevron} aria-hidden>
        <Icon name="chevron" size={16} />
      </span>
    </button>
  );
}
