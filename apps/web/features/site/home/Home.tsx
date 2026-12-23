// The website's home, /website/, rebuilt on sherbet's landing page (owner, 23 Dec 2026, 09:30: "clone this for the
// landing page: https://sherbet.framer.website"), with okayish's numbers and wheel (09:33) and the step cards (09:27).
// Section by section (docs/website/direction.md §20): the pinned hero (the headline of words and status pills in the
// Players hero's type, the phone climbing in; owner, 10:37 to 10:42), the booking rules in numbers, the four steps as
// cards, the wheel, the bento, the stacked cards, the three money cards, the questions and the finale with the moving
// row of dark tiles. Every display headline carries the hero's grammar: one or two marks set among its words, each
// meaning something for its section (owner, 11:19). Every section has its six parts, each from a named reference. Brand rules win over the
// references: dark, Sora, Signal only on the main button and the live dot, no gradient, glow, blur or scrim, words
// never on a photo, photos upright, the pin never turned.
import { en, site, type PlacedMark } from "@arena/copy";
import { km, naira } from "@arena/format";
import { ARENAS, TOURNAMENTS, priceBreakdown, refundPreview } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { Faq } from "../Faq";
import { LiveScreen } from "../LiveScreen";
import { Frame, LabelRoll, Magnetic, Marquee, Ripple } from "../motion";
import { Bento } from "./Bento";
import { Bracket } from "./Bracket";
import { HeroStage } from "./HeroStage";
import { Mark } from "./Mark";
import { PlanCard } from "./Plans";
import { Rolling } from "./Rolling";
import { ScreenRise } from "./ScreenRise";
import { Stack, type StackItem } from "./Stack";
import { Stats } from "./Stats";
import { StepCards } from "./StepCards";
import { shot } from "./shots";
import { tie } from "./tie";
import { SportTile, TICKER } from "./Tile";
import { Wheel } from "./Wheel";
import { Words, type WordMark } from "./Words";
import h from "./home.module.css";

const H = site.home;

const STEP_SCREENS = ["find", "book", "play", "share"] as const;

// The money cards use the prototype's own rules (packages/mocks): a ₦12,500 slot, and that booking cancelled 6 hours
// before under the Moderate policy.
const price = priceBreakdown(1250000, { online: true });
const refund = refundPreview({ totalKobo: price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "player" });

// The figures in the headlines' marks, read from the same prototype data (site.ts, marks): every naira back when the
// arena cancels that slot, the nearest arena to the demo player, and the open tournament with the fewest places left.
const arenaCancels = refundPreview({ totalKobo: price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "owner" });
const nearest = Math.min(...ARENAS.map((a) => a.distanceKm ?? Infinity));
const fewestLeft = Math.min(...TOURNAMENTS.filter((t) => t.status === "open" || t.status === "few").map((t) => t.teamsTotal - t.teamsTaken));

/** A headline's marks (site.ts), drawn with the hero's one mark component; `{n}` takes the section's figure. */
function marksOf(list: readonly PlacedMark[] | undefined, n = ""): WordMark[] {
  return (list ?? []).flatMap((m) => (m.look === "switch" ? [] : [{ after: m.after, node: <Mark mark={m} label={"label" in m ? m.label.replace("{n}", n) : undefined} /> }]));
}

/** The home's short answers: the players' and owners' own, picked by question (the rest live in the help centre). */
const PICKED = [
  "Do I need an account to look around?", "How do I pay?", "What if the arena cancels?", "What if I can't make it?",
  "Does ARENA review my arena first?", "I have three pitches. What do I do?",
];
const ANSWERS = [...(site.players.questions.cards ?? []), ...(site.owners.questions.cards ?? [])];
const QUESTIONS = PICKED.map((q) => ANSWERS.find((c) => c.title === q)).filter((c): c is { title: string; line: string } => !!c).map((c) => ({ q: tie(c.title), a: tie(c.line) }));

