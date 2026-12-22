// Share cards (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to anywhere else,
// whatever is sent should show in the way its been designed (ie the card visuals, etc)"). One poster family in the brand's
// grammar: the lockup top left, the thing itself in the middle (the app's own component: the arena card, the ticket, the
// tournament card, the bracket, the medal, the player card, the post), the headline in display capitals, one line in
// Stone, and the footer tile. Two sizes, drawn on a half-size canvas with the tokens as they are and captured at 2×:
// the link preview (600 × 315 → 1200 × 630) and the story (540 × 960 → 1080 × 1920). Black ground; Signal is only
// ever the dot. Every status a symbol and a word. Nothing private: no booking code, no payment, no phone number.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, View, type ImageSourcePropType, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import type { ShareCardData as Card, ShareItem, ShareSize } from "@arena/api";
import { Logo, PinMark, svgA11y } from "@arena/brand/native";
import { en } from "@arena/copy";
import { clockRange, day, naira } from "@arena/format";
import { font } from "@arena/tokens";
import { c, radius, space, stack } from "./theme";
import { Divider, Icon, Row, T } from "./primitives";
import { CourtLines, StatusBadge } from "./feedback";
import { Avatar } from "./controls";
import { ArenaCard, photoUri } from "./arena";
import { MatchdayTicket } from "./booking";
import { FeedPost, FormDots, StandingsTable, TournamentCard } from "./community";
import { BracketTree } from "./bracket";
import { Medal, type MedalArtProp } from "./game";

/** The canvas each size is drawn on; the images are these at 2× (SHARE_SIZES in @arena/api). */
export const SHARE_CANVAS = { og: { width: 600, height: 315 }, story: { width: 540, height: 960 } } as const;
/** The width the app's own components are drawn at (a phone's content width), before they are fitted to the card. */
const PHONE = 342;

type Art = (badge: string) => ImageSourcePropType | undefined;
let medalArt: Art | undefined;
/** The app hands over its rendered award art (features/game/medal-art.ts); the drawn medal stands in until it has one. */
export function setShareMedalArt(fn: Art) { medalArt = fn; }

type PlayerArt = (p: { card: Extract<Card, { kind: "player" }>; width: number }) => ReactNode;
let playerArt: PlayerArt | undefined;
/** The app hands over its player card (PlayerCardFront in playercard.tsx, built from the player's own numbers); with none, the ARENA stage stands in. */
export function setSharePlayerCard(fn: PlayerArt) { playerArt = fn; }

/**
 * One share card. `scale` draws it smaller or larger in place (the sheet's preview, the kit); the build captures it at 1
 * on a 2× screen. `onReady` fires once the thing in the middle has been measured and fitted. `label` is what a screen
 * reader hears (default: the card's alt).
 */
export function ShareCard({ item, size, scale = 1, onReady, label = item.alt }: { item: ShareItem; size: ShareSize; scale?: number; onReady?: () => void; label?: string }) {
  const { width, height } = SHARE_CANVAS[size];
  const poster = size === "story" ? <Story item={item} onReady={onReady} /> : <Landscape item={item} onReady={onReady} />;
  return (
    <View role="img" aria-label={label} accessible={Platform.OS !== "web"} accessibilityLabel={label}
      style={{ width: width * scale, height: height * scale, overflow: "hidden", borderRadius: scale < 1 ? radius.md : 0 }}>
      <View aria-hidden importantForAccessibility="no-hide-descendants"
        style={{ position: "absolute", width, height, left: (width * scale - width) / 2, top: (height * scale - height) / 2, transform: [{ scale }] }}>
        {poster}
      </View>
    </View>
  );
}

const groundOf = (item: ShareItem) => (item.ground === "night" ? c.surface.panel : c.surface.canvas);
const words = (s: string) => s.trim().split(/\s+/);
const NB = "\u00A0";
/** Keeps "7 pm", "22 Dec", "Tue 22" and a closing number ("LEKKI PHASE 1") on one line, so no line ends on half of one. */
const nb = (s: string) =>
  s
    .replace(/(\d) (am|pm)\b/gi, `$1${NB}$2`)
    .replace(/(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/gi, `$1${NB}$2`)
    .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d)/gi, `$1${NB}$2`)
    .replace(/ (\d{1,2})$/, `${NB}$1`);

