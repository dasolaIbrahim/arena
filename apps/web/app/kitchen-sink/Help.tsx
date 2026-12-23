"use client";
// The website's help centre (owner, 23 Dec 2026, 00:45: "a help/guide page with guides categorized by user group"): the parts
// of /website/help/, the group lists, a guide, and the privacy and terms pages, from apps/web/features/website/. The kit
// shows them with the real copy and the real guides. Their motion (cards, rows, the lit step) runs here as it does there.
import { useState } from "react";
import { site } from "@arena/copy";
import { Icon } from "@arena/ui-web";
import { Breadcrumb } from "../../features/website/help/Breadcrumb";
import { CourtDrawing } from "../../features/website/help/CourtLines";
import { GroupCards, GuideCard, GuideCards, PagerCard } from "../../features/website/help/GuideCard";
import { GuideRow, GuideRows } from "../../features/website/help/GuideRow";
import { GuideSteps } from "../../features/website/help/GuideSteps";
import { SearchField } from "../../features/website/help/SearchField";
import { StuckBand } from "../../features/website/help/StuckBand";
import { findGuide, groupGuides, neighbours } from "../../features/website/help/data";
import { searchGuides } from "../../features/website/help/search";
import { SectionIndex } from "../../features/website/legal/SectionIndex";
import h from "../../features/website/help/help.module.css";
import l from "../../features/website/legal/legal.module.css";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const GUIDE = findGuide("players", "book-a-slot");
const ALL = [...groupGuides("players"), ...groupGuides("owners")];
const GUIDE_META = ALL.find((g) => g.group === "players" && g.slug === "book-a-slot");

/** The search field with its count line, live in the kit. */
function Search({ start }: { start: string }) {
  const [q, setQ] = useState(start);
  const t = site.help.search;
  const found = searchGuides(ALL, q.trim());
  const status = !q.trim() ? "" : found.length ? t.results(found.length) : t.empty(q.trim());
  return (
    <div className={h.search}>
      <SearchField value={q} onChange={setQ} />
      <p className={h.status} role="status" aria-live="polite">{status}</p>
    </div>
  );
}

