// Push notifications as ARENA sends them, on iOS and on Android, with the same status symbols (team meeting action items,
// 20 Dec 2026). What each system lets us change is in docs/research/notifications.md. The short version: neither system
// draws our badge in text, so the title starts with the status word (as the app's pills do) and the status symbol rides
// on the arena photo the push carries: the attachment on iPhone, the large icon on Android. Both put that picture at the
// right, so the same four parts sit in the same places: our icon, the title, the line, the picture.
//
// The phones' own parts (the iOS banner material, the Android shade and card) are imitations of the systems, so they use
// the local constants below, named for the system they copy. Everything that is ARENA's comes from the tokens.
import type { ReactNode } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { BlurView } from "expo-blur";
import { PinMark, StatusSymbol, type Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { arenaName, clock, km, naira, time, weekday } from "@arena/format";
import { ARENAS, ME, OWNER_ARENAS, OWNER_BOOKINGS, OWNER_NOTIFICATIONS, showcase } from "@arena/mocks";
import { Icon, Row, T, c, gutter, photoUri, radius, space, stack } from "@arena/ui-native";
import { Section, Spec } from "./parts";

// ── The systems, imitated ────────────────────────────────────────────────────────────────────────────────────────────

/** iPhone lock screen (iOS 26), in points. Real phones set this in SF Pro; the kit draws it in Sora at the same sizes. */
const IOS_IMITATION = {
  inset: 8, radius: 24, padX: 14, padY: 12, gap: 10,
  icon: 38, iconRadius: 9, thumb: 40, thumbRadius: 8,
  title: 15, body: 15, line: 20, time: 13, badgeSize: 22, blur: 60,
  material: "rgba(38,40,39,0.58)", hairline: "rgba(255,255,255,0.08)",
  text: "#FFFFFF", muted: "rgba(235,235,245,0.6)", badge: "#FF3B30",
  wallpaper: "/tiles/hoops-night.jpg", wallpaperBlur: 28, veil: "rgba(0,0,0,0.32)",
  now: "now",
} as const;

/**
 * Android shade, in dp, after AOSP's 2025 notification template: a 40 dp circle at the start holding the small icon,
 * title and time on the top line, a 48 dp picture at the end with 5 dp corners, and the expand button. Card and text
 * colours are a Material You dark scheme from a green wallpaper: the phone picks them, never us. Roboto on real phones.
 */
const ANDROID_IMITATION = {
  inset: 12, radius: 28, margin: 16, circle: 40, circlePad: 8, topLine: 40, textLine: 20,
  picture: 48, pictureRadius: 5, pictureGap: 12, expand: 24, title: 14, text: 14, statusBarIcon: 18,
  shade: "#0E120F", card: "#252A26", on: "#E1E4DE", onVariant: "#C1C9C0", chip: "#353B36",
  /** Launcher3 draws the dot in the wallpaper's third accent (system_accent3_100 in dark). */
  launcherDot: "#B5E6E3",
  dot: " · ", now: "now",
} as const;
const IOS = IOS_IMITATION;
const AND = ANDROID_IMITATION;

// ── The ARENA parts ──────────────────────────────────────────────────────────────────────────────────────────────────

/** What the picture carries: a status (symbol only, the word is in the title), the owners' Late, or nothing. */
type Mark = Status | "late" | undefined;

/** The symbol baked into the push picture, top right, where the live dot sits on the pin, on a ring of Black. */
function PictureBadge({ mark }: { mark: Exclude<Mark, undefined> }) {
  return (
    <View style={{ position: "absolute", top: space[0.5], right: space[0.5], padding: space[0.5], borderRadius: radius.pill, backgroundColor: c.surface.canvas }}>
      {mark === "late" ? <Icon name="alert" size={16} color={c.feedback.warning} /> : <StatusSymbol status={mark} size={16} />}
    </View>
  );
}

/** The picture a push carries: the arena photo with its status symbol. One image, sent once, cropped square by both systems. */
function Picture({ photo, mark, size, corner }: { photo: string; mark: Mark; size: number; corner: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image source={{ uri: photoUri(photo) }} contentFit="cover" style={{ width: size, height: size, borderRadius: corner }} accessibilityIgnoresInvertColors />
      {mark && <PictureBadge mark={mark} />}
    </View>
  );
}

/** The app icon as iOS shows it: Night, the Chalk pin at 59.5% of the height, the Signal dot lit (brand book ed. 2 p 33). */
function AppIcon({ size, corner }: { size: number; corner: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: corner, borderCurve: "continuous", backgroundColor: c.surface.panel, alignItems: "center", justifyContent: "center" }}>
      <PinMark size={Math.round(size * 0.595)} />
    </View>
  );
}