function useBox() {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
  };
  return { box, onLayout };
}

/** The story, 540 × 960: lockup and status on top, the thing in the middle, the headline and line, then the footer. */
function Story({ item, onReady }: { item: ShareItem; onReady?: () => void }) {
  const ground = groundOf(item);
  const { box, onLayout } = useBox();
  return (
    <View style={{ width: SHARE_CANVAS.story.width, height: SHARE_CANVAS.story.height, backgroundColor: ground, paddingHorizontal: space[12], paddingTop: space[10], paddingBottom: space[10] }}>
      <Row style={{ justifyContent: "space-between", gap: space[4] }}>
        <Logo size={32} />
        {item.pill && <StatusBadge status={item.pill.status} size="full" tone="inverse" pulse={false}>{item.pill.label}</StatusBadge>}
      </Row>
      <View onLayout={onLayout} style={{ flex: 1, marginVertical: space[8], alignItems: "center", justifyContent: "center" }}>
        {box && <Hero item={item} size="story" box={box} ground={ground} max={1.3} onReady={onReady} />}
      </View>
      <View style={{ gap: stack.item }}>
        <T v="displayXL">{nb(item.headline)}</T>
        {/* The kind's own card says what the footer says: once is enough. */}
        {item.line !== en.brand.footer && <T v="body" tone="secondary" numberOfLines={3}>{nb(item.line)}</T>}
      </View>
      <Footer ground={ground} />
    </View>
  );
}

/** The link preview, 600 × 315: the words on the left, the thing on the right. */
function Landscape({ item, onReady }: { item: ShareItem; onReady?: () => void }) {
  const ground = groundOf(item);
  const { box, onLayout } = useBox();
  // The line takes the lines the headline leaves (measured, not guessed): three under a short headline, one under a long one.
  const [room, setRoom] = useState(0);
  const [head, setHead] = useState(0);
  const lines = room && head ? Math.max(0, Math.min(3, Math.floor((room - head - space[3]) / font.scale.body.line))) : 2;
  return (
    <View style={{ width: SHARE_CANVAS.og.width, height: SHARE_CANVAS.og.height, backgroundColor: ground, flexDirection: "row", padding: space[8], gap: space[8] }}>
      <View style={{ flex: 1 }}>
        <Logo size={24} style={{ alignSelf: "flex-start" }} />
        <View onLayout={(e) => setRoom(e.nativeEvent.layout.height)} style={{ flex: 1, marginTop: space[4], justifyContent: "flex-end", alignItems: "flex-start", gap: space[3] }}>
          <View onLayout={(e) => setHead(e.nativeEvent.layout.height)} style={{ gap: space[3], alignItems: "flex-start" }}>
            {item.pill && <StatusBadge status={item.pill.status} size="full" tone="inverse" pulse={false}>{item.pill.label}</StatusBadge>}
            <T v="displayL">{nb(item.headline)}</T>
          </View>
          {lines > 0 && <T v="body" tone="secondary" numberOfLines={lines}>{nb(item.line)}</T>}
        </View>
      </View>
      <View onLayout={onLayout} style={{ width: 216, alignItems: "center", justifyContent: "center" }}>
        {box && <Hero item={item} size="og" box={box} ground={ground} max={1} onReady={onReady} />}
      </View>
    </View>
  );
}

/** The brand's footer tile (posters, brand book p 44): the app icon on Night with a hairline, the name and the line. */
function Footer({ ground }: { ground: string }) {
  return (
    <Row style={{ gap: space[3], marginTop: space[8] }}>
      <View style={{ width: 44, height: 44, borderRadius: radius.sm, borderCurve: "continuous", backgroundColor: ground === c.surface.panel ? c.surface.canvas : c.surface.panel, borderWidth: 1, borderColor: c.line.chalk, alignItems: "center", justifyContent: "center" }}>
        <PinMark size={24} />
      </View>
      <View style={{ gap: space[0.5] }}>
        <T v="label">{en.brand.name}</T>
        <T v="caption" tone="secondary">{en.brand.footer}</T>
      </View>
    </Row>
  );
}

/**
 * The thing in the middle, drawn at its natural width and fitted to the box: never wider or taller than it has, and no
 * more than `max` times its size. Transform only, so the component lays out exactly as it does in the app.
 */
