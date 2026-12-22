// The mobile Kitchen Sink (Phase 2): every @arena/ui-native component in its states, on one dark canvas, fed by the
// same showcase data as the web Kitchen Sink. Studio tooling: section titles and notes are spec words, not product copy.
import { Fragment, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo, MapPin, type Status } from "@arena/brand/native";
import type { Slot, TicketState } from "@arena/api";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { ICONS, TAB_ICON, type IconName } from "@arena/icons";
import { showcase } from "@arena/mocks";
import {
  ActionCard, ArenaCard, ArenaCardSkeleton, ArenaRow, Avatar, AvatarStack, Banner, BookingCard, BottomSheet, Bracket, Button, Chip,
  Cluster, DayLanes, DayRibbon, EmptyState, FeedPost, FloatingTabBar, Fold, FormDots, Glass, HoldButton, HoldTimer, Icon, IconButton, Input, MapPeekCard,
  HeroStat, KpiTile, MatchdayTicket, ModePill, ModeSwitch, OtpField, PolicyBadge, PriceBreakdown, ProgressSteps, RatingStars, Row,
  ROW_INSET, Rows, SegmentedControl, Skeleton, SlotChip, SlotPicker, StackHeader, StackedCard, StandingsTable, StatusBadge, SwipeRow, T, Toast, TournamentCard, c,
  gutter, photoUri, radius, space, stack, useNow, type LaneBlock,
} from "@arena/ui-native";
import { Image } from "expo-image";
import { Section, Spec } from "./kit/parts";
import { EmptyStatesKit } from "./kit/EmptyStates";
import { NotificationsKit } from "./kit/Notifications";
import { SponsoredKit } from "./kit/Sponsored";
import { BracketKit } from "./kit/Bracket";
import { OrganiseKit } from "./kit/Organise";
import { OwnerSetupKit } from "./kit/OwnerSetup";
import { GameKit } from "./kit/Game";
import { SignInKit } from "./kit/SignIn";
import { ReferralKit } from "./kit/Referral";
import { PlayerCardKit } from "./kit/PlayerCard";
import { ShareKit } from "./kit/Share";

const { A, BOOKINGS, DAYS, NOW, PRICE, TODAY, TONIGHT, at, slotsFor } = showcase;
const NOW_MS = NOW.getTime();
const AVATAR = photoUri("/tiles/avatar.jpg");

const ICON_GROUPS: [string, IconName[]][] = [
  ["Navigation", ["home", "search", "map", "list", "filter", "tournaments", "live", "notifications", "profile", "bookings"]],
  ["Sports, courts from above", ["pitch", "basketball", "tennis", "volleyball", "padel", "track", "pool"]],
  ["Amenities", ["floodlights", "showers", "parking", "tuck_shop", "seating", "cctv", "accessible", "verified", "location", "changing_rooms", "water"]],
  ["Utility", (Object.keys(ICONS) as IconName[]).filter((n) => ["menu", "back", "chevron", "down", "close", "plus", "minus", "check", "share", "scan", "heart", "team", "info", "alert", "clock", "calendar", "camera", "offline", "star", "starOutline"].includes(n))],
];

function Icons() {
  return (
    <Section title="Icons" note="24 grid · stroke 1.75 · 16 · 20 · 24 · 32">
      <Spec label="Sizes" wrap>
        {([16, 20, 24, 32] as const).map((s) => <View key={s} style={{ width: 64, alignItems: "center", gap: space[2] }}><View style={{ height: 32, justifyContent: "center" }}><Icon name="pitch" size={s} /></View><T v="caption" tone="secondary">{s}</T></View>)}
      </Spec>
      {ICON_GROUPS.map(([group, names]) => (
        <Spec key={group} label={group}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: space[6] }}>
          {names.map((n) => (
            <View key={n} style={{ width: "33.33%", alignItems: "center", gap: space[2] }}>
              <Icon name={n} size={24} />
              <T v="caption" tone="secondary" numberOfLines={2} style={{ textAlign: "center" }}>{n.replace("_", " ")}</T>
            </View>
          ))}
          </View>
        </Spec>
      ))}
    </Section>
  );
}

