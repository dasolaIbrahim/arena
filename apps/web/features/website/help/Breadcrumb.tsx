// Help / Players / Book a slot. The last one is where you are, so it is not a link.
import Link from "next/link";
import { site } from "@arena/copy";
import c from "./help.module.css";

export type Crumb = { label: string; href?: string };

export function Breadcrumb({ trail }: { trail: readonly Crumb[] }) {
  return (
    <nav aria-label={site.help.breadcrumb.label} className={c.crumbs}>
      <ol>
        {trail.map((crumb, i) => (
          <li key={crumb.label}>
            {i > 0 && <span className={c.slash} aria-hidden="true">/</span>}
            {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
