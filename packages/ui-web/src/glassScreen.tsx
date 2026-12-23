// The one glass material (docs/04 §9) as a full screen, for the website's menu page only (owner, 23 Dec 2026, 09:37:
// "the background should be glassmorphism just like our design system"). It is <Glass> itself, so the blur, the
// saturation, the top highlight and the fallbacks are the same; only the shape and the tint change. A whole page of text
// sits on it, so the tint is raised halfway from the glass tint to the frosted solid (docs/04 §9's legibility rule:
// raise the tint, never thin the text). Browsers without backdrop-filter get the frosted solid, reduced transparency
// the solid. Never on content, never twice on one screen; animate its opacity and transform only, never the blur.
import type { HTMLAttributes, ReactNode } from "react";
import { Glass } from "./chrome";
import { cx } from "./cx";
import g from "./glassScreen.module.css";

export function GlassScreen({ className, children, ...rest }: { className?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return (
    <Glass variant="card" className={cx(g.screen, className)} {...rest}>
      {children}
    </Glass>
  );
}