function Buttons() {
  const [n, setN] = useState(0);
  return (
    <Section title="Buttons" note="One main button per screen, in Signal">
      <Spec label="Go · with price"><Button variant="go" price={naira(PRICE.total.amount)}>{en.book.pay("").trim()}</Button></Spec>
      <Spec label="Variants" wrap>
        <Button variant="go" size="m" full={false}>Book</Button>
        <Button variant="secondary" size="m" full={false}>Share</Button>
        <Button variant="ghost" size="m" full={false}>Not now</Button>
        <Button variant="danger" size="m" full={false}>Release</Button>
      </Spec>
      <Spec label="Sizes · 56 · 48 · 36" wrap>
        <Button variant="secondary" size="l" full={false} style={{ alignSelf: "center" }}>Large</Button>
        <Button variant="secondary" size="m" full={false} style={{ alignSelf: "center" }}>Medium</Button>
        <Button variant="secondary" size="s" full={false} style={{ alignSelf: "center" }}>Small</Button>
      </Spec>
      <Spec label="Icon · loading · disabled says why" wrap>
        <Button variant="secondary" size="m" icon="location" full={false}>{en.actions.directions}</Button>
        <Button variant="go" size="m" loading full={false}>Book</Button>
      </Spec>
      <Button variant="go" disabled reason="Pick a time first">Book</Button>
      <Spec label="Icon buttons · base · plain · selected" wrap>
        <IconButton icon="menu" label="Menu" />
        <IconButton icon="close" label="Close" tone="plain" />
        <IconButton icon="heart" label="Saved" selected />
      </Spec>
      <Spec label="Hold · the ring fills in 0.9 s">
        <HoldButton key={`a${n}`} label={en.checkIn.hold} doneLabel={en.checkIn.live("Pitch A")} icon="scan" />
        <HoldButton key={`b${n}`} label="Hold to release" doneLabel="Released" icon="close" tone="danger" />
        <Button variant="ghost" size="s" full={false} onPress={() => setN((x) => x + 1)}>Reset both</Button>
      </Spec>
    </Section>
  );
}

function Inputs() {
  const [otp, setOtp] = useState("4417");
  const [wrong, setWrong] = useState("381920");
  const otpCopy = { resendLabel: en.auth.resend, resendInLabel: en.auth.resendIn, onResend: () => {} };
  return (
    <Section title="Inputs" note="Label above · helper or error below">
      <Input label={en.auth.phoneTitle} prefix="+234" placeholder="803 123 4417" keyboardType="phone-pad" helper={en.auth.phoneHint} />
      <Input label={en.auth.phoneTitle} prefix="+234" defaultValue="803 12" error="Enter all 10 digits after +234" />
      <Input label="Venue" defaultValue="Legends Court" editable={false} />
      <OtpField label={en.auth.codeTitle} value={otp} onChange={setOtp} resendIn={42} {...otpCopy} />
      <OtpField label={en.auth.codeTitle} value={wrong} onChange={setWrong} state="wrong" error={en.errors.otp_wrong} resendIn={0} {...otpCopy} />
      <OtpField label={en.auth.codeTitle} value="602114" onChange={() => {}} state="success" resendIn={0} {...otpCopy} />
    </Section>
  );
}

function Choices() {
  const [sport, setSport] = useState("football5");
  const [dur, setDur] = useState("60");
  const [stars, setStars] = useState(4);
  return (
    <Section title="Choices and people" note="Selected is the quiet tone, never white">
      <Spec label="Filter chips" wrap>
        {(["football5", "basketball", "padel", "tennis", "volleyball"] as const).map((k) => (
          <Chip key={k} selected={sport === k} onPress={() => setSport(k)} count={k === "football5" ? 18 : undefined}>{en.sport[k]}</Chip>
        ))}
      </Spec>
      <SegmentedControl label={en.book.duration} value={dur} onChange={setDur} options={[{ value: "60", label: "1 hour" }, { value: "90", label: "90 min" }, { value: "120", label: "2 hours" }]} />
      <Spec label="Avatars · stack" wrap>
        <Avatar name="Tobi Adeyemi" src={AVATAR} size={56} />
        <Avatar name="Tobi Adeyemi" src={AVATAR} size={40} />
        <Avatar name="Kemi Bello" size={40} />
        <AvatarStack people={[{ name: "Tobi Adeyemi", src: AVATAR }, { name: "Kemi Bello" }, { name: "Seyi Okafor" }, { name: "Ada Eze" }]} total={15} more={(m) => `+${m} players`} />
      </Spec>
      <Spec label="Rating · display · input" wrap>
        <RatingStars value={4.5} label="4.5 out of 5" />
        <RatingStars value={stars} onChange={setStars} label="Rate this arena" size={24} />
      </Spec>
      <ProgressSteps total={4} current={2} label="Step 2 of 4 · Your NIN" />
      <Spec label="Skeleton"><Skeleton height={20} width="70%" /><Skeleton height={14} width="45%" /></Spec>
    </Section>
  );
}

