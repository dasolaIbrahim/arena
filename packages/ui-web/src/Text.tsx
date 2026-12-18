import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import s from "./text.module.css";

export type TextVariant =
  | "display-xl" | "display-l" | "display-m"
  | "score-xl" | "score-l" | "score-m"
  | "title-l" | "title-m" | "lede" | "body" | "body-strong" | "button" | "label" | "caption";
export type TextTone = "primary" | "secondary" | "tertiary" | "disabled" | "live" | "error" | "warning" | "onPanel" | "onPanelMuted" | "inverse";

/**
 * Type from the six-size scale (Sora; owner, 18 Dec 2026). The `t-*` classes live in the app's globals.css, built from
 * the tokens. Tone is a colour role, never a raw value.
 */
export function Text({ as: Tag = "span", variant = "body", tone, className, children, ...rest }: { as?: ElementType; variant?: TextVariant; tone?: TextTone; className?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={cx(`t-${variant}`, tone && s[tone], className)} {...rest}>
      {children}
    </Tag>
  );
}
