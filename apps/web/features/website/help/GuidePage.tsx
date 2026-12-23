// /website/help/<group>/<guide>/: one guide. Its title and one line stay in view on the left while the steps scroll on the
// right; then the tips, the related guides, the guides either side, and the way to a person. A guide's `toConfirm` lines
// are for the studio and are never read here.
import Link from "next/link";
import { site } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import { LabelRoll, Reveal, TextReveal } from "@/features/site/motion";
import { Breadcrumb } from "./Breadcrumb";
import { GuideCards, PagerCard } from "./GuideCard";
import { GuideSteps } from "./GuideSteps";
import { ProgressHairline } from "./ProgressHairline";
import { StuckBand } from "./StuckBand";
import { groupInfo, neighbours, relatedGuides, type GroupId, type GuideData } from "./data";
import c from "./help.module.css";

export function GuidePage({ group, guide }: { group: GroupId; guide: GuideData }) {
  const info = groupInfo(group);
  const t = site.help.guide;
  const related = relatedGuides(group, guide);
  const { previous, next } = neighbours(group, guide.slug);
  return (
    <div className={c.page}>
      <ProgressHairline />
      <div className={c.split}>
        <header className={cx(c.rail, c.stick)}>
          <div className={c.railHead}>
            <Breadcrumb
              trail={[
                { label: site.help.breadcrumb.root, href: site.links.help },
                { label: info.title, href: info.url },
                { label: guide.title },
              ]}
            />
            <TextReveal as="h1" lines={[guide.title]} className={c.title} />
            <p className={c.lede}>{guide.summary}</p>
            <p className={c.meta}>{site.inline([info.title, t.stepCount(guide.steps.length)])}</p>
          </div>
          <Link href={info.url} className={c.back}>
            <Icon name="back" size={16} />
            <LabelRoll>{t.backTo(info.title)}</LabelRoll>
          </Link>
        </header>

        <div className={c.main}>
          <section aria-labelledby="guide-steps">
            <h2 id="guide-steps" className={c.sectionTitle}>{t.stepsTitle}</h2>
            <GuideSteps steps={guide.steps} />
          </section>

          {guide.tips.length > 0 && (
            <section aria-labelledby="guide-tips">
              <h2 id="guide-tips" className={c.sectionTitle}>{t.tipsTitle}</h2>
              <ul role="list" className={c.tips}>
                {guide.tips.map((tip) => <li key={tip}>{tip}</li>)}
              </ul>
            </section>
          )}

        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="guide-related" className={c.section}>
          <h2 id="guide-related" className={c.sectionTitle}>{t.relatedTitle}</h2>
          <GuideCards guides={related} />
        </section>
      )}

      {(previous || next) && (
        <nav aria-label={`${t.previous} · ${t.next}`} className={c.pager}>
          {previous && <PagerCard guide={previous} direction="previous" />}
          {next && <PagerCard guide={next} direction="next" />}
        </nav>
      )}

      <Reveal>
        <StuckBand
          headline={t.stillStuck.headline}
          line={t.stillStuck.line}
          actions={[{ label: t.stillStuck.button, href: `${t.stillStuck.to}#talk` }]}
        />
      </Reveal>
    </div>
  );
}
