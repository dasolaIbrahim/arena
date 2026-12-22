// "Made for you": the brand's own photo posters as cards in the gallery, the way Apple Music sets its "Replay" and
// "New Music" cards among the album art. Owner, 19 Dec 2026: "brand some cards on the arena gallery, using our poster
// layouts, like apple music did.. the cards should be tailored to something arena personalized for them, tournaments
// etc", "not everything has to be ugly arena pictures", then, with twelve posters attached, "use the ones i just
// attached" (references/inbox/2026-12-19-photo-posters).
//
// Each card keeps its poster's grammar: a Black or Night ground, the lockup as a masthead, one photo in one brand
// container (the pin, the circle, the arch, a rounded rectangle), one pill, the headline in capitals in the bottom third
// and one support line in Stone. The app-store footer is dropped. The words are the player's own: their next game, a
// court free in their sport, the nearest game on, a tournament. The photos are the posters' own people
// (apps/mobile/public/posters), cut clean from the files the owner sent.
import { useId, useState, type ReactNode } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, ClipPath, Defs, G, Image as SvgImage, Path } from "react-native-svg";
import type { Arena, Booking, Slot, Sport } from "@arena/api";
import { DOT, HEAD_PATH, Logo, PinMark, PinShape, StatusSymbol, type Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { arenaName, clock, km, time, weekday, when } from "@arena/format";
import { palette } from "@arena/tokens";
import { c, imageFade, photoUri, Press, radius, Row, space, T } from "@arena/ui-native";
import type { HomeTournament } from "./parts";

type Ground = "night" | "black" | "chalk";
const GROUND: Record<Ground, string> = { night: c.surface.panel, black: c.surface.base, chalk: c.surface.inverse };
const HEADLINE_TONE = { night: "onPanel", black: "primary", chalk: "inverse" } as const;
/** The quiet grey of a note above the headline, per ground. */
const NOTE_COLOR: Record<Ground, string> = { night: c.text.onPanelMuted, black: c.text.secondary, chalk: c.text.inverseMuted };
const FILL = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

/** The posters' own people, cut from the files the owner sent, and the night photos already in the app. */
const PHOTO = {
  phone: "/posters/phone-pin.jpg", // in the pin (poster: TAP THE GREEN DOT)
  lights: "/posters/lights-circle.jpg", // in the circle (LIGHTS ON AT 8 TONIGHT)
  shooter: "/posters/shooter-arch.jpg", // in the arch (IT'S ON IN LEKKI)
  dribble: "/posters/dribble.jpg", // YOUR COURT IS FREE AT 6
  smile: "/posters/smile.jpg", // YOUR SLOT IS LOCKED IN
  header: "/posters/header.jpg", // the bracket, top
  seated: "/posters/seated.jpg", // the bracket, bottom
  hoops: "/tiles/hoops-night.jpg",
  run: "/tiles/night-run.jpg",
  stride: "/tiles/night-stride.jpg",
  touch: "/tiles/day-touch.jpg",
  trophy: "/tiles/night-trophy.jpg",
} as const;
/** Each card its own people, matched to the arena's sport: basketball has the posters' own, the rest the night set. */
const pick = (s: Sport, basketball: string, other: string) => (s === "basketball" ? basketball : other);
const venueOf = (a: { venueName?: string; name: string }) => a.venueName ?? a.name;

// ── The frame ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** The posters' pill: Chalk with Black words, or Black with Chalk words (the Booked one), the status symbol first. */
export function PosterPill({ status, dark, children }: { status: Status; dark?: boolean; children: string }) {
  return (
    <Row style={{ alignSelf: "flex-start", maxWidth: "100%", gap: space[2], height: 28, paddingLeft: space[2], paddingRight: space[3], borderRadius: radius.pill, backgroundColor: dark ? palette.black : c.surface.inverse }}>
      <StatusSymbol status={status} size={16} pulse={status === "live"} />
      <T v="label" tone={dark ? "primary" : "inverse"} numberOfLines={1} style={{ flexShrink: 1 }}>{children}</T>
    </Row>
  );
}

/**
 * Every poster card: 2:3 like the posters, a ground, the lockup top left (a pill beside it when the poster has one),
 * the picture in the middle, the headline at the foot. No support line on screen (owner, 19 Dec 2026: "the posters on
 * the homepage and gallery should not have supporting text to make the ui breathe and simplicity"); it stays in the
 * card's accessible label, so a screen reader still hears where and when. A card may carry one short grey note above
 * the headline, such as the area of your game (owner, 19 Dec 2026, on KICK-OFF: "the location \"Surulere\" etc should
 * be on top of the \"kickoff\" text at the bottom as a support text description in light grey").
 */
function Poster({ ground, art, pill, media, note, headline, support, onPress }: {
  ground: Ground; art?: ReactNode; pill?: ReactNode; media?: ReactNode; note?: string; headline: string; support?: string; onPress: () => void;
}) {
  return (
    <Press onPress={onPress} accessibilityLabel={support ? `${headline}. ${support}` : headline}
      style={{ aspectRatio: 2 / 3, borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: GROUND[ground] }}>
      {art && <View pointerEvents="none" style={FILL}>{art}</View>}
      <View style={{ flex: 1, padding: space[4], gap: space[4] }}>
        <Row style={{ justifyContent: "space-between", gap: space[2], minHeight: 28 }}>
          <Logo size={14} color={ground === "chalk" ? palette.black : undefined} />
          {pill}
        </Row>
        <View style={{ flex: 1 }}>{media}</View>
        <View style={{ gap: space[1] }}>
          {note && <T v="caption" numberOfLines={1} style={{ color: NOTE_COLOR[ground] }}>{note}</T>}
          <T v="displayM" tone={HEADLINE_TONE[ground]} numberOfLines={3}>{headline}</T>
        </View>
      </View>
    </Press>
  );
}

/** The largest box of one shape that fits the space between the masthead and the headline, centred. */
function Fit({ aspect, children }: { aspect: number; children: (w: number, h: number) => ReactNode }) {
  const [box, setBox] = useState<{ w: number; h: number }>();
  const w = box ? Math.min(box.w, box.h * aspect) : 0;
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && <View style={{ width: w, height: w / aspect }}>{children(w, w / aspect)}</View>}
    </View>
  );
}