const ALL: Status[] = ["live", "available", "booked", "full", "ask", "closed"];
const WORDS: Record<Status, string> = { live: en.status.live(8), available: en.status.available, booked: en.status.booked, full: en.status.full, ask: en.status.ask, closed: en.status.closed };

function Feedback() {
  return (
    <Section title="Status and feedback" note="Every status is a symbol and words">
      <Spec label="Dot · compact" wrap>{ALL.map((s) => <StatusBadge key={s} status={s}>{WORDS[s]}</StatusBadge>)}</Spec>
      <Spec label="Full pill · inverse for photos" wrap>
        {ALL.map((s) => <StatusBadge key={s} status={s} size="full">{WORDS[s]}</StatusBadge>)}
        <StatusBadge status="live" size="full" tone="inverse">{WORDS.live}</StatusBadge>
      </Spec>
      <Spec label="Small pill · beside a card's name" wrap>
        <StatusBadge status="available" size="pill">{en.tournament.badge.open}</StatusBadge>
        <StatusBadge status="live" size="pill">{en.tournament.badge.ongoing}</StatusBadge>
        <StatusBadge status="full" size="pill">{en.tournament.badge.full}</StatusBadge>
        <StatusBadge status="closed" size="pill">{en.tournament.badge.finished}</StatusBadge>
      </Spec>
      <Spec label="Policies">
        <Rows pad={space[4]}>
          {(["flexible", "moderate", "strict"] as const).map((p) => <PolicyBadge key={p} name={en.policyName[p]} line={en.policy[p]} infoLabel="How refunds work" onInfo={() => {}} />)}
        </Rows>
      </Spec>
      <Spec label="Banners">
        <Banner tone="offline" action={en.actions.retry} onAction={() => {}}>{en.offline.banner("6:12 pm")}</Banner>
        <Banner tone="warning">{en.strikes.count(1)}. {en.strikes.rule}</Banner>
        <Banner tone="info" onDismiss={() => {}} dismissLabel="Dismiss">{en.strikes.prepayUntil("15 Feb")}</Banner>
      </Spec>
      <Spec label="Toasts">
        <Toast static>{en.payment.booked}</Toast>
        <Toast static onUndo={() => {}} undoLabel={en.owner.undo}>{en.owner.markedPaid}</Toast>
        <Toast tone="error" static>{en.payment.failed}</Toast>
      </Spec>
      <EmptyState title="No games yet" body={en.empty.bookings.replace("No games yet. ", "")} action={en.empty.bookingsAction} actionVariant="go" />
    </Section>
  );
}

function Arenas() {
  const [saved, setSaved] = useState(true);
  const pins = useMemo(() => [A.live, A.hoops, A.padel, A.full, A.closed, A.ask], []);
  return (
    <Section title="Arenas" note="One arena per row at full width">
      <ArenaCard arena={A.live} saved={saved} onSave={() => setSaved((v) => !v)} onOpen={() => {}} />
      <ArenaCard arena={A.noPhoto} onSave={() => {}} onOpen={() => {}} />
      <ArenaCard arena={A.full} onOpen={() => {}} />
      <ArenaCardSkeleton />
      <Spec label="List rows · quiet dividers">
        <Rows inset={ROW_INSET}>{[A.live, A.hoops, A.padel, A.closed, A.ask].map((a) => <ArenaRow key={a.id} arena={a} onOpen={() => {}} />)}</Rows>
      </Spec>
      <Spec label="Map · pins by sport and status · clusters · peek card">
        <View style={{ backgroundColor: c.surface.map, borderRadius: radius.lg, padding: space[6], gap: stack.block }}>
          <Row style={{ flexWrap: "wrap", gap: space[4] }}>
            {pins.map((a, i) => <MapPin key={a.id} sport={a.sport} status={a.status} selected={i === 0} size={40} />)}
            <Cluster count={12} live={3} onExpand={() => {}} />
            <Cluster count={4} live={0} onExpand={() => {}} />
          </Row>
          <MapPeekCard arena={A.live} nextFree="7 pm" onBook={() => {}} onOpen={() => {}} />
        </View>
      </Spec>
    </Section>
  );
}

