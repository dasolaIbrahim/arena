// /website/privacy/ and /website/terms/: the copy's plain facts, in the copy's order, with one quiet line that says the page
// is a draft waiting for a legal review. The copy's `note` lines ("To confirm: …", "To write: …") are the studio's own
// reminders and are never drawn; the owner has not had these pages reviewed yet.
import { site } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import { LabelRoll, TextReveal } from "@/features/site/motion";
import h from "../help/help.module.css";
import { SectionIndex } from "./SectionIndex";
import l from "./legal.module.css";

type Block = {
  headline: string;
  line: string;
  items?: readonly string[];
  cards?: readonly { title: string; line: string }[];
  buttons?: readonly { label: string; to: string }[];
};
type LegalCopy = { order: readonly string[] } & Record<string, unknown>;

export function LegalPage({ page }: { page: LegalCopy }) {
  const blocks = page as unknown as Record<string, Block | undefined>;
  const hero = blocks.hero;
  if (!hero) return null;
  const sections = page.order.flatMap((key) => {
    const block = blocks[key];
    return key === "hero" || !block ? [] : [{ key, block }];
  });
  return (
    <div className={h.page}>
      <div className={h.split}>
        <header className={cx(h.rail, h.stick)}>
          <div className={h.railHead}>
            <TextReveal as="h1" lines={[hero.headline]} className={h.title} />
            <p className={h.lede}>{hero.line}</p>
            <p className={l.draft}>
              <Icon name="info" size={16} />
              {site.legal.draft}
            </p>
          </div>
          {sections.length >= 4 && (
            <div className={l.onlyWide}>
              <SectionIndex items={sections.map(({ key, block }) => ({ id: `legal-${key}`, label: block.headline }))} />
            </div>
          )}
        </header>
        <div className={h.main}>
          {sections.map(({ key, block: b }) => {
            return (
              <section key={key} aria-labelledby={`legal-${key}`} className={l.section}>
                <div className={h.sectionHead}>
                  <h2 id={`legal-${key}`} className={h.sectionTitle}>{b.headline}</h2>
                  <p className={h.sectionLine}>{b.line}</p>
                </div>
                {b.cards && (
                  <ul role="list" className={l.facts}>
                    {b.cards.map((card) => (
                      <li key={card.title} className={l.fact}>
                        <p className={l.factTitle}>{card.title}</p>
                        <p className={l.factLine}>{card.line}</p>
                      </li>
                    ))}
                  </ul>
                )}
                {b.items && (
                  <ul role="list" className={l.facts}>
                    {b.items.map((item) => (
                      <li key={item} className={l.fact}>
                        <p className={l.factTitle}>{item}</p>
                      </li>
                    ))}
                  </ul>
                )}
                {b.buttons && (
                  <div className={h.actions}>
                    {b.buttons.map((btn) => (
                      <a key={btn.label} href={btn.to} className={h.pill}><LabelRoll>{btn.label}</LabelRoll></a>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