const useClipId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9]/g, "");

// ── The containers (book §6: the rounded rectangle; the pin once, a face inside the head; the arch for places; the
// circle for people, the dot on the rim if live) ──────────────────────────────────────────────────────────────────

/** Poster: TAP THE GREEN DOT. The photo fills the pin's head; the Signal dot sits where the mark has it, cut clear. */
function PinPhoto({ url, ground }: { url: string; ground: Ground }) {
  const id = useClipId("pin");
  // The head runs 6 to 42 across and 4 to 46.5 down; the dot's clear ring reaches 47 across and -1 up.
  return (
    <Fit aspect={41 / 47.5}>{(w, h) => (
      <Svg width={w} height={h} viewBox="6 -1 41 47.5">
        <Defs><ClipPath id={id}><Path d={HEAD_PATH} /></ClipPath></Defs>
        <SvgImage href={photoUri(url)} x={6} y={4} width={36} height={42.5} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
        <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill={GROUND[ground]} />
        <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill={palette.signal} />
      </Svg>
    )}</Fit>
  );
}

/** Poster: LIGHTS ON AT 8 TONIGHT. The photo in a circle, the dot on the rim at half past one. */
const RIM = 50 + 50 * Math.SQRT1_2;
function CirclePhoto({ url, ground }: { url: string; ground: Ground }) {
  const id = useClipId("circle");
  return (
    <Fit aspect={1}>{(w) => (
      <Svg width={w} height={w} viewBox="0 0 100 100">
        <Defs><ClipPath id={id}><Circle cx={50} cy={50} r={50} /></ClipPath></Defs>
        <SvgImage href={photoUri(url)} x={0} y={0} width={100} height={100} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
        <Circle cx={RIM} cy={100 - RIM} r={9.5} fill={GROUND[ground]} />
        <Circle cx={RIM} cy={100 - RIM} r={6.9} fill={palette.signal} />
      </Svg>
    )}</Fit>
  );
}

/** Poster: IT'S ON IN LEKKI. The pin's head as a window (the arch), the pill inside it at the foot. */
function ArchPhoto({ url, pill }: { url: string; pill: ReactNode }) {
  return (
    <Fit aspect={2016 / 1530}>{(w) => (
      <View style={{ flex: 1, borderTopLeftRadius: w / 2, borderTopRightRadius: w / 2, borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md, overflow: "hidden", backgroundColor: c.surface.raised }}>
        <Image source={photoUri(url)} alt="" accessible={false} style={FILL} contentFit="cover" transition={imageFade()} />
        <View style={{ position: "absolute", left: space[3], right: space[3], bottom: space[3], alignItems: "center" }}>{pill}</View>
      </View>
    )}</Fit>
  );
}

