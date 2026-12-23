"use client";
// The steps of a guide, numbered because the order is the point. Each step names the real screen it is about and links to
// it in the live prototype (the phone app at /phone, the owner dashboard at /m), in a new tab. The step being read has its
// number lit (Stone to Chalk, a solid tone step), so the place in the sequence is always in view.
import { site } from "@arena/copy";
import { Icon } from "@arena/ui-web";
import { screenHref } from "./data";
import { useActiveId } from "./useActiveId";
import c from "./help.module.css";

export type StepData = { text: string; route: string; shows: string };

/** `lit` holds one step lit (1-based) whatever the scroll, for the design-system kit; `idPrefix` keeps ids apart when several lists share a page. */
export function GuideSteps({ steps, lit, idPrefix = "step" }: { steps: readonly StepData[]; lit?: number; idPrefix?: string }) {
  const t = site.help.guide;
  const ids = steps.map((_, i) => `${idPrefix}-${i + 1}`);
  const read = useActiveId(ids);
  const active = lit ? ids[lit - 1] : read;
  return (
    <ol role="list" className={c.steps}>
      {steps.map((step, i) => {
        const href = screenHref(step.route);
        return (
          <li key={`${i}-${step.text}`} id={ids[i]} className={c.step} data-active={active === ids[i] || undefined}>
            <span className={c.stepNo} aria-hidden="true">{i + 1}</span>
            <div className={c.stepBody}>
              <p className={c.stepText}>{step.text}</p>
              <p className={c.stepShows}>{site.inline([t.screenLabel, step.shows])}</p>
              {href && (
                <a href={href} target="_blank" rel="noopener" className={c.stepLink}>
                  {t.openScreen}
                  <Icon name="open" size={16} className={c.stepLinkIcon} />
                  <span className={c.sr}>. {t.stepOf(i + 1, steps.length)}. {t.newTab}</span>
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
