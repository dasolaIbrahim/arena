"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import type { IconName } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { buzz } from "./now";
import s from "./controls.module.css";


/**
 * Press and hold for check-in and destructive owner actions. The ring fills over 900 ms; let go early and it springs
 * back. Space or Enter held on the keyboard does the same. States: idle · holding · complete.
 */
export function HoldButton({ label, doneLabel, icon = "check", onComplete, tone = "go", disabled }: { label: string; doneLabel?: string; icon?: IconName; onComplete: () => void; tone?: "go" | "danger"; disabled?: boolean }) {
  const [state, setState] = useState<"idle" | "holding" | "complete">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticks = useRef<ReturnType<typeof setInterval> | null>(null);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    if (ticks.current) clearInterval(ticks.current);
    timer.current = ticks.current = null;
  };
  const start = () => {
    if (disabled || state === "complete") return;
    setState("holding");
    buzz(8);
    ticks.current = setInterval(() => buzz(4), 225);
    timer.current = setTimeout(() => {
      clear();
      setState("complete");
      buzz([12, 40, 24]);
      onComplete();
    }, 900);
  };
  const cancel = () => {
    if (state !== "holding") return;
    clear();
    setState("idle");
  };
  useEffect(() => clear, []);
  return (
    <div className={cx(s.hold, s[`hold_${tone}`], s[`hold_${state}`])}>
      <button
        type="button"
        className={s.holdButton}
        disabled={disabled}
        aria-label={state === "complete" ? doneLabel ?? label : label}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") cancel(); }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg className={s.ring} viewBox="0 0 88 88" aria-hidden="true">
          <circle className={s.ringTrack} cx="44" cy="44" r="42" />
          <circle className={s.ringFill} cx="44" cy="44" r="42" pathLength={1} />
        </svg>
        <Icon name={state === "complete" ? "check" : icon} size={32} />
      </button>
      <span className={cx("t-label", s.holdLabel)} aria-live="polite">{state === "complete" ? doneLabel ?? label : label}</span>
    </div>
  );
}

/** A pill for filters and quick choices. Selected is the quiet surface step (owner, 18 Dec: no loud white). */
export function Chip({ selected, icon, count, children, className, ...rest }: { selected?: boolean; icon?: IconName; count?: number; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-pressed={selected} className={cx(s.chip, selected && s.chipOn, className)} {...rest}>
      {icon && <Icon name={icon} size={16} />}
      <span className="t-label">{children}</span>
      {count !== undefined && <span className={cx("t-caption", s.count)}>{count}</span>}
    </button>
  );
}

/** 2 to 4 segments; the thumb slides on transform only. */
export function SegmentedControl<T extends string>({ options, value, onChange, label }: { options: ReadonlyArray<{ value: T; label: string }>; value: T; onChange: (v: T) => void; label: string }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div role="radiogroup" aria-label={label} className={s.segmented} style={{ "--n": options.length, "--i": i } as CSSProperties}>
      <span className={s.thumb} aria-hidden="true" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={cx("t-label", s.segment, o.value === value && s.segmentOn)}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const initials = (name: string) => name.split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: 24 | 32 | 40 | 56 }) {
  return (
    <span className={s.avatar} style={{ "--size": `${size}px` } as CSSProperties}>
      {src ? <img src={src} alt="" width={size} height={size} /> : <span className={size >= 40 ? "t-label" : "t-caption"}>{initials(name)}</span>}
      <span className={s.srOnly}>{name}</span>
    </span>
  );
}

/** Up to four faces, then "+11 players". Each face carries a ring in the canvas colour so overlaps stay clean. */
export function AvatarStack({ people, total, more }: { people: ReadonlyArray<{ name: string; src?: string }>; total: number; more: (n: number) => string }) {
  const shown = people.slice(0, 4);
  const rest = total - shown.length;
  return (
    <span className={s.stack}>
      <span className={s.faces}>
        {shown.map((p) => <Avatar key={p.name} name={p.name} src={p.src} size={32} />)}
      </span>
      {rest > 0 && <span className={cx("t-label", s.more)}>{more(rest)}</span>}
    </span>
  );
}

/** Five rounded stars. Display shows half steps; input takes whole stars. */
export function RatingStars({ value, onChange, label, size = 16 }: { value: number; onChange?: (v: number) => void; label: string; size?: 16 | 20 | 24 }) {
  if (onChange) {
    return (
      <div role="radiogroup" aria-label={label} className={s.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}`} className={cx(s.starButton, n <= value && s.starOn)} onClick={() => onChange(n)}>
            <Icon name={n <= value ? "star" : "starOutline"} size={24} />
          </button>
        ))}
      </div>
    );
  }
  const v = Math.round(value * 2) / 2;
  return (
    <span className={s.stars} role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={s.star} style={{ "--fill": `${Math.min(1, Math.max(0, v - n + 1)) * 100}%` } as CSSProperties}>
          <Icon name="star" size={size} className={s.starBack} />
          <Icon name="star" size={size} className={s.starFront} />
        </span>
      ))}
    </span>
  );
}

/**
 * On or off, named by the words beside it. The track turns Pitch green when on (the brain: on-state controls that
 * aren't the main action); the knob moves on transform only. The target stays 44 px tall.
 */
export function Switch({ checked, onChange, label, disabled, className }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={cx(s.switch, checked && s.switchOn, className)}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
    >
      <span className={s.track} aria-hidden="true"><span className={s.knob} /></span>
    </button>
  );
}

/** Content-shaped placeholder; a slow opacity breath (1.2 s), still under reduce motion. */
export function Skeleton({ width = "100%", height = 16, radius = "var(--radius-xs)", className }: { width?: number | string; height?: number | string; radius?: string; className?: string }) {
  return <span aria-hidden="true" className={cx(s.skeleton, className)} style={{ width, height, borderRadius: radius }} />;
}

/** For KYC and onboarding: one segment per step, and the words. */
export function ProgressSteps({ total, current, label }: { total: number; current: number; label: string }) {
  return (
    <div className={s.steps}>
      <div className={s.stepBar} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={label}>
        {Array.from({ length: total }, (_, i) => <span key={i} className={cx(s.step, i < current && s.stepDone)} />)}
      </div>
      <span className={cx("t-caption", s.stepText)}>{label}</span>
    </div>
  );
}