// ── iPhone ───────────────────────────────────────────────────────────────────────────────────────────────────────────

function IosBanner({ n }: { n: Push }) {
  return (
    <View style={{ borderRadius: IOS.radius, borderCurve: "continuous", overflow: "hidden", borderWidth: 1, borderColor: IOS.hairline }}>
      <BlurView tint="dark" intensity={IOS.blur} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: -1 }} />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: IOS.material, zIndex: -1 }} />
      <Row style={{ alignItems: "flex-start", gap: IOS.gap, paddingHorizontal: IOS.padX, paddingVertical: IOS.padY }}>
        <View style={{ paddingTop: space[0.5] }}><AppIcon size={IOS.icon} corner={IOS.iconRadius} /></View>
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="bodyStrong" numberOfLines={1} style={{ fontSize: IOS.title, lineHeight: IOS.line, color: IOS.text }}>{keep(n.title)}</T>
          <T v="body" numberOfLines={4} style={{ fontSize: IOS.body, lineHeight: IOS.line, color: IOS.text }}>{keep(n.body)}</T>
        </View>
        <View style={{ alignItems: "flex-end", gap: space[1] }}>
          <T v="caption" style={{ fontSize: IOS.time, lineHeight: IOS.line, color: IOS.muted }}>{IOS.now}</T>
          {n.photo && <Picture photo={n.photo} mark={n.mark} size={IOS.thumb} corner={IOS.thumbRadius} />}
        </View>
      </Row>
    </View>
  );
}

/** A strip of the lock screen: the wallpaper, blurred, under the banner. */
function IosPane({ children }: { children: ReactNode }) {
  return (
    <View style={{ overflow: "hidden", paddingHorizontal: IOS.inset, paddingVertical: space[5] }}>
      <Image source={{ uri: photoUri(IOS.wallpaper) }} contentFit="cover" blurRadius={IOS.wallpaperBlur} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: IOS.veil }} />
      {children}
    </View>
  );
}

// ── Android ──────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Android 12+ fills the circle with our colour (Signal) and cuts the small icon out of it in the card's own colour. */
function SmallIconCircle({ card = AND.card }: { card?: string }) {
  return (
    <View style={{ width: AND.circle, height: AND.circle, borderRadius: radius.pill, backgroundColor: c.action.primary.bg, alignItems: "center", justifyContent: "center" }}>
      <PinMark size={AND.circle - 2 * AND.circlePad} dot="mono" color={card} />
    </View>
  );
}

function ExpandButton() {
  return (
    <View style={{ width: AND.expand + space[2], height: AND.expand, borderRadius: radius.pill, backgroundColor: AND.chip, alignItems: "center", justifyContent: "center" }}>
      <Icon name="down" size={16} color={AND.on} />
    </View>
  );
}

function AndroidCard({ n }: { n: Push }) {
  return (
    <View style={{ borderRadius: AND.radius, backgroundColor: AND.card }}>
      <Row style={{ alignItems: "flex-start", gap: AND.margin, padding: AND.margin, paddingRight: space[3] }}>
        <SmallIconCircle />
        <View style={{ flex: 1 }}>
          <Row style={{ minHeight: AND.topLine, gap: 0 }}>
            <T v="bodyStrong" numberOfLines={1} style={{ flexShrink: 1, fontSize: AND.title, lineHeight: AND.textLine, color: AND.on }}>{keep(n.title)}</T>
            <T v="caption" style={{ fontSize: AND.text, lineHeight: AND.textLine, color: AND.onVariant }}>{`${AND.dot}${AND.now}`}</T>
          </Row>
          <T v="body" numberOfLines={1} style={{ fontSize: AND.text, lineHeight: AND.textLine, color: AND.onVariant }}>{keep(n.body)}</T>
        </View>
        {n.photo && <View style={{ alignSelf: "center", marginLeft: AND.pictureGap - AND.margin }}><Picture photo={n.photo} mark={n.mark} size={AND.picture} corner={AND.pictureRadius} /></View>}
        <ExpandButton />
      </Row>
    </View>
  );
}