/** Posters: YOUR COURT IS FREE AT 6 (pill at the foot) and YOUR SLOT IS LOCKED IN (pill top left). */
function RectPhoto({ url, aspect, pill, pillAt = "foot", children }: {
  url: string; aspect: number; pill?: ReactNode; pillAt?: "foot" | "top"; children?: (w: number, h: number) => ReactNode;
}) {
  return (
    <Fit aspect={aspect}>{(w, h) => (
      <View style={{ flex: 1, borderRadius: radius.md, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
        <Image source={photoUri(url)} alt="" accessible={false} style={FILL} contentFit="cover" transition={imageFade()} />
        {children?.(w, h)}
        {pill && (
          <View style={[{ position: "absolute", left: space[3], right: space[3] }, pillAt === "top" ? { top: space[3] } : { bottom: space[3], alignItems: "center" }]}>{pill}</View>
        )}
      </View>
    )}</Fit>
  );
}

/** Poster: THE GAME IS 2.1 KM AWAY. The app's live card, standing beside the pin on the photo. */
function AwayCard({ name }: { name: string }) {
  return (
    <View style={{ alignSelf: "flex-start", maxWidth: "100%", gap: space[1], paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: radius.md, backgroundColor: c.surface.inverse }}>
      <Row style={{ gap: space[1] }}>
        <StatusSymbol status="live" size={14} pulse />
        <T v="caption" tone="inverse" numberOfLines={1}>{en.home.poster.awayCard}</T>
      </Row>
      <T v="label" tone="inverse" numberOfLines={1}>{name}</T>
    </View>
  );
}

/** Poster: WHO TAKES IT ON SATURDAY. Two players, the bracket lines joining them, the pin where the lines meet. */
function BracketPhotos({ top, bottom }: { top: string; bottom: string }) {
  const line = { position: "absolute", backgroundColor: c.text.primary } as const;
  return (
    <Fit aspect={1.1}>{(w, h) => {
      const pw = w * 0.6;
      const ph = Math.min(pw / 1.37, (h - space[2]) / 2);
      const y1 = ph / 2;
      const y2 = h - ph / 2;
      const mid = h / 2;
      const xv = pw + w * 0.1; // the bracket's upright
      const xe = w * 0.86; // where the line meets the pin's tip
      const pinH = Math.min(w * 0.3, mid);
      const pinW = (pinH * 38.75) / 45.25;
      return (
        <View style={{ flex: 1 }}>
          {[{ url: top, y: 0 }, { url: bottom, y: h - ph }].map((p) => (
            <View key={p.url} style={{ position: "absolute", left: 0, top: p.y, width: pw, height: ph, borderRadius: radius.md, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
              <Image source={photoUri(p.url)} alt="" accessible={false} style={FILL} contentFit="cover" transition={imageFade()} />
            </View>
          ))}
          <View style={[line, { left: pw, top: y1 - 1, width: xv - pw, height: 2 }]} />
          <View style={[line, { left: pw, top: y2 - 1, width: xv - pw, height: 2 }]} />
          <View style={[line, { left: xv - 1, top: y1 - 1, width: 2, height: y2 - y1 + 2 }]} />
          <View style={[line, { left: xv, top: mid - 1, width: xe - xv, height: 2 }]} />
          {/* The mark's tip sits 18 of its 38.75 units in from the left. */}
          <PinMark size={pinH} style={{ position: "absolute", left: xe - (pinW * 18) / 38.75, top: mid - pinH }} />
        </View>
      );
    }}</Fit>
  );
}

// ── The drawn posters (no photo): the giant pin and the map ───────────────────────────────────────────────────────

/**
 * Poster: KICK-OFF IN 20 MIN. The pin run off the left edge, its Signal dot the hero: Black on Night, or (the Chalk
 * edition) a faint tint of Black on Chalk with the dot still fully lit.
 */
function GiantPinArt({ ground }: { ground: Ground }) {
  const faint = ground === "chalk";
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 360" preserveAspectRatio="xMidYMid slice">
      <G transform="translate(-189 37.5) scale(8.82)">
        <G opacity={faint ? 0.06 : 1}><PinShape fill={palette.black} /></G>
        {faint && <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill={palette.signal} />}
      </G>
    </Svg>
  );
}

/** Poster: THERE'S A GAME ON NEAR YOU. Streets in a quieter green on Night, a few pins, one large with its pill. */
const ROADS = [
  "M38 0C36 60 32 110 46 160S70 230 66 260",
  "M96 0C100 70 104 140 100 250",
  "M150 0C148 60 160 110 156 160S140 230 138 260",
  "M206 0C208 70 210 150 200 230",
  "M0 102C40 96 70 118 120 116S200 92 240 90",
  "M0 176C50 170 90 184 130 186S200 170 240 160",
];
const STREETS = ["M0 62L240 52", "M0 140L240 150", "M0 222L240 214", "M0 36L120 120"];
const SMALL_PINS: readonly [number, number, number][] = [[64, 34, 0.4], [178, 40, 0.34], [196, 150, 0.42], [22, 150, 0.34]];
function MapArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 360" preserveAspectRatio="xMidYMid slice">
      {ROADS.map((d) => <Path key={d} d={d} stroke={palette.green[700]} strokeWidth={3} fill="none" strokeLinecap="round" />)}
      {STREETS.map((d) => <Path key={d} d={d} stroke={palette.green[700]} strokeWidth={1.25} fill="none" />)}
      {SMALL_PINS.map(([x, y, s]) => <G key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}><PinShape /></G>)}
      {/* The large pin; its pill stands beside it (34 % across, 31 % down). */}
      <G transform="translate(36 96) scale(0.72)"><PinShape /></G>
    </Svg>
  );
}

