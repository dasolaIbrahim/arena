"use client";
import { useEffect, type ReactNode } from "react";
import { STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import type { IconName } from "@arena/icons";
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

/** One stroke of court lines, the brand's empty-state drawing. */
function CourtLines() {
  return (
    <svg className={s.court} viewBox="0 0 160 104" aria-hidden="true">
      <path d="M10 4h140a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6zM80 4v96M4 34h22v36H4M156 34h-22v36h22" />
      <circle cx="80" cy="52" r="14" />
    </svg>
  );
}

/** Court-line drawing, a title, one sentence, one action. */
export function EmptyState({ title, body, action, onAction, actionVariant = "secondary" }: { title: string; body?: string; action?: string; onAction?: () => void; actionVariant?: "go" | "secondary" }) {
  return (
    <div className={s.empty}>
      <CourtLines />
      <div className={s.emptyText}>
        <h3 className="t-title-m">{title}</h3>
        {body && <p className={cx("t-body", s.secondary)}>{body}</p>}
      </div>
      {action && <Button variant={actionVariant} size="m" onClick={onAction}>{action}</Button>}
    </div>
  );
}
