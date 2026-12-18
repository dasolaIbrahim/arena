"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { IconName } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import s from "./button.module.css";

export type ButtonVariant = "primary" | "go" | "secondary" | "ghost" | "danger";
export type ButtonSize = "l" | "m" | "s";

/**
 * One main button per screen, in Signal (owner, 18 Dec). Pressed: scale 0.97 plus the pressed colour. Loading keeps the
 * width and swaps the label for a 3-dot pulse. Disabled is never silent: pass `reason` and it shows under the button.
 */
export function Button({
  variant = "primary", size = "l", icon, price, loading, reason, block, children, className, disabled, ...rest
}: { variant?: ButtonVariant; size?: ButtonSize; icon?: IconName; price?: string; loading?: boolean; reason?: string; block?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const off = disabled || loading;
  const button = (
    <button
      type="button"
      className={cx(s.button, s[variant], s[size], block && s.block, price && s.priced, loading && s.loading, className)}
      disabled={off}
      aria-busy={loading || undefined}
      aria-describedby={reason && disabled ? rest.id && `${rest.id}-reason` : undefined}
      {...rest}
    >
      <span className={s.content}>
        {icon && <Icon name={icon} size={size === "s" ? 16 : 20} />}
        <span className="t-button">{children}</span>
      </span>
      {price && <span className={cx("t-button", s.price)}>{price}</span>}
      {loading && (
        <span className={s.dots} aria-hidden="true">
          <i /><i /><i />
        </span>
      )}
    </button>
  );
  if (!reason || !disabled) return button;
  return (
    <span className={cx(s.withReason, block && s.block)}>
      {button}
      <span id={rest.id && `${rest.id}-reason`} className={cx("t-caption", s.reason)}>{reason}</span>
    </span>
  );
}

/** A round icon-only control (menu, close, back, share). Always labelled; the target stays 44 px. */
export function IconButton({ icon, label, tone = "base", className, ...rest }: { icon: IconName; label: string; tone?: "base" | "plain" | "glass" } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} className={cx(s.iconButton, s[`ib_${tone}`], className)} {...rest}>
      <Icon name={icon} size={24} />
    </button>
  );
}