// ── The cards ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface MadeForYouInput {
  now: number;
  /** Your next confirmed or live games, soonest first (signed in). */
  games: readonly Booking[];
  /** Arenas near you, nearest first (narrowed to the sport you picked, if any). */
  near: readonly Arena[];
  /** Your sports (every sport for a guest). */
  sports: readonly Sport[];
  /** A court free later today in your sport, from that arena's availability. */
  free?: { arena: Arena; slot: Slot };
  /** Your favourite arena (signed in). */
  favouriteId?: string;
  tournaments: readonly HomeTournament[];
  liveNow?: number;
  go: { booking: (id: string) => void; arena: (a: Arena) => void; tournament: (id: string) => void; live: () => void };
}

/**
 * The cards made for you, in the order the gallery shows them; each only when its facts are there. Light and dark
 * editions take turns (owner, 19 Dec 2026: "mix between light mode and dark mode posters"): Chalk for your game, a free
 * court, the nearest game and the game in another area; Night and Black between them.
 */
export function madeForYou(i: MadeForYouInput): { key: string; node: ReactNode }[] {
  const p = en.home.poster;
  const out: { key: string; node: ReactNode }[] = [];
  const used = new Set<string>();
  const mine = (a: Arena) => i.sports.includes(a.sport);
  const live = i.near.filter((a) => a.status === "live");

  // Your next game: KICK-OFF IN 20 MIN within the hour, KICK-OFF TONIGHT AT 7 PM before that, YOUR GAME IS ON when it's
  // on (owner, 19 Dec 2026, with the Night and Chalk editions: "add these ones to the list"). The Chalk card leads the
  // shelf: the one bright card is your own game.
  const [b, then] = i.games;
  if (b) {
    const mins = Math.round((Date.parse(b.start) - i.now) / 60_000);
    const on = b.status === "live";
    const headline = on ? p.kickoffLive : mins > 0 && mins <= 60 ? p.kickoff(mins) : p.kickoffAt(when(b.start, new Date(i.now)), clock(b.start));
    out.push({ key: "kickoff", node: (
      <Poster ground="chalk" art={<GiantPinArt ground="chalk" />} note={b.arena.area} headline={headline} support={p.kickoffSupport(arenaName(b.arena))}
        pill={<PosterPill status={on ? "live" : "booked"} dark>{on ? en.status.live() : en.status.booked}</PosterPill>} onPress={() => i.go.booking(b.id)} />
    ) });
    used.add(b.arena.id);
  }
  // The game after it: YOUR SLOT IS LOCKED IN.
  if (then) {
    out.push({ key: "booked", node: (
      <Poster ground="night" headline={p.booked} support={p.bookedSupport(when(then.start, new Date(i.now)), venueOf(then.arena))} onPress={() => i.go.booking(then.id)}
        media={<RectPhoto url={PHOTO.smile} aspect={720 / 543} pillAt="top" pill={<PosterPill status="booked" dark>{p.bookedPill(`${weekday(then.start).slice(0, 3)} ${clock(then.start)}`)}</PosterPill>} />} />
    ) });
    used.add(then.arena.id);
  }

  // A court free later today in your sport: YOUR COURT IS FREE AT 6.
  if (i.free) {
    const { arena: a, slot } = i.free;
    out.push({ key: "free", node: (
      <Poster ground="chalk" headline={p.free(clock(slot.start))} support={p.freeSupport(venueOf(a), a.area)} onPress={() => i.go.arena(a)}
        media={<RectPhoto url={pick(a.sport, PHOTO.dribble, PHOTO.touch)} aspect={720 / 531} pill={<PosterPill status="available">{p.freePill(clock(slot.start))}</PosterPill>} />} />
    ) });
    used.add(a.id);
  }

  // A floodlit arena in your sport open into the night: LIGHTS ON TILL 11 PM TONIGHT.
  const lit = i.near.find((a) => !used.has(a.id) && mine(a) && a.amenities.includes("floodlights") && a.openTill >= "20:00" && (a.status === "available" || a.status === "live"));
  if (lit) {
    out.push({ key: "lights", node: (
      <Poster ground="night" headline={p.lights(time(lit.openTill))} support={p.lightsSupport(arenaName(lit))} onPress={() => i.go.arena(lit)}
        media={<CirclePhoto url={pick(lit.sport, PHOTO.lights, PHOTO.stride)} ground="night" />} />
    ) });
    used.add(lit.id);
  }

  // The nearest game on: THE GAME IS 2.1 KM AWAY.
  const nearest = live.find((a) => a.distanceKm !== undefined && !used.has(a.id));
  if (nearest?.distanceKm !== undefined) {
    const name = arenaName(nearest);
    out.push({ key: "away", node: (
      <Poster ground="chalk" headline={p.away(km(nearest.distanceKm))} support={p.awaySupport(name, nearest.area, nearest.liveCount)} onPress={() => i.go.arena(nearest)}
        media={<RectPhoto url={pick(nearest.sport, PHOTO.hoops, PHOTO.run)} aspect={4 / 3}>{(w, h) => {
          const pinH = h * 0.36;
          const pinW = (pinH * 38.75) / 45.25;
          return (
            <>
              <PinMark size={pinH} pulse style={{ position: "absolute", left: w * 0.08, top: h * 0.3 }} />
              <View style={{ position: "absolute", left: w * 0.08 + pinW + space[2], right: space[3], top: h * 0.24 }}><AwayCard name={name} /></View>
            </>
          );
        }}</RectPhoto>} />
    ) });
    used.add(nearest.id);
  }

  // Games on near you, drawn as the map: THERE'S A GAME ON NEAR YOU.
  const first = live[0];
  if (i.liveNow && first) {
    out.push({ key: "map", node: (
      <Poster ground="night" headline={p.map} support={p.mapSupport(i.liveNow)} onPress={i.go.live}
        art={<><MapArt /><View style={{ position: "absolute", left: "34%", right: space[3], top: "31%", marginTop: -14 }}><PosterPill status="live">{en.status.live(first.liveCount)}</PosterPill></View></>} />
    ) });
  }

  // A tournament near you: WHO TAKES IT ON SATURDAY.
  const tour = i.tournaments[0];
  if (tour) {
    out.push({ key: "bracket", node: (
      <Poster ground="black" headline={p.bracket(weekday(tour.t.end))} support={p.bracketSupport(tour.t.name)} onPress={() => i.go.tournament(tour.t.id)}
        media={<BracketPhotos top={PHOTO.header} bottom={PHOTO.seated} />} />
    ) });
  }

  // Another game on in your sport, by its area: IT'S ON IN LEKKI.
  const on = live.find((a) => !used.has(a.id) && mine(a)) ?? live.find((a) => !used.has(a.id));
  if (on) {
    out.push({ key: "on", node: (
      <Poster ground="chalk" headline={p.on(on.area)} support={p.onSupport(arenaName(on))} onPress={() => i.go.arena(on)}
        media={<ArchPhoto url={pick(on.sport, PHOTO.shooter, PHOTO.trophy)} pill={<PosterPill status="live">{en.status.live(on.liveCount)}</PosterPill>} />} />
    ) });
    used.add(on.id);
  }

  // Your favourite arena, when it's on: TAP THE GREEN DOT.
  const fav = i.favouriteId ? i.near.find((a) => a.id === i.favouriteId && a.status === "live" && !used.has(a.id)) : undefined;
  if (fav) {
    out.push({ key: "dot", node: (
      <Poster ground="black" headline={p.dot} support={p.dotSupport(arenaName(fav))} onPress={() => i.go.arena(fav)}
        media={<PinPhoto url={PHOTO.phone} ground="black" />} />
    ) });
  }

  return out;
}