function AndroidPane({ children }: { children: ReactNode }) {
  return <View style={{ backgroundColor: AND.shade, paddingHorizontal: AND.inset, paddingVertical: space[5] }}>{children}</View>;
}

// ── The notifications, from the fixtures ─────────────────────────────────────────────────────────────────────────────

type Push = { key: string; name: string; meta: string; title: string; body: string; photo?: string; mark: Mark };

const byName = (venue: string, name: string) => ARENAS.find((a) => a.venueName === venue && a.name === name) ?? showcase.A.live;
const venueOf = (a: { venueName?: string; name: string }) => a.venueName ?? a.name;
const short = (iso: string) => `${weekday(iso).slice(0, 3)}, ${clock(iso)}`;
const first = (name: string) => name.split(" ")[0] ?? name;
/** "7 pm" never breaks across lines. Real pushes should send the same no-break space (docs/research/notifications.md). */
const keep = (text: string) => text.replace(/(\d) (am|pm)\b/g, "$1\u00a0$2");

const TONIGHT = showcase.A.live; // Pitch A · Legends Court, 7 pm tonight
const PADEL = byName("Ikoyi Padel", "Court 1");
const FREE = ARENAS.find((a) => a.status === "available" && a.venueName !== TONIGHT.venueName && !!a.photo) ?? showcase.A.available;
const FRIDAY = showcase.at(showcase.DAYS[3]!.date, "18:00");
const SEMI = showcase.at(showcase.DAYS[4]!.date, "10:00");
const LATE = OWNER_NOTIFICATIONS.find((x) => x.kind === "no_show")!;
const PAID = OWNER_NOTIFICATIONS.find((x) => x.kind === "link_paid")!;
const PAID_AT = OWNER_BOOKINGS.find((b) => b.id === PAID.bookingId);
const ownerArena = (name?: string) => OWNER_ARENAS.find((a) => a.name === name) ?? showcase.A.live;
const lateMins = Math.round((Date.parse(LATE.at) - Date.parse(LATE.time!)) / 60_000);
const p = en.push;

const PUSHES: Push[] = [
  {
    key: "kickoff", name: "Kick-off", meta: `${p.channels.games} · Time Sensitive · 30 min before`,
    title: p.kickoff.title(time("19:00")), body: p.kickoff.body(30, venueOf(TONIGHT)), photo: TONIGHT.photo?.url, mark: p.kickoff.status,
  },
  {
    key: "booked", name: "Your slot is locked in", meta: `${p.channels.games} · when the payment clears`,
    title: p.lockedIn.title(short(FRIDAY)), body: p.lockedIn.body(venueOf(PADEL)), photo: PADEL.photo?.url, mark: p.lockedIn.status,
  },
  {
    key: "free", name: "A court is free near you", meta: `${p.channels.nearby} · quiet, no dot on the icon`,
    title: p.freeNear.title(time("10:00")), body: p.freeNear.body(venueOf(FREE), km(FREE.distanceKm ?? 1.2)), photo: FREE.photo?.url, mark: p.freeNear.status,
  },
  {
    key: "checkin", name: "Check-in is open", meta: `${p.channels.games} · Time Sensitive · 15 min before`,
    title: p.checkIn.title, body: p.checkIn.body(arenaName(TONIGHT), time("19:00")), photo: TONIGHT.photo?.url, mark: p.checkIn.status,
  },
  {
    key: "result", name: "A tournament result", meta: `${p.channels.tournaments} · a result has no status`,
    title: p.result.title("3–1"), body: p.result.body(ME.teams?.[0]?.name ?? "Your team", `${en.tournaments.run.round(4)} on ${weekday(SEMI)}, ${clock(SEMI)}`), photo: "/tiles/night-trophy.jpg", mark: undefined,
  },
  {
    key: "paid", name: "Owners · a payment link was paid", meta: `${p.channels.owners} · the slot is now booked`,
    title: p.linkPaid.title(naira(PAID.amount?.amount ?? 0)), body: p.linkPaid.body(first(PAID.player ?? ""), PAID.arenaName ?? "", PAID_AT ? clock(PAID_AT.start) : time("20:00")),
    photo: ownerArena(PAID.arenaName).photo?.url, mark: p.linkPaid.status,
  },
  {
    key: "late", name: "Owners · a player is late", meta: `${p.channels.owners} · Late, as Today shows it`,
    title: p.late.title(lateMins), body: p.late.body(first(LATE.player ?? ""), LATE.arenaName ?? "", clock(LATE.time!)), photo: ownerArena(LATE.arenaName).photo?.url, mark: "late",
  },
];

