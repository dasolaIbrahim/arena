// One guide as a compact row, for scanning (the search results): its icon, title, one line and where it belongs. A row is a
// link; the hairline fills, the words shift and the arrow comes in on hover and on focus (docs/website/direction.md §7.4).
import type { CSSProperties } from "react";
import Link from "next/link";
import type { IconName } from "@arena/icons";
import { Icon, cx } from "@arena/ui-web";
import c from "./help.module.css";

export function GuideRow({ href, title, summary, meta, icon, index }: { href: string; title: string; summary: string; meta?: string; icon?: IconName; index?: number }) {
  const rises = index !== undefined;
  return (
    <li className={cx(c.rowItem, rises && c.rise)} style={rises ? ({ "--i": index } as CSSProperties) : undefined}>
      <Link href={href} className={cx(c.row, icon && c.rowIcon)}>
        {icon && <Icon name={icon} size={20} className={c.rowGlyph} />}
        <span className={c.rowTitle}>{title}</span>
        <span className={c.rowSummary}>{summary}</span>
        {meta && <span className={c.rowMeta}>{meta}</span>}
        <Icon name="chevron" size={20} className={c.rowArrow} />
        <span className={c.rowLine} aria-hidden="true" />
      </Link>
    </li>
  );
}

/** The list the rows sit in. Rows run the full width of their column, one hairline between each. */
export function GuideRows({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cx(c.rows, className)}>{children}</ul>;
}
