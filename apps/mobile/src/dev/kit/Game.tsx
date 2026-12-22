// Progress for players (owner, 22 Dec 2026, 13:58: "Add intresting Gamification to the general users interface,
// badges, accolades, payer score (like snap score) etc"): the score chip and level bar, the week's rings and the streak,
// medals in every tier and state, the medal drawings, badge cells, accolade rows, the month's challenge, Home's nudge,
// the player card and the unlock moment. Studio tooling: spec labels are spec words; the parts speak the product's copy.
import { useState } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { ACCOLADE_ART, NEW_PLAYER_PROGRESS, PLAYER_PROGRESS, levelFor } from "@arena/mocks";
import { AccoladeRow, BadgeCell, Button, ChallengeCard, GAME_GLYPHS, GameGlyph, LevelBar, MEDAL_CELL, Medal, MedalPanel, MedalStack, NudgeCard, PlayerCard, RING_TONES, RingKey, Rings, Rows, ScoreChip, StreakDots, T, UnlockMoment, c, photoUri, radius, space, stack, type MedalTier } from "@arena/ui-native";
import { MenuScoreLine, TrophyShelf, WeekCard } from "@/features/game/parts";
import { ScoreSheet } from "@/features/game/sheets";
import { levelWords, pts } from "@/features/game/data";
import { medalArt, monthArt } from "@/features/game/medal-art";
import { Section, Spec } from "./parts";

const P = en.progress;
const TIERS: MedalTier[] = ["night", "chalk", "signal"];
const W = P.week;

function ring(games: number, hours: number, friends: number) {
  return [
    { key: "games", value: games, goal: 2, color: RING_TONES.games },
    { key: "hours", value: hours, goal: 3, color: RING_TONES.hours },
    { key: "friends", value: friends, goal: 1, color: RING_TONES.friends },
  ];
}