function Fit({ width = PHONE, box, max, onReady, children }: { width?: number; box: { w: number; h: number }; max: number; onReady?: () => void; children: ReactNode }) {
  const [h, setH] = useState(0);
  const told = useRef(false);
  const s = Math.min(max, box.w / width, h ? box.h / h : Infinity);
  useEffect(() => {
    if (h && !told.current) { told.current = true; onReady?.(); }
  }, [h, onReady]);
  return (
    <View style={{ width: width * s, height: h * s, opacity: h ? 1 : 0 }}>
      <View onLayout={(e) => setH(e.nativeEvent.layout.height)}
        style={{ position: "absolute", width, left: (width * s - width) / 2, top: (h * s - h) / 2, transform: [{ scale: s }] }}>
        {children}
      </View>
    </View>
  );
}

function Hero({ item, size, box, ground, max, onReady }: { item: ShareItem; size: ShareSize; box: { w: number; h: number }; ground: string; max: number; onReady?: () => void }) {
  const fit = (node: ReactNode, width?: number) => <Fit box={box} max={max} width={width} onReady={onReady}>{node}</Fit>;
  const card = item.card;
  // A bracket on a story is drawn at the story's width, so the names keep to one line; everything else at a phone's.
  const wide = size === "story" && card.kind === "results" && (card.format === "knockout" || !card.standings?.length) ? Math.round(box.w) : PHONE;
  switch (card.kind) {
    case "arena": return fit(<ArenaCard arena={card.arena} />);
    case "game": return fit(<MatchdayTicket booking={card.booking} state={card.booking.status === "live" ? "live" : "upcoming"} cut={ground} share />);
    case "team": return fit(<TeamCard card={card} />);
    // The preview is too short for the steps: the tournament card alone; the story has room for how to join.
    case "tournament": return size === "og" ? fit(<TourCard card={card} />) : fit(<TournamentInvite card={card} />);
    case "results": return fit(<Results card={card} width={wide} />, wide);
    case "award": return fit(<AwardStage card={card} ground={ground} />, 300);
    case "player": {
      // The app's own card (setSharePlayerCard); the ARENA stage when it has none.
      const art = playerArt?.({ card, width: PHONE });
      return art ? fit(<>{art}</>) : fit(<BrandStage />, 300);
    }
    case "payment": return fit(<PayCard card={card} cut={ground} />);
    case "invite": return fit(<InviteTicket card={card} cut={ground} />, INVITE_W);
    case "post": return fit(<FeedPost user={card.user} arena={card.arena} time={card.time} media={card.media} caption={card.caption} likes={card.likes} />);
    case "brand": return fit(<BrandStage />, 300);
  }
}

// ── The middles that aren't an app component as they stand ──────────────────────────────────────────────────────

/** A ticket's perforation: a dashed line with two notches cut to the ground. */
function Perforation({ cut, inset }: { cut: string; inset: number }) {
  return (
    <View aria-hidden style={{ marginHorizontal: -inset, height: 0, borderTopWidth: 1, borderStyle: "dashed", borderColor: c.line.strong }}>
      <View style={{ position: "absolute", left: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: cut }} />
      <View style={{ position: "absolute", right: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: cut }} />
    </View>
  );
}

const initials = (name: string) => words(name).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase();

/** A team: its crest (the initials on Night), name and size, the captain, then the record and form when it has one. */
function TeamCard({ card }: { card: Extract<Card, { kind: "team" }> }) {
  const k = en.share.team;
  return (
    <View style={{ padding: space[6], gap: stack.group, borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.base }}>
      <Row style={{ gap: space[4] }}>
        <View style={{ width: 64, height: 64, borderRadius: radius.md, borderCurve: "continuous", backgroundColor: c.surface.panel, alignItems: "center", justifyContent: "center" }}>
          <T v="displayM" tone="onPanel">{initials(card.name)}</T>
        </View>
        <View style={{ flex: 1, gap: stack.pair }}>
          <T v="titleL" numberOfLines={2}>{card.name}</T>
          <T v="body" tone="secondary">{card.area ? `${k.players(card.count)} · ${card.area}` : k.players(card.count)}</T>
        </View>
      </Row>
      <Divider />
      <Row style={{ gap: space[3] }}>
        <Avatar name={card.captain.name} src={card.captain.avatarUrl ? photoUri(card.captain.avatarUrl) : undefined} size={44} />
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="caption" tone="secondary">{k.captain}</T>
          <T v="bodyStrong">{card.captain.name}</T>
        </View>
      </Row>
      {card.record && (
        <View style={{ gap: space[3] }}>
          <T v="caption" tone="secondary">{card.record}</T>
          {card.form && <FormDots form={card.form} label={card.record} size={12} />}
        </View>
      )}
    </View>
  );
}

