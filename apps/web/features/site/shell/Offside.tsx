// The 404 (content.md "That page is offside"): the headline, one line, home (the page's main button) and the help
// centre. Beside it, the offside line draws down the pitch and the Live Pin stands just past it.
import { site } from "@arena/copy";
import { PinMark } from "@arena/brand";
import { Icon } from "@arena/ui-web";
import { LabelRoll, Magnetic, TextReveal } from "../motion";
import o from "./offside.module.css";

export function Offside() {
  const nf = site.notFound;
  const [home, help] = nf.buttons;
  return (
    <section className={o.page} aria-labelledby="offside-title">
      <div className={o.inner}>
        <div className={o.copy}>
          <TextReveal as="h1" id="offside-title" lines={["That page ", "is offside"]} className={o.h1} />
          <p className={o.line}>{nf.line}</p>
          <div className={o.actions}>
            {home && (
              <Magnetic>
                <a href={home.to} className={o.go} data-main-cta=""><LabelRoll>{home.label}</LabelRoll></a>
              </Magnetic>
            )}
            {help && (
              <a href={help.to} className={o.link}>
                <LabelRoll>{help.label}</LabelRoll>
                <Icon name="chevron" size={16} className={o.linkIcon} />
              </a>
            )}
          </div>
        </div>
        <div className={o.pitch} aria-hidden="true">
          <span className={o.offsideLine} />
          <span className={o.pin}><PinMark size={96} /></span>
        </div>
      </div>
    </section>
  );
}
