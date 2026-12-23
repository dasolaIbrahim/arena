// The footer (direction §6): a short line, every page of the site in four columns (so the site works without the menu
// and without JavaScript), then the big lockup and the legal line. On tall enough screens it sits under the page, which
// slides away and uncovers it (the curtain footers of joyful-studies and spinn).
import { site } from "@arena/copy";
import { LabelRoll } from "../motion";
import { FooterLogo } from "./FooterLogo";
import f from "./footer.module.css";

export function Footer({ inert }: { inert?: boolean }) {
  const { footer, contact } = site;
  return (
    <footer className={f.footer} inert={inert || undefined}>
      <div className={f.inner}>
        <div className={f.top}>
          <p className={f.line}>{footer.line}</p>
          <nav className={f.columns} aria-label={site.shell.footer}>
            {footer.columns.map((col) => (
              <div key={col.title} className={f.column}>
                <h2 className={f.colTitle}>{col.title}</h2>
                <ul className={f.links}>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a className={f.link} href={l.to}><LabelRoll>{l.label}</LabelRoll></a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className={f.column}>
              <h2 className={f.colTitle}>{footer.contact.label}</h2>
              <ul className={f.links}>
                <li><a className={f.link} href={`mailto:${contact.email}`}><LabelRoll>{footer.contact.value}</LabelRoll></a></li>
              </ul>
            </div>
          </nav>
        </div>
        <FooterLogo />
        <div className={f.legal}>
          <p>{footer.rights(2026)}</p>
          <p>{footer.launching}</p>
        </div>
      </div>
    </footer>
  );
}