/** One notification on both systems, full width like a phone, with what it is above it. */
function Pair({ n }: { n: Push }) {
  return (
    <View testID={`push-${n.key}`} collapsable={false} style={{ marginHorizontal: -gutter, paddingVertical: space[6], gap: stack.group, backgroundColor: c.surface.canvas }}>
      <View style={{ gap: stack.pair, paddingHorizontal: gutter }}>
        <T v="titleM">{n.name}</T>
        <T v="caption" tone="secondary">{n.meta}</T>
      </View>
      <View style={{ gap: space[2] }}>
        <T v="label" tone="tertiary" style={{ paddingHorizontal: gutter }}>iPhone · lock screen</T>
        <IosPane><IosBanner n={n} /></IosPane>
      </View>
      <View style={{ gap: space[2] }}>
        <T v="label" tone="tertiary" style={{ paddingHorizontal: gutter }}>Android · shade</T>
        <AndroidPane><AndroidCard n={n} /></AndroidPane>
      </View>
    </View>
  );
}

// ── The rule, the icon and the badges ────────────────────────────────────────────────────────────────────────────────

const SAMPLE = TONIGHT.photo?.url ?? IOS.wallpaper;
/** Each status as a push title, in the words the app's own pills use, and its symbol on the picture. */
const STATUS_TITLES: [Exclude<Mark, undefined>, string, string][] = [
  ["live", en.status.live(8), "Pulse"],
  ["available", p.freeNear.title(time("18:00")), "Open ring"],
  ["booked", p.lockedIn.title(short(FRIDAY)), "Tick"],
  ["full", en.status.full, "Rising bars"],
  ["ask", en.status.ask, "Question mark"],
  ["closed", en.status.closed, "Bar"],
  ["late", p.late.title(lateMins), "Alert · owners only"],
];

function StatusPictures() {
  return (
    <View testID="push-statuses" collapsable={false} style={{ gap: stack.item }}>
      {STATUS_TITLES.map(([mark, title, glyph]) => (
        <Row key={mark} style={{ gap: space[4] }}>
          <Picture photo={SAMPLE} mark={mark} size={space[12]} corner={radius.xs} />
          <View style={{ flex: 1, gap: space[0.5] }}>
            <T v="bodyStrong" numberOfLines={1}>{title}</T>
            <T v="caption" tone="secondary">{glyph}</T>
          </View>
        </Row>
      ))}
    </View>
  );
}

const DENSITIES = [
  [24, require("../../../assets/notification/android/drawable-mdpi/ic_stat_arena.png")],
  [36, require("../../../assets/notification/android/drawable-hdpi/ic_stat_arena.png")],
  [48, require("../../../assets/notification/android/drawable-xhdpi/ic_stat_arena.png")],
  [72, require("../../../assets/notification/android/drawable-xxhdpi/ic_stat_arena.png")],
  [96, require("../../../assets/notification/android/drawable-xxxhdpi/ic_stat_arena.png")],
] as const;