const SLOT_STATES: (Slot["state"] | "selected")[] = ["free", "selected", "taken", "held_by_me", "live", "past"];

function Booking() {
  const [date, setDate] = useState(TODAY);
  const [duration, setDuration] = useState(60);
  const slots = useMemo(() => slotsFor(date, duration), [date, duration]);
  const [sel, setSel] = useState<Slot | undefined>(() => slotsFor(TODAY, 60).find((x) => x.start.includes("T19:00")));
  const now = useNow(60_000);
  const [holdEnds] = useState(() => new Date(now + 581_000).toISOString());
  const [holdLow] = useState(() => new Date(now + 45_000).toISOString());
  const sample = slotsFor(TODAY, 60).find((x) => x.state === "free");
  return (
    <Section title="Booking" note="A day, a length, an hour · the full price before you pay">
      <SlotPicker days={DAYS} date={date} today={TODAY} onDate={setDate} duration={duration} onDuration={(m) => { setDuration(m); setSel(undefined); }} slots={slots} selected={sel} onSelect={setSel} now={NOW_MS} />
      {sample && <Spec label="Slot states · free · selected · taken · yours · live · past" wrap>{SLOT_STATES.map((st) => <SlotChip key={st} slot={sample} state={st} onPress={() => {}} />)}</Spec>}
      <PriceBreakdown price={PRICE} policy={A.live.cancellationPreset} paymentMode={A.live.paymentMode} />
      <Spec label="Hold timer · normal · last minute"><HoldTimer expiresAt={holdEnds} /><HoldTimer expiresAt={holdLow} /></Spec>
    </Section>
  );
}

const TICKETS: TicketState[] = ["upcoming", "checkin", "live", "completed", "cancelled", "no_show"];
const TICKET_LABEL: Record<TicketState, string> = { upcoming: "Upcoming", checkin: "Check-in open", live: "Live", completed: "Played", cancelled: "Cancelled", no_show: "No-show, with dispute" };

function Tickets() {
  return (
    <Section title="Tickets and bookings" note="The ticket is the proof at the gate">
      {TICKETS.map((st) => (
        <Spec key={st} label={TICKET_LABEL[st]}><MatchdayTicket booking={TONIGHT} state={st} onCheckIn={() => {}} onDispute={() => {}} cut={c.surface.canvas} /></Spec>
      ))}
      <Spec label="Bookings list">{BOOKINGS.map((b) => <BookingCard key={b.code} booking={b} onOpen={() => {}} now={NOW_MS} />)}</Spec>
    </Section>
  );
}

function Chrome({ onSheet }: { onSheet: () => void }) {
  return (
    <Section title="Glass and chrome" note="Glass only on floating chrome · content stays solid">
      <View style={{ height: 240, borderRadius: radius.lg, overflow: "hidden", justifyContent: "flex-end", padding: space[4], gap: space[3] }}>
        <Image source={{ uri: photoUri("/tiles/night-run.jpg") }} style={{ position: "absolute", inset: 0 }} contentFit="cover" accessibilityIgnoresInvertColors />
        <Row style={{ gap: space[2] }}>
          <Glass variant="control" style={{ paddingHorizontal: space[4], paddingVertical: space[2] }}><T v="label">Control</T></Glass>
          <IconButton icon="share" label="Share" tone="glass" />
        </Row>
        <Glass variant="card" style={{ padding: space[4] }}><T v="body">Card · the peek card and the checkout bar</T></Glass>
      </View>
      <Spec label="Bottom sheet · drag the header down"><Button variant="secondary" onPress={onSheet}>Open the sheet</Button></Spec>
      <T v="caption" tone="secondary">The tab bar floats at the bottom of this screen.</T>
    </Section>
  );
}

