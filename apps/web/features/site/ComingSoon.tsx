// The page before launch (owner, 22 Dec 2026, 12:46: "coming soon page"). One screen: the Live Pin standing on the centre
// spot of a pitch (the halfway line and the centre circle, in the quiet line tone), one headline, one line, a phone
// waitlist, the stores marked as coming, and a quiet link to the website. The brand reveal plays once: the pin fades
// up, the centre circle draws round it, then the dot lights (ed. 2, p 59). Reduced motion: all of it at once, still.
import { PinMark } from "@arena/brand";
import { en } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import { Waitlist } from "./Waitlist";
import c from "./coming-soon.module.css";

const t = en.comingSoon;

export function ComingSoon() {
  return (
    <main className={c.page}>
      <div className={c.column}>
        <div className={c.mark}>
          <svg className={c.circle} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <circle cx="100" cy="100" r="99.5" pathLength={1} />
          </svg>
          <PinMark size={72} className={c.pin} title={en.brand.name} />
        </div>

        <div className={cx(c.intro, c.rise)} style={{ "--n": 0 } as never}>
          <h1 className={c.headline}>{t.headline}</h1>
          <p className={c.line}>{t.line}</p>
        </div>

        <div className={cx(c.form, c.rise)} style={{ "--n": 1 } as never}>
          <Waitlist />
        </div>

        <div className={cx(c.foot, c.rise)} style={{ "--n": 2 } as never}>
          <p className={c.stores}>
            <span className="t-label">{t.stores}</span>
            <span className={cx("t-caption", c.soon)}>
              <Icon name="clock" size={16} />
              {t.soon}
            </span>
          </p>
          <a className={c.website} href="/website/">
            {t.website}
            <Icon name="chevron" size={16} />
          </a>
        </div>
      </div>
    </main>
  );
}