/** Android's small icon: where it shows, then the files themselves. */
function AndroidIcon() {
  return (
    <View testID="push-android-icon" collapsable={false} style={{ gap: stack.group, padding: space[6], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <Row style={{ gap: space[4] }}>
        <SmallIconCircle card={c.surface.base} />
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="label">In the shade</T>
          <T v="caption" tone="secondary">Our Signal, the pin cut out</T>
        </View>
      </Row>
      <Row style={{ gap: space[4] }}>
        <View style={{ width: AND.circle, alignItems: "center" }}>
          {/* The status bar draws the icon near 18 dp; the 36 px file at 2× is a pixel for a pixel. */}
          <Image source={DENSITIES[1][1]} style={{ width: AND.statusBarIcon, height: AND.statusBarIcon }} contentFit="contain" />
        </View>
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="label">In the status bar</T>
          <T v="caption" tone="secondary">The same pin in white</T>
        </View>
      </Row>
      <View style={{ gap: space[3] }}>
        <Row style={{ alignItems: "flex-end", justifyContent: "space-between" }}>
          {DENSITIES.map(([px, src]) => (
            <View key={px} style={{ alignItems: "center", gap: space[2] }}>
              <Image source={src} style={{ width: px / 2, height: px / 2 }} contentFit="contain" />
              <T v="caption" tone="secondary">{px}</T>
            </View>
          ))}
        </Row>
        <T v="caption" tone="tertiary">The files · Expo takes the 96</T>
      </View>
    </View>
  );
}

/** Who draws the badge on the app icon: the launcher on Android, iOS on iPhone. We turn it on or off, or set the count. */
function IconBadges() {
  const icon = space[12] + space[2];
  return (
    <Row testID="push-badges" collapsable={false} style={{ gap: space[4], alignItems: "flex-start" }}>
      <View style={{ flex: 1, alignItems: "center", gap: space[4], paddingVertical: space[6], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
        <View>
          <AppIcon size={icon} corner={radius.pill} />
          <View style={{ position: "absolute", top: 0, right: 0, width: space[4], height: space[4], borderRadius: radius.pill, backgroundColor: AND.launcherDot, borderWidth: space[0.5], borderColor: c.surface.base }} />
        </View>
        <View style={{ alignItems: "center", gap: space[0.5] }}>
          <T v="label">Android</T>
          <T v="caption" tone="secondary">The launcher’s colour</T>
        </View>
      </View>
      <View style={{ flex: 1, alignItems: "center", gap: space[4], paddingVertical: space[6], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
        <View>
          <AppIcon size={icon} corner={radius.sm} />
          <View style={{ position: "absolute", top: -space[1.5], right: -space[1.5], minWidth: IOS.badgeSize, height: IOS.badgeSize, paddingHorizontal: space[1.5], borderRadius: radius.pill, backgroundColor: IOS.badge, alignItems: "center", justifyContent: "center" }}>
            <T v="label" style={{ color: IOS.text }}>2</T>
          </View>
        </View>
        <View style={{ alignItems: "center", gap: space[0.5] }}>
          <T v="label">iPhone</T>
          <T v="caption" tone="secondary">We set the number</T>
        </View>
      </View>
    </Row>
  );
}

export function NotificationsKit() {
  return (
    <Section title="Notifications" note="The same status on iOS and Android">
      <Spec label="The word starts the title · the symbol rides on the photo">
        <StatusPictures />
      </Spec>
      <View>
        {PUSHES.map((n) => <Pair key={n.key} n={n} />)}
      </View>
      <Spec label="Android's small icon · tinted by the phone">
        <AndroidIcon />
      </Spec>
      <Spec label="Dots and counts · drawn by the phone">
        <IconBadges />
        <T v="caption" tone="secondary">We can turn the dot off per channel. We can’t colour it.</T>
      </Spec>
      <T v="caption" tone="tertiary">Drawn in Sora at each system’s sizes · SF Pro 15 on iPhone · Roboto 14 on Android</T>
    </Section>
  );
}
