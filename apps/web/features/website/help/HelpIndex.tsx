// /website/help/: the title, a search over every guide, the two groups as picture cards, "Start here" as cards and the contact.
import { site } from "@arena/copy";
import { Reveal, TextReveal } from "@/features/site/motion";
import { CourtLines } from "./CourtLines";
import { GroupCards, GuideCards } from "./GuideCard";
import { HelpSearch } from "./HelpSearch";
import { StuckBand } from "./StuckBand";
import { GROUPS, everyGuide, startHere } from "./data";
import c from "./help.module.css";

export function HelpIndex() {
  const t = site.help;
  const contact: { label: string; href: string }[] = [{ label: site.contact.emailLabel, href: `mailto:${site.contact.email}` }];
  // The WhatsApp number is in no source yet (site.contact.whatsappNumber is null), so its button is not drawn until it is.
  const whatsapp: string | null = site.contact.whatsappNumber;
  if (whatsapp) contact.unshift({ label: site.contact.whatsapp, href: `https://wa.me/${whatsapp}` });
  return (
    <div className={c.page}>
      <HelpSearch
        guides={everyGuide()}
        head={
          <>
            <CourtLines />
            <div className={c.railHead}>
              <TextReveal as="h1" lines={[t.hero.headline]} className={c.titleXl} />
              <p className={c.lede}>{t.hero.line}</p>
            </div>
          </>
        }
      >
        <section aria-labelledby="help-groups" className={c.section}>
          <h2 id="help-groups" className={c.sectionTitle}>{t.groups.headline}</h2>
          <GroupCards groups={GROUPS} />
        </section>

        <section aria-labelledby="help-start" className={c.section}>
          <div className={c.sectionHead}>
            <h2 id="help-start" className={c.sectionTitle}>{t.popular.headline}</h2>
            <p className={c.sectionLine}>{t.popular.line}</p>
          </div>
          <GuideCards guides={startHere()} />
        </section>

        <Reveal>
          <StuckBand id="talk" tone="raised" headline={t.talk.headline} line={site.contact.email} actions={contact} />
        </Reveal>
      </HelpSearch>
    </div>
  );
}