/** The tournament card, then how to join: three steps and, for one a player runs, its invite code. */
function TourCard({ card }: { card: Extract<Card, { kind: "tournament" }> }) {
  return (
    <TournamentCard name={card.name} sport={card.sport} dates={card.dates} fee={card.fee} taken={card.taken} total={card.total} status={card.status}
      photo={card.photo ? { uri: photoUri(card.photo.url), alt: card.photo.alt, thumbhash: card.photo.thumbhash } : undefined} />
  );
}

function TournamentInvite({ card }: { card: Extract<Card, { kind: "tournament" }> }) {
  const k = en.share.tournament;
  return (
    <View style={{ gap: stack.item }}>
      <TourCard card={card} />
      <View style={{ padding: space[5], gap: space[4], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.base }}>
        <T v="label" tone="secondary">{k.how}</T>
        {card.steps.map((s, i) => (
          <Row key={s} style={{ gap: space[3] }}>
            <View style={{ width: 28, height: 28, borderRadius: radius.pill, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
              <T v="label">{String(i + 1)}</T>
            </View>
            <T v="body" style={{ flex: 1 }}>{s}</T>
          </Row>
        ))}
        {card.code && (
          <Row style={{ justifyContent: "space-between", paddingTop: space[4], borderTopWidth: 1, borderTopColor: c.line.divider }}>
            <T v="caption" tone="secondary">{k.steps.code}</T>
            <T v="scoreM" style={{ letterSpacing: space[0.5] }}>{card.code.toUpperCase()}</T>
          </Row>
        )}
      </View>
    </View>
  );
}

/** A knockout's bracket fitted to the card, or a league's table (the top six) under its champions. */
function Results({ card, width }: { card: Extract<Card, { kind: "results" }>; width: number }) {
  const label = en.share.results.alt(card.name, card.stage ?? card.name);
  if (card.format === "knockout" || !card.standings?.length) return <BracketTree rounds={card.rounds} label={label} width={width} />;
  return (
    <View style={{ gap: stack.group }}>
      {card.champion && (
        <Row style={{ gap: space[4], padding: space[5], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.panel }}>
          <Icon name="tournaments" size={32} color={c.text.onPanel} />
          <View style={{ flex: 1, gap: space[0.5] }}>
            <T v="caption" tone="onPanelMuted">{en.tournaments.full.champions}</T>
            <T v="titleM" tone="onPanel" numberOfLines={1}>{card.champion}</T>
          </View>
        </Row>
      )}
      <StandingsTable rows={card.standings.slice(0, 6)} label={en.share.results.standings} />
    </View>
  );
}

/**
 * The award on its stage: the centre circle and halfway line round the medal. The medal is the one place the 3D award
 * art lands (features/game/medal-art.ts through setShareMedalArt); until then the drawn medal.
 */
function AwardStage({ card, ground }: { card: Extract<Card, { kind: "award" }>; ground: string }) {
  return (
    <View style={{ width: 300, alignItems: "center", gap: stack.group }}>
      <View style={{ width: 300, height: 300, alignItems: "center", justifyContent: "center" }}>
        <Svg width={300} height={300} viewBox="0 0 300 300" style={{ position: "absolute" }} {...svgA11y()}>
          <Circle cx={150} cy={150} r={148} stroke={c.line.strong} strokeOpacity={0.5} strokeWidth={1.5} fill="none" />
          <Line x1={0} y1={150} x2={300} y2={150} stroke={c.line.strong} strokeOpacity={0.5} strokeWidth={1.5} />
        </Svg>
        <ShareMedal card={card} size={208} ground={ground} />
      </View>
      <T v="body" tone="secondary" style={{ textAlign: "center" }}>{card.how}</T>
    </View>
  );
}

/** The medal on a shared award: the one swap point for the 3D award art. */
export function ShareMedal({ card, size, ground }: { card: Extract<Card, { kind: "award" }>; size: number; ground: string }) {
  return <Medal tier={card.tier} art={card.art as MedalArtProp} earned size={size} ground={ground} image={medalArt?.(card.badge)} label={card.name} />;
}

/** A payment link as a bill on Night: the arena, the amount in scoreboard numerals, when, and Paystack under the cut. */
function PayCard({ card, cut }: { card: Extract<Card, { kind: "payment" }>; cut: string }) {
  const k = en.share.payment;
  return (
    <View style={{ gap: stack.block, padding: space[6], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.panel, overflow: "hidden" }}>
      <View style={{ gap: stack.pair }}>
        <T v="titleM" tone="onPanel">{card.arena.name}</T>
        {card.arena.venueName && <T v="body" tone="onPanelMuted">{card.arena.venueName}</T>}
      </View>
      <View style={{ gap: space[1] }}>
        <T v="caption" tone="onPanelMuted">{k.amount}</T>
        <T v="scoreL" tone="onPanel">{naira(card.amount)}</T>
      </View>
      <View style={{ borderTopWidth: 1, borderTopColor: c.line.divider }}>
        {[[en.ticket.date, day(card.start)], [k.time, clockRange(card.start, card.end)]].map(([label, value]) => (
          <Row key={label} style={{ paddingVertical: space[3] }}>
            <T v="caption" tone="onPanelMuted" style={{ width: 96 }}>{label}</T>
            <T v="body" tone="onPanel" style={{ flex: 1 }}>{nb(value ?? "")}</T>
          </Row>
        ))}
      </View>
      <Perforation cut={cut} inset={space[6]} />
      <Row style={{ gap: space[2] }}>
        <Icon name="card" size={16} color={c.text.onPanelMuted} />
        <T v="caption" tone="onPanelMuted">{k.paystack}</T>
      </Row>
    </View>
  );
}

/** The referral invite as a ticket: whose invite, the code as the hero (display capitals, spaced), the reward under it. */
function InviteTicket({ card, cut }: { card: Extract<Card, { kind: "invite" }>; cut: string }) {
  const k = en.share.invite;
  return (
    <View style={{ alignItems: "center", gap: stack.group, paddingHorizontal: space[6], paddingTop: space[8], paddingBottom: space[6], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.panel, overflow: "hidden" }}>
      <T v="titleM" tone="onPanelMuted" style={{ textAlign: "center" }}>{k.from(card.name)}</T>
      <FitCode code={card.code} width={INVITE_W - space[6] * 2} />
      <T v="titleM" tone="onPanel" style={{ textAlign: "center" }}>{card.reward}</T>
      <View style={{ alignSelf: "stretch", marginTop: space[2] }}><Perforation cut={cut} inset={space[6]} /></View>
      <T v="caption" tone="onPanelMuted" style={{ textAlign: "center" }}>{k.use}</T>
    </View>
  );
}

const INVITE_W = 360;
const CODE = font.scale.displayXL.line;

/**
 * The code at display size, spaced, on one line however long it is: drawn at its natural width, measured, and scaled
 * down to the ticket when it is wider (LEGENDS284). Never cut, never wrapped.
 */
function FitCode({ code, width }: { code: string; width: number }) {
  const [w, setW] = useState(0);
  const s = w ? Math.min(1, width / w) : 1;
  return (
    <View style={{ width, height: CODE * s, opacity: w ? 1 : 0 }}>
      <View style={{ position: "absolute", width: 1000, height: CODE, left: (width - 1000) / 2, top: (CODE * s - CODE) / 2, alignItems: "center", transform: [{ scale: s }] }}>
        <T v="displayXL" tone="onPanel" numberOfLines={1} onLayout={(e) => setW(e.nativeEvent.layout.width)}
          style={{ letterSpacing: space[1], paddingLeft: space[1], flexShrink: 0 }}>{code}</T>
      </View>
    </View>
  );
}

/** The kind's own card, for a thing made after the build: the Live Pin, big, on the court's lines. */
function BrandStage() {
  return (
    <View style={{ width: 300, height: 300, alignItems: "center", justifyContent: "center" }}>
      <View style={{ position: "absolute" }}><CourtLines width={300} color={c.line.strong} /></View>
      <PinMark size={148} />
    </View>
  );
}