function Owner() {
  const [mode, setMode] = useState<"player" | "merchant">("merchant");
  return (
    <Section title="Owner mode" note="Dugout chrome · the mode pill says where you are">
      <View style={{ backgroundColor: c.merchant.chrome, borderRadius: radius.lg, padding: space[4] }}><ModePill arena="Legends Court" onPress={() => {}} /></View>
      <ModeSwitch mode={mode} onChange={setMode} />
      <Spec label="Stat cards · the Chalk card at rest, black cards when opened">
        <View style={{ backgroundColor: c.merchant.chrome, borderRadius: radius.lg, padding: space[4], gap: space[3] }}>
          <HeroStat label={en.merchant.today.stats.taken} aside="Tue 22 Dec" value="₦95,500" note={en.merchant.today.bookings(12)} live={en.merchant.today.liveNow(2)}
            hours={[0, 0, 0.33, 0.67, 0.33, 0, 0, 0, 0.33, 0.67, 1, 1, 0.67, 0.33, 0.67, 0.33, 0]} now={11} hoursLabel={en.merchant.today.stats.hoursOf(13, 51)} />
          <Row style={{ gap: space[3], alignItems: "stretch" }}>
            <KpiTile label={en.merchant.today.stats.toCollect} value="₦61,000" note={en.merchant.today.stats.unpaid(4)} />
            <KpiTile label={en.merchant.today.stats.booked} value="25%" note={en.merchant.today.stats.hoursOf(13, 51)} />
          </Row>
          <Row style={{ gap: space[3], alignItems: "stretch" }}>
            <KpiTile label={en.merchant.today.stats.week} value="₦724,000" note={en.merchant.today.stats.weekNote} />
            <KpiTile label={en.merchant.today.stats.bookings} value="12" note={en.merchant.today.liveNow(2)} live />
          </Row>
        </View>
      </Spec>
      <Spec label="Needs you · one card each, swipe left for the main action">
        <View style={{ gap: stack.item }}>
          <SwipeRow action={{ label: en.owner.theyreHere, icon: "check", tone: "go" }} onAction={() => {}} style={{ borderRadius: radius.lg }}>
            <ActionCard title={en.merchant.today.lateTitle("Tunde", 20)} meta={en.merchant.today.needMeta("Pitch B", "5 pm")} onOpen={() => {}}>
              <Button variant="secondary" size="s" full={false} onPress={() => {}}>{en.owner.release}</Button>
              <Button variant="go" size="s" full={false} onPress={() => {}}>{en.owner.theyreHere}</Button>
            </ActionCard>
          </SwipeRow>
          <ActionCard title={en.merchant.today.collectTitle("₦11,000")} meta={en.merchant.today.needMeta("Ada", "Pitch C")} onOpen={() => {}}>
            <Button variant="go" size="s" full={false} onPress={() => {}}>{en.merchant.booking.markPaid}</Button>
          </ActionCard>
        </View>
      </Spec>
      <Spec label="Calendar · folded to a strip per pitch, opens to the lanes">
        <KitCalendar />
      </Spec>
    </Section>
  );
}

/** The calendar fold from merchant Today (owner, 22 Dec 2026, 13:14), on the pinned 5:20 pm clock. */
function KitCalendar() {
  const [open, setOpen] = useState(false);
  const C = en.merchant.today.calendar;
  const arenas = [{ id: "a", name: "Pitch A" }, { id: "b", name: "Pitch B" }];
  const blocks: LaneBlock[] = [
    { id: "k1", arenaId: "a", start: at(TODAY, "17:00"), end: at(TODAY, "18:00"), source: "online", label: "Seun Bakare", meta: "Paid", status: "live" },
    { id: "k2", arenaId: "a", start: at(TODAY, "19:00"), end: at(TODAY, "21:00"), source: "online", label: "Yaba Ballers", meta: "₦25,000", status: "confirmed" },
    { id: "k3", arenaId: "b", start: at(TODAY, "13:00"), end: at(TODAY, "15:00"), source: "blocked", label: "Repairs", status: "blocked" },
    { id: "k4", arenaId: "b", start: at(TODAY, "18:00"), end: at(TODAY, "19:00"), source: "offline", label: "Tunde Adewale", meta: "Will sync", status: "confirmed" },
  ];
  return (
    <Fold title={C.title} line={`${C.line(5)} · ${C.next("6 pm")}`} open={open} onToggle={() => setOpen((v) => !v)} hint={C.open}
      preview={<DayRibbon arenas={arenas} blocks={blocks} now={NOW_MS} label={C.strip("Pitch A · Pitch B")} />}>
      <DayLanes arenas={arenas} blocks={blocks} from={16} till={22} now={NOW_MS} label={en.merchant.lanes.label} />
    </Fold>
  );
}