export function Home() {
  const { hero, stats, how, orbit, live, sports, players, owners, tournaments, money, questions, cta } = H;
  const [getApp, seeHow] = hero.buttons ?? [];
  const P = site.players;
  const inviteFigure = /₦[\d,]+/.exec(P.invite.line)?.[0] ?? "";
  const stack: StackItem[] = [
    {
      id: "players", headline: players.headline, marks: marksOf(players.marks, Number.isFinite(nearest) ? km(nearest) : ""), line: players.line, button: players.buttons?.[0], tone: "raised",
      visual: <Frame shape="arch" tile="hoop-night" alt="" sizes="(min-width: 64rem) 400px, 84vw" ratio="4 / 5" position="50% 40%" className={h.stackArch} />,
    },
    {
      id: "owners", headline: owners.headline, marks: marksOf(owners.marks), line: owners.line, button: owners.buttons?.[0], tone: "night",
      visual: (
        <ScreenRise className={h.ownerShot}>
          <LiveScreen {...shot("owner", owners.screens[0]?.shows ?? "")} desktop sizes="(min-width: 80rem) 640px, 84vw" className={h.ownerScreen} />
        </ScreenRise>
      ),
    },
    {
      id: "tournaments", headline: tournaments.headline, marks: marksOf(tournaments.marks, String(fewestLeft)), line: tournaments.line, button: tournaments.buttons?.[0], tone: "raised",
      visual: <Bracket className={h.stackBracket} />,
    },
  ];

  return (
    <div className={h.home}>
      {/* ── Hero: the headline of words and pills (the Players hero's type), the line, the one Signal button, the phone ── */}
      <HeroStage
        said={hero.headline}
        rows={hero.rows ?? []}
        note={hero.note}
        line={tie(hero.line)}
        screen={shot("find", hero.screens[0]?.shows ?? "")}
        actions={
          <>
            {getApp && (
              <Magnetic>
                <Ripple>
                  <a className={h.go} href={getApp.to} data-main-cta=""><LabelRoll>{getApp.label}</LabelRoll></a>
                </Ripple>
              </Magnetic>
            )}
            {seeHow && (
              <a className={h.textLink} href={seeHow.to}>
                <LabelRoll>{seeHow.label}</LabelRoll>
                <Icon name="down" size={16} className={h.textLinkIcon} />
              </a>
            )}
          </>
        }
      />

      {/* ── The booking rules in numbers: okayish's number cards, in sherbet's proof row ── */}
      <Stats headline={stats.headline} marks={marksOf(stats.marks, naira(arenaCancels.youGetBack.amount))} line={stats.line} cards={stats.cards ?? []} />

      {/* ── From phone to pitch: sherbet's phones, each step a card ── */}
      <section id="how" className={h.how} aria-labelledby="how-title">
        <div className={h.wrap}>
          <div className={h.centreHead}>
            <Words id="how-title" text={how.headline} marks={marksOf(how.marks)} className={h.h2} />
            <p className={h.lede}>{tie(how.line)}</p>
          </div>
          <StepCards steps={how.cards ?? []} screens={STEP_SCREENS.map((n, i) => shot(n, how.screens[i]?.shows ?? ""))} />
        </div>
      </section>

      {/* ── The wheel: okayish's good bits turning round the phone ── */}
      <Wheel
        title={<Words id="orbit-title" text={orbit.headline} marks={marksOf(orbit.marks)} className={h.h2} />}
        line={orbit.line}
        cards={orbit.cards ?? []}
        screen={shot("play", orbit.screens[0]?.shows ?? "")}
      />

      {/* ── The bento: sherbet's features ── */}
      <Bento live={live} sports={sports} sportNames={sports.items ?? []} checkIn={P.checkIn} team={P.team} invite={P.invite} inviteFigure={inviteFigure} />

      {/* ── The stacked cards: sherbet's moments ── */}
      <Stack items={stack} />

      {/* ── See what you pay: sherbet's plans ── */}
      <section className={h.plans} aria-labelledby="money-title">
        <div className={h.wrap}>
          <div className={h.centreHead}>
            <Words id="money-title" text={money.headline} marks={marksOf(money.marks)} className={h.h2} />
            <p className={h.lede}>{tie(money.line)}</p>
          </div>
          <ul className={h.plansGrid}>
            {money.cards?.[0] && (
              <PlanCard icon="eye" title={money.cards[0].title} line={money.cards[0].line} figure={<Rolling value={naira(price.total.amount)} />} note={en.book.total}>
                <dl className={h.rows}>
                  <div><dt>{en.book.slot}</dt><dd>{naira(price.slot.amount)}</dd></div>
                  <div><dt>{en.book.serviceFee}</dt><dd>{naira(price.serviceFee.amount)}</dd></div>
                </dl>
              </PlanCard>
            )}
            {money.cards?.[1] && (
              <PlanCard icon="back" tone="night" title={money.cards[1].title} line={money.cards[1].line} figure={<Rolling value={naira(refund.youGetBack.amount)} />} note={en.cancelFlow.youGetBack}>
                <dl className={h.rows}>
                  <div><dt>{en.cancelFlow.youPaid}</dt><dd>{naira(price.total.amount)}</dd></div>
                </dl>
              </PlanCard>
            )}
            {money.cards?.[2] && (
              <PlanCard icon="card" tone="chalk" title={money.cards[2].title} line={money.cards[2].line} figure={<Rolling value={String((money.items ?? []).length)} />} note={money.note ?? ""}>
                <ul className={h.chips}>{(money.items ?? []).map((m) => <li key={m}>{m}</li>)}</ul>
              </PlanCard>
            )}
          </ul>
        </div>
      </section>

      {/* ── Good to know: sherbet's questions ── */}
      <section className={h.questions} aria-labelledby="questions-title">
        <div className={cx(h.wrap, h.questionsGrid)}>
          <div className={h.questionsHead}>
            <Words id="questions-title" text={questions.headline} marks={marksOf(questions.marks)} className={h.h2} />
            <p className={h.lede}>{tie(questions.line)}</p>
            {questions.buttons?.[0] && (
              <a className={h.pill} href={questions.buttons[0].to}>
                <LabelRoll>{questions.buttons[0].label}</LabelRoll>
                <Icon name="chevron" size={16} className={h.pillIcon} />
              </a>
            )}
          </div>
          <Faq items={QUESTIONS} look="cards" />
        </div>
      </section>

      {/* ── Be there when it's on: sherbet's closing row of tiles and its last call ── */}
      <section className={h.finale} aria-labelledby="cta-title">
        <Marquee label={sports.headline} pause={site.shell.pause} play={site.shell.play} className={h.ticker}>
          {TICKER.map((sport, i) => (
            <li key={i} className={h.tickerItem}>
              <SportTile sport={sport} className={h.tickerTile} />
              <span className="sr-only">{(sports.items ?? [])[i % 8]}</span>
            </li>
          ))}
        </Marquee>
        <div className={cx(h.wrap, h.finaleBody)}>
          <Words id="cta-title" text={cta.headline} marks={marksOf(cta.marks)} className={h.finaleTitle} />
          <p className={h.lede}>{tie(cta.line)}</p>
          <div className={h.finaleRow}>
            {cta.buttons?.[0] && (
              <Magnetic>
                <Ripple>
                  <a className={h.go} href={cta.buttons[0].to} data-main-cta=""><LabelRoll>{cta.buttons[0].label}</LabelRoll></a>
                </Ripple>
              </Magnetic>
            )}
            <a className={cx(h.pill, h.finaleTry)} href={site.tryIt.to} target="_blank" rel="noopener">
              <LabelRoll>{site.tryIt.label}</LabelRoll>
              <Icon name="open" size={16} className={h.pillIcon} />
              <span className="sr-only">({site.tryIt.newTab})</span>
            </a>
          </div>
          <p className={h.note}>{cta.note}</p>
        </div>
      </section>
    </div>
  );
}