export function HelpKit() {
  const { previous, next } = neighbours("players", "book-a-slot");
  const draft = site.legal.draft;
  return (
    <Section
      id="help"
      title="Help centre"
      note="The website's help pages, from the website copy: a search over the guides, picture cards for the groups and the guides, compact rows for results, numbered steps and a band. The pictures are captures of our own prototype (scripts/capture-help-cards.mjs). Hover and focus a card, a row or a step link; the lit step number follows the page's scroll there, and is held on step 2 here"
    >
      <div className={s.specs}>
        <Spec label="Search · empty · placeholder, then a 56 px pill" wide>
          <div className={h.search} style={{ width: "100%" }}><Search start="" /></div>
        </Spec>
        <Spec label="Search · typed · the count, results rise 30 ms apart · Escape clears">
          <Search start="pay" />
        </Spec>
        <Spec label="Search · no match · says so and keeps the page below it">
          <Search start="zzzqx" />
        </Spec>

        <Spec label="Group cards · the player app and the owner dashboard · picture, label with its icon, title, line, exact count · two across at any width from 760" wide>
          <div style={{ width: "100%" }}><GroupCards groups={["players", "owners"]} /></div>
        </Spec>
        <Spec label="Guide card · default · picture, label with its icon, title, one line, step count · 1 across on a phone, 2 from 640, 3 from 1024" wide>
          <div style={{ width: "100%", maxWidth: 400 }}>{GUIDE_META && <GuideCard guide={GUIDE_META} />}</div>
        </Spec>
        <Spec label="Guide card · hover · the picture grows to 1.05 inside its frame over 400 ms, the label rolls, the arrow slides 4 px">
          <div style={{ width: "100%", maxWidth: 400 }}>{ALL[1] && <GuideCard guide={ALL[1]} state="hover" />}</div>
        </Spec>
        <Spec label="Guide card · focus · the same, with the 2 px focus ring">
          <div style={{ width: "100%", maxWidth: 400 }}>{ALL[3] && <GuideCard guide={ALL[3]} state="focus" />}</div>
        </Spec>
        <Spec label="Guide cards · a row of three, rising in 75 ms apart · owner guides show the web dashboard in a window" wide>
          <div style={{ width: "100%" }}><GuideCards guides={groupGuides("owners").slice(2, 5)} /></div>
        </Spec>

        <Spec label="Guide rows · compact, for search results · the topic's icon, the hairline fills, the words shift 12 px, the arrow comes in">
          <GuideRows>
            {ALL.slice(2, 5).map((g) => <GuideRow key={g.href} href={g.href} title={g.title} summary={g.summary} meta={g.groupTitle} icon={g.icon} />)}
          </GuideRows>
        </Spec>

        {GUIDE && (
          <Spec label="Guide steps · numbered, the one being read lit · each links to its screen in a new tab · a step with no real screen has no link" wide>
            <div style={{ width: "100%", maxWidth: 588 }}>
              <GuideSteps
                idPrefix="kit-step"
                lit={2}
                steps={[
                  ...GUIDE.steps.slice(0, 3),
                  { text: "A step whose screen is only a name in the copy", route: "/phone/tournaments/<placeholder>", shows: "No link is drawn" },
                ]}
              />
            </div>
          </Spec>
        )}

        <Spec label="Breadcrumb · the last item is where you are">
          <Breadcrumb trail={[{ label: site.help.breadcrumb.root, href: site.links.help }, { label: "Players", href: site.links.helpPlayers }, { label: GUIDE?.title ?? "" }]} />
        </Spec>
        <Spec label="Tips · a step up in tone">
          <ul role="list" className={h.tips} style={{ width: "100%" }}>
            {(GUIDE?.tips ?? []).map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </Spec>

        <Spec label="Previous and next · a small card, the picture beside its words · the arrow slides 4 px the way it points" wide>
          <div className={h.pager} style={{ width: "100%" }}>
            {previous && <PagerCard guide={previous} direction="previous" />}
            {next && <PagerCard guide={next} direction="next" />}
          </div>
        </Spec>

        <Spec label="Band · Night, on a guide" wide>
          <div style={{ width: "100%" }}>
            <StuckBand headline={site.help.guide.stillStuck.headline} line={site.help.guide.stillStuck.line} actions={[{ label: site.help.guide.stillStuck.button, href: `${site.links.help}#talk` }]} />
          </div>
        </Spec>
        <Spec label="Band · a step up in tone, on the index · one Chalk pill, never Signal" wide>
          <div style={{ width: "100%" }}>
            <StuckBand tone="raised" headline={site.help.talk.headline} line={site.contact.email} actions={[{ label: site.contact.emailLabel, href: `mailto:${site.contact.email}` }]} />
          </div>
        </Spec>

        <Spec label="Court lines · the index's one drawing · it draws on once, then rests" wide>
          <div style={{ width: 400, maxWidth: "100%" }}><CourtDrawing /></div>
        </Spec>

        <Spec label="Privacy and terms · a quiet draft line, the facts as hairline rows, an index when there are four sections or more" wide>
          <div style={{ width: "100%", maxWidth: 588, display: "grid", gap: 24 }}>
            <p className={l.draft}><Icon name="info" size={16} />{draft}</p>
            <ul role="list" className={l.facts}>
              {site.privacy.collect.cards.slice(0, 3).map((card) => (
                <li key={card.title} className={l.fact}>
                  <p className={l.factTitle}>{card.title}</p>
                  <p className={l.factLine}>{card.line}</p>
                </li>
              ))}
            </ul>
            <SectionIndex current="legal-use" items={[{ id: "legal-collect", label: site.privacy.collect.headline }, { id: "legal-use", label: site.privacy.use.headline }, { id: "legal-see", label: site.privacy.see.headline }]} />
          </div>
        </Spec>
      </div>
    </Section>
  );
}