const FORM = ["W", "W", "D", "L", "W"] as const;

function Community() {
  return (
    <Section title="Tournaments and feed" note="Your team on the quiet tone">
      <TournamentCard name="Surulere 5s Cup" sport="football5" dates="Sat 10 Jan to Sun 11 Jan" fee="₦25,000 a team" taken={10} total={16} status="open" photo={{ uri: photoUri("/tiles/pitch-lights.jpg"), alt: "A floodlit pitch" }} onOpen={() => {}} />
      <TournamentCard name="Yaba Hoops Night" sport="basketball" dates="Fri 16 Jan" fee="₦15,000 a team" taken={7} total={8} status="few" photo={{ uri: photoUri("/tiles/hoops-night.jpg"), alt: "A court at night" }} onOpen={() => {}} />
      {/* Cancelled: the Closed symbol with "Cancelled", and no spots line (QA 22 Dec 2026). */}
      <TournamentCard name="Lekki Padel Open" sport="padel" dates="Sat 3 Jan" fee="₦20,000 a pair" taken={6} total={12} status="cancelled" photo={{ uri: photoUri("/tiles/padel-aerial.jpg"), alt: "Padel courts from above" }} onOpen={() => {}} />
      <Spec label="Stacked card · a folded group, and its header when opened">
        <StackedCard onOpen={() => {}} label="Your tournaments, 4">
          <T v="label" tone="secondary">{en.tournaments.mine}</T>
          <Row style={{ gap: space[2], alignItems: "baseline" }}>
            <T v="scoreM">1–0</T>
            <T v="caption" tone="secondary">vs Lekki Smashers</T>
          </Row>
        </StackedCard>
        <StackHeader title={en.tournaments.mine} onClose={() => {}} />
      </Spec>
      <Bracket label="Surulere 5s Cup bracket" yourTeam="Yaba Ballers" rounds={[
        { name: "Quarter-finals", matches: [
          { id: "q1", a: { name: "Yaba Ballers", score: 3 }, b: { name: "Lekki FC", score: 1 }, winner: "a" },
          { id: "q2", a: { name: "Surulere Stars", score: 2 }, b: { name: "Ikeja United", score: 2 }, winner: "a" },
          { id: "q3", a: { name: "Festac Kings", score: 0 }, b: { name: "Ajah Rovers", score: 1 }, winner: "b" },
          { id: "q4", a: { name: "VI Select", score: 4 }, b: { name: "Magodo FC", score: 2 }, winner: "a" },
        ] },
        { name: "Semi-finals", matches: [
          { id: "s1", a: { name: "Yaba Ballers", score: 1 }, b: { name: "Surulere Stars", score: 1 }, live: true },
          { id: "s2", a: { name: "Ajah Rovers" }, b: { name: "VI Select" } },
        ] },
        { name: "Final", matches: [{ id: "f", a: { name: "To be decided" }, b: { name: "To be decided" } }] },
      ]} />
      <BracketKit />
      <StandingsTable label="Group A" yourTeam="Yaba Ballers" onPress={() => {}} rows={[
        { pos: 1, team: "Surulere Stars", p: 3, w: 2, d: 1, l: 0, gd: 5, pts: 7 },
        { pos: 2, team: "Yaba Ballers", p: 3, w: 2, d: 0, l: 1, gd: 3, pts: 6 },
        { pos: 3, team: "Lekki FC", p: 3, w: 1, d: 0, l: 2, gd: -2, pts: 3 },
        { pos: 4, team: "Ikeja United", p: 3, w: 0, d: 1, l: 2, gd: -6, pts: 1 },
      ]} />
      {/* Form, last five games: win = Signal dot, draw = grey dot, loss = ring. The row speaks its label. */}
      <Row style={{ gap: space[4], alignItems: "center" }}>
        <T v="body" style={{ flex: 1 }}>{en.tournaments.stats.form}</T>
        <FormDots form={FORM} label={FORM.map((f) => en.tournaments.stats.formWord[f]).join(", ")} />
      </Row>
      {/* Tournaments players run (P28, P29) and the bracket full screen. */}
      <OrganiseKit />
      <FeedPost user={{ name: "Kemi Bello" }} arena="Pitch A · Legends Court" time="2 h" media={{ kind: "video", url: "", alt: "Last-minute winner at Legends Court", poster: "/tiles/night-stride.jpg" }} caption="Last kick of the game. Yaba Ballers take it 4-3." likes={48} onShare={() => {}} />
    </Section>
  );
}

