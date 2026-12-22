"use client";
import { useEffect, type ReactNode } from "react";
import { STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { EMPTY_ART, EMPTY_ART_BOX, type EmptyArt, type IconName } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { Button, IconButton } from "./Button";
import s from "./feedback.module.css";

/**
 * A status is always symbol + label, never colour alone. `dot`: the symbol, the label for screen readers only.
 * `compact`: symbol and words, no ground. `full`: the brand pill; `inverse` is the poster pill for photos.
 */
export function StatusBadge({ status, size = "compact", tone = "quiet", pulse, children }: { status: Status; size?: "dot" | "compact" | "full"; tone?: "quiet" | "inverse"; pulse?: boolean; children?: ReactNode }) {
  const label = children ?? STATUS_LABEL[status];
  const live = status === "live" && pulse !== false;
  if (size === "dot") {
    return (
      <span className={s.dotOnly}>
        <StatusSymbol status={status} size={16} pulse={live} />
        <span className={s.srOnly}>{label}</span>
      </span>
    );
  }
  return (
    <span className={cx(size === "full" ? "t-button" : "t-label", s.badge, size === "full" && s.pill, size === "full" && tone === "inverse" && s.inverse)}>
      <StatusSymbol status={status} size={size === "full" ? 20 : 16} pulse={live} />
      {label}
    </span>
  );
}

/** The cancellation preset, one plain line, and an info button that opens the full policy. */
export function PolicyBadge({ name, line, infoLabel, onInfo }: { name: string; line: string; infoLabel: string; onInfo?: () => void }) {
  return (
    <div className={s.policy}>
      <div className={s.policyText}>
        <span className="t-body-strong">{name}</span>
        <span className={cx("t-body", s.secondary)}>{line}</span>
      </div>
      {onInfo && <IconButton icon="info" label={infoLabel} tone="plain" onClick={onInfo} />}
    </div>
  );
}

export type BannerTone = "offline" | "warning" | "info" | "pending";
const BANNER_ICON: Record<BannerTone, IconName> = { offline: "offline", warning: "alert", info: "info", pending: "clock" };

/** Inline and full width: offline, a strike warning, prepay required, verification pending. Critical ones can't be dismissed. */
export function Banner({ tone, children, action, onAction, onDismiss, dismissLabel }: { tone: BannerTone; children: ReactNode; action?: string; onAction?: () => void; onDismiss?: () => void; dismissLabel?: string }) {
  return (
    <div className={cx(s.banner, s[`banner_${tone}`])} role={tone === "warning" ? "alert" : "status"}>
      <Icon name={BANNER_ICON[tone]} size={20} className={s.bannerIcon} />
      <p className={cx("t-body", s.bannerText)}>{children}</p>
      {action && <Button variant="secondary" size="s" onClick={onAction}>{action}</Button>}
      {onDismiss && <IconButton icon="close" label={dismissLabel ?? "Dismiss"} tone="plain" onClick={onDismiss} />}
    </div>
  );
}

export type ToastTone = "success" | "error" | "info";
const TOAST_ICON: Record<ToastTone, IconName> = { success: "check", error: "alert", info: "info" };

/** Glass, above the tab bar. Leaves on its own after 4 s, or 6 s when it offers Undo. */
export function Toast({ tone = "success", children, undoLabel, onUndo, onDismiss, static: isStatic }: { tone?: ToastTone; children: ReactNode; undoLabel?: string; onUndo?: () => void; onDismiss?: () => void; static?: boolean }) {
  useEffect(() => {
    if (isStatic || !onDismiss) return;
    const t = setTimeout(onDismiss, onUndo ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [isStatic, onDismiss, onUndo]);
  return (
    <div className={cx(s.toast, s[`toast_${tone}`])} role={tone === "error" ? "alert" : "status"}>
      <Icon name={TOAST_ICON[tone]} size={20} className={s.toastIcon} />
      <p className={cx("t-body", s.toastText)}>{children}</p>
      {onUndo && <button type="button" className={cx("t-button", s.undo)} onClick={onUndo}>{undoLabel ?? "Undo"}</button>}
    </div>
  );
}

export type { EmptyArt };

/** One empty-state drawing (@arena/icons EMPTY_ART), in the quiet line tone. */
export function EmptyArtLines({ art = "pitch", className }: { art?: EmptyArt; className?: string }) {
  const a = EMPTY_ART[art];
  return (
    <svg className={cx(s.court, className)} viewBox={`0 0 ${EMPTY_ART_BOX.width} ${EMPTY_ART_BOX.height}`} aria-hidden="true">
      <path d={a.d} />
      {a.circle && <circle {...a.circle} />}
    </svg>
  );
}

/** A drawing in court lines, the reason, at most one way forward. `art` picks the drawing (default: the pitch). */
export function EmptyState({ title, body, action, onAction, actionVariant = "secondary", art = "pitch" }: { title: string; body?: string; action?: string; onAction?: () => void; actionVariant?: "go" | "secondary"; art?: EmptyArt }) {
  return (
    <div className={s.empty}>
      <EmptyArtLines art={art} />
      <div className={s.emptyText}>
        <h3 className="t-title-m">{title}</h3>
        {body && <p className={cx("t-body", s.secondary)}>{body}</p>}
      </div>
      {action && <Button variant={actionVariant} size="m" onClick={onAction}>{action}</Button>}
    </div>
  );
}
