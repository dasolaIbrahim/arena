"use client";
// "See what you pay", laid out as sherbet's three plans (measured 23 Dec 2026: three tall cards that rise together,
// the middle one picked out, the last on the light ground). Ours: the price first, the refund first (on Night), and
// Paystack (on Chalk). Each leads with its figure, the prototype's own sums (packages/mocks), whose digits roll in.
import type { CSSProperties, ReactNode } from "react";
import type { IconName } from "@arena/icons";
import { Icon, cx } from "@arena/ui-web";
import { useReveal } from "../motion";
import { tie } from "./tie";
import h from "./home.module.css";

export function PlanCard({ icon, title, line, figure, note, tone, children, index = 0 }: {
  icon: IconName; title: string; line: string; figure: ReactNode; note: string; tone?: "night" | "chalk"; children?: ReactNode; index?: number;
}) {
  const [ref, state] = useReveal<HTMLLIElement>();
  return (
    <li ref={ref} className={cx(h.plan)} data-tone={tone} data-reveal={state} style={{ "--i": index } as CSSProperties}>
      <div className={h.planTop}>
        <span className={h.planIcon}><Icon name={icon} size={24} /></span>
        <h3 className={h.planTitle}>{tie(title)}</h3>
      </div>
      <p className={h.planFigure}>{figure}</p>
      <p className={h.planNote}>{note}</p>
      <p className={h.planLine}>{tie(line)}</p>
      <div className={h.planFoot}>{children}</div>
    </li>
  );
}