type TabKey = keyof typeof TAB_ICON;
const TABS = (Object.keys(TAB_ICON) as TabKey[]).map((k) => ({ key: k, label: en.tabs[k] }));

// On the design-system site the phone page sends the section to show ("?section=…" first, then postMessage), so the
// phone switches with the page's sticky menu (owner, 19 Dec 2026). In the app itself every section shows.
export const PHONE_SECTIONS = ["icons", "buttons", "inputs", "choices", "status", "empty", "arenas", "sponsored", "booking", "tickets", "chrome", "notifications", "owner", "community", "game", "signin", "referral", "playercard", "share"] as const;
type PhoneSection = (typeof PHONE_SECTIONS)[number];
const isSection = (v: unknown): v is PhoneSection => typeof v === "string" && (PHONE_SECTIONS as readonly string[]).includes(v);

function useOnlySection(): PhoneSection | null {
  const [only, setOnly] = useState<PhoneSection | null>(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return null;
    const q = new URLSearchParams(window.location.search).get("section");
    return isSection(q) ? q : null;
  });
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "arena-ks-section" && isSection(e.data.section)) setOnly(e.data.section);
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ type: "arena-ks-ready" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return only;
}

export function KitchenSink() {
  const insets = useSafeAreaInsets();
  const only = useOnlySection();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
  }, [only]);
  const [sheet, setSheet] = useState(false);
  const [tab, setTab] = useState<TabKey>("home");
  return (
    <View style={{ flex: 1, backgroundColor: c.surface.canvas }}>
      <ScrollView ref={scroller} contentContainerStyle={{ paddingTop: insets.top + space[5], paddingHorizontal: gutter, paddingBottom: insets.bottom + 160 }}>
        <Logo size={24} />
        {!only && <View style={{ gap: space[3], paddingTop: space[12] }}>
          <T v="displayM" accessibilityRole="header">KITCHEN SINK</T>
          <T v="body" tone="secondary">Every part of ARENA, in its states.</T>
        </View>}
        {(() => {
          const all: Record<PhoneSection, ReactNode> = {
            icons: <Icons />, buttons: <Buttons />, inputs: <Inputs />, choices: <Choices />, status: <Feedback />, empty: <EmptyStatesKit />, arenas: <Arenas />,
            sponsored: <SponsoredKit />, booking: <Booking />, tickets: <Tickets />, chrome: <Chrome onSheet={() => setSheet(true)} />,
            notifications: <NotificationsKit />, owner: <><Owner /><OwnerSetupKit /></>, community: <Community />, game: <GameKit />,
            signin: <SignInKit />,
            referral: <ReferralKit />,
            playercard: <PlayerCardKit />,
            share: <ShareKit />,
          };
          return only ? all[only] : PHONE_SECTIONS.map((k) => <Fragment key={k}>{all[k]}</Fragment>);
        })()}
      </ScrollView>
      <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + space[4] }}>
        <FloatingTabBar tabs={TABS} value={tab} onChange={setTab} label="Main" />
      </View>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Your booking" footer={<Button variant="go" price={naira(PRICE.total.amount)} onPress={() => setSheet(false)}>Pay</Button>}>
        <PriceBreakdown price={PRICE} policy={A.live.cancellationPreset} paymentMode={A.live.paymentMode} />
      </BottomSheet>
    </View>
  );
}
