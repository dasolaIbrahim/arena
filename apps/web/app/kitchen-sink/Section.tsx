import type { ReactNode } from "react";
import s from "./ks.module.css";

export function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} className={s.section} aria-labelledby={`${id}-h`}>
      <header className={s.head}>
        <h2 id={`${id}-h`} className="t-title-l">{title}</h2>
        {note && <p className={`t-body ${s.note}`}>{note}</p>}
      </header>
      {children}
    </section>
  );
}

export function Spec({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <figure className={wide ? `${s.spec} ${s.wide}` : s.spec}>
      <div className={s.stage}>{children}</div>
      <figcaption className={`t-caption ${s.cap}`}>{label}</figcaption>
    </figure>
  );
}