export function GameKit() {
  const [unlock, setUnlock] = useState(false);
  const [score, setScore] = useState(false);
  const lv = levelWords(PLAYER_PROGRESS.score);
  const card = PLAYER_PROGRESS.card;
  return (
    <Section title="Progress" note="Score · level · rings · medals · card · unlock">
      <Spec label="Score chip · opens how points work · the Menu's line">
        <ScoreChip value={pts(PLAYER_PROGRESS.score)} onPress={() => setScore(true)} label={P.score.a11y(pts(PLAYER_PROGRESS.score), lv.level)} />
        <MenuScoreLine progress={PLAYER_PROGRESS} />
      </Spec>
      <Spec label="Level bar · level 1, level 10 just in, nearly level 11">
        {[0, PLAYER_PROGRESS.score, 5900].map((s) => {
          const l = levelWords(s);
          return <LevelBar key={s} level={l.name} tier={l.tierName} toNext={l.toNextLine} progress={l.progress} label={l.a11y} />;
        })}
        <T v="caption" tone="tertiary">{`Levels start at 60 × (level − 1)² points · tiers at 5, 10, 20 and 30 · level 20 is ${pts(levelFor(21660).from)}`}</T>
      </Spec>
      <Spec label="This week · rings, their counts, the streak">
        <WeekCard progress={PLAYER_PROGRESS} />
        <WeekCard progress={NEW_PLAYER_PROGRESS} />
      </Spec>
      <Spec label="Rings · start of the week · halfway · all closed" wrap>
        {[ring(0, 0, 0), ring(1, 2, 1), ring(2, 3, 1)].map((r, i) => <Rings key={i} rings={r} size={88} stroke={9} label="Rings" />)}
      </Spec>
      <Spec label="Ring key · open and closed">
        <RingKey color={RING_TONES.games} name={W.rings.games} value={W.of(1, 2)} closedLabel={W.closed} />
        <RingKey color={RING_TONES.friends} name={W.rings.friends} value={W.of(1, 1)} closed closedLabel={W.closed} />
      </Spec>
      <Spec label="Streak · eight weeks · broken · none" wrap>
        <StreakDots weeks={[true, true, true, true, true, true, true, true]} label={P.streak.a11y(8)} />
        <StreakDots weeks={[true, true, false, true, true, true, false, true]} label={P.streak.a11y(1)} />
        <StreakDots weeks={Array.from({ length: 8 }, () => false)} label={P.streak.a11y(0)} />
      </Spec>
      <Spec label="Drawn fallback · Night · Chalk · Signal · never gold (the 3D renders replace these)" wrap>
        {TIERS.map((t) => <Medal key={t} tier={t} art={{ glyph: "pitch" }} />)}
      </Spec>
      <Spec label="Locked · no progress · a third · nearly · numbers" wrap>
        <Medal tier="night" art={{ glyph: "whistle" }} earned={false} />
        <Medal tier="night" art={{ glyph: "invite" }} earned={false} progress={1 / 3} />
        <Medal tier="chalk" art={{ text: "25" }} earned={false} progress={23 / 25} />
        <Medal tier="signal" art={{ text: "100" }} earned={false} progress={0.23} />
      </Spec>
      <Spec label="New, drawn fallback · the Signal dot on the rim (a render takes no dot; its cell says New)" wrap>
        <Medal tier="night" art={{ glyph: "courts" }} fresh />
        <Medal tier="chalk" art={{ text: "10" }} fresh />
      </Spec>
      <Spec label="Sizes · 44 · 56 · 88 · 136" wrap>
        {[44, 56, 88, 136].map((s) => <Medal key={s} tier="night" art={{ glyph: "floodlights" }} size={s} />)}
      </Spec>
      <Spec label="Medal drawings · the icon rules · an optical stroke">
        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: space[6] }}>
          {GAME_GLYPHS.map((g) => (
            <View key={g} style={{ width: "25%", alignItems: "center", gap: space[2] }}>
              <GameGlyph name={g} size={32} />
              <T v="caption" tone="secondary">{g}</T>
            </View>
          ))}
        </View>
      </Spec>
      <Spec label="Medal panel · three across, as Apple's awards · earned (name only) · new (a dot and New under the name) · locked says how far">
        <MedalPanel>
          <BadgeCell style={MEDAL_CELL} name={P.badges.on_time.name} label="" medal={<Medal tier="night" art={{ glyph: "clock" }} image={medalArt("on_time", true, "cell")} ground={c.surface.base} />} />
          <BadgeCell style={MEDAL_CELL} name={P.badges.three_sports.name} meta={P.cabinet.fresh} fresh label="" medal={<Medal tier="night" art={{ glyph: "courts" }} image={medalArt("three_sports", true, "cell")} fresh ground={c.surface.base} />} />
          <BadgeCell style={MEDAL_CELL} name={P.badges.games_25.name} meta={P.cabinet.of(23, 25)} locked label="" medal={<Medal tier="chalk" art={{ text: "25" }} image={medalArt("games_25", false, "cell")} earned={false} progress={23 / 25} ground={c.surface.base} />} />
        </MedalPanel>
        <T v="caption" tone="tertiary">The rendered 3D awards come from features/game/medal-art; until a badge has one, its drawing shows.</T>
      </Spec>
      <Spec label="Profile's trophy shelf · the three latest, See all">
        <TrophyShelf progress={PLAYER_PROGRESS} />
      </Spec>
      <Spec label="Accolades · an honours list with counts">
        <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}>
          <Rows inset={space[5] + 44 + space[4]}>
            <AccoladeRow name={P.accolades.mvp.name} line="Ikeja Winter League" count={1} none={P.cabinet.noneYet} label="" medal={<Medal tier="signal" art={{ glyph: ACCOLADE_ART.mvp }} image={medalArt("mvp", true, "stack")} size={44} ground={c.surface.base} />} />
            <AccoladeRow name={P.accolades.champions.name} count={0} none={P.cabinet.noneYet} label="" medal={<Medal tier="signal" art={{ glyph: ACCOLADE_ART.champions }} image={medalArt("champions", false, "stack")} earned={false} size={44} ground={c.surface.base} />} />
          </Rows>
        </View>
      </Spec>
      <Spec label="The month's challenge · in progress · done">
        <ChallengeCard month="DEC" image={monthArt("2026-12", false)} title={P.cabinet.challenge("December")} goal={P.cabinet.challengeGoal(8)} count={P.cabinet.of(4, 8)} left={P.cabinet.daysLeft(9)} progress={0.5} label="" />
        <ChallengeCard month="NOV" image={monthArt("2026-11", true)} title={P.cabinet.challenge("November")} goal={P.cabinet.challengeGoal(6)} count={P.cabinet.of(6, 6)} left={P.cabinet.challengeDone} progress={1} done label="" />
      </Spec>
      <Spec label="Home's one nudge · the next badge">
        <NudgeCard medal={<Medal tier="chalk" art={{ text: "25" }} image={medalArt("games_25", false, "stack")} earned={false} progress={23 / 25} size={56} ground={c.surface.base} />}
          title={P.nudge.next(P.badges.games_25.left(2))} line={P.nudge.line(P.badges.games_25.name, 23, 25)} label="" onPress={() => {}} />
      </Spec>
      <Spec label="Medal stack · 48 · renders tuck in by 30%, past their clear space">
        <MedalStack ground={c.surface.canvas} medals={[
          { key: "a", tier: "night", art: { glyph: "courts" }, image: medalArt("first_game", true, "stack") },
          { key: "b", tier: "chalk", art: { glyph: "podium" }, image: medalArt("five_arenas", true, "stack") },
          { key: "c", tier: "night", art: { glyph: "bracket" }, image: medalArt("team_player", true, "stack") },
        ]} />
      </Spec>
      <Spec label="Player card · on Night · the rating is the last 90 days">
        <PlayerCard name="Tobi Adeyemi" rating={String(card.rating)} sportIcon="pitch" sportLabel={en.sport[card.sport]} photo={photoUri("/tiles/avatar.jpg")}
          tierLine={P.card.tierLine(lv.level, lv.tierName)} label=""
          stats={[
            { value: String(card.games), label: P.card.stats.games }, { value: String(card.arenas), label: P.card.stats.arenas },
            { value: String(card.hours), label: P.card.stats.hours }, { value: String(card.goals), label: P.card.stats.goals },
            { value: P.card.pct(card.onTimePct), label: P.card.stats.onTime }, { value: String(card.assists), label: P.card.stats.assists },
          ]} />
      </Spec>
      <Spec label="Unlock · court lines draw on, the award turns in once (rotateY, 400 ms), then the words · reduce motion: one fade">
        <Button variant="secondary" size="m" full={false} onPress={() => setUnlock(true)}>Play the unlock</Button>
      </Spec>
      <View style={{ gap: stack.item }} />
      <UnlockMoment open={unlock} onClose={() => setUnlock(false)} tier="night" art={{ glyph: "courts" }} image={medalArt("three_sports", true, "hero")} kicker={P.unlock.kicker} title={P.badges.three_sports.name}
        points={P.unlock.points("100")} shareLabel={P.unlock.share} doneLabel={P.unlock.done} onShare={() => setUnlock(false)} label={P.unlock.a11y(P.badges.three_sports.name, "100")} />
      <ScoreSheet open={score} onClose={() => setScore(false)} progress={PLAYER_PROGRESS} />
    </Section>
  );
}
