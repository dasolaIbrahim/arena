// The phone kit's empty states: one for every screen that can be empty (team meeting, 20 Dec 2026: "add more empty-state
// designs to the design system"). One pattern everywhere: a drawing in court lines, the reason, at most one way forward.
// The inventory behind this list, with what each screen shows today, is studio/critiques/empty-states-2026-12-22.md.
import { View } from "react-native";
import { en } from "@arena/copy";
import { day } from "@arena/format";
import { EMPTY_ART, type EmptyArt } from "@arena/icons";
import { EmptyArtLines, EmptyState, T, space, stack } from "@arena/ui-native";
import { Section, Spec } from "./parts";

type Case = { screen: string; art: EmptyArt; title: string; body?: string; action?: string; go?: boolean };

const E = en.emptyStates;
// A full day and the next day with a free hour (18 and 19 December).
const FULL = day("2026-12-18T12:00:00+01:00");
const NEXT = day("2026-12-19T12:00:00+01:00");

const PLAYERS: Case[] = [
  { screen: "Home · no arenas in your area", art: "map", title: en.core.home.emptyTitle, body: en.core.home.emptyBody },
  { screen: "Explore · filters", art: "map", title: en.core.explore.noMatch, action: en.core.explore.clearFilters },
  { screen: "Explore · search", art: "map", title: E.search.title("padel"), body: E.search.body },
  { screen: "Pick a time · a full day", art: "court", title: en.core.times.noneOn(FULL), action: en.core.times.tryDay(NEXT) },
  { screen: "Bookings · upcoming", art: "pitch", title: en.bookings.noUpcoming, body: en.bookings.noUpcomingBody, action: en.empty.bookingsAction },
  { screen: "Bookings · played", art: "pitch", title: en.bookings.noPast, body: en.bookings.noPastBody },
  { screen: "Tournaments", art: "bracket", title: en.tournaments.noneNear, body: E.tournamentsNear.body, action: en.core.arena.notifyMe },
  { screen: "Your tournaments", art: "bracket", title: en.tournaments.none, body: en.tournaments.noneBody, action: en.tournaments.browse },
  { screen: "Tournament · fixtures", art: "bracket", title: en.tournaments.noFixtures, body: E.fixtures.body },
  { screen: "Tournament · stats", art: "bracket", title: en.tournaments.stats.notYet },
  { screen: "Run your tournament · teams", art: "bracket", title: E.teams.title, body: E.teams.body, action: undefined /* "Add a team" lands with P29 (en.tournaments.run) */ },
  { screen: "Live", art: "pitch", title: en.live.noPosts, body: en.live.noPostsBody, action: en.live.post },
  { screen: "Write a review", art: "pitch", title: E.review.title, body: en.live.notYet, action: en.actions.back },
  { screen: "Notifications", art: "court", title: E.caughtUp },
  { screen: "Saved arenas", art: "pin", title: E.saved.title, body: E.saved.body, action: en.empty.bookingsAction },
  { screen: "Profile · payment history", art: "pitch", title: E.payments.title, body: E.payments.body },
  { screen: "Profile · reviews you wrote", art: "pitch", title: E.myReviews.title, body: E.myReviews.body },
  { screen: "Page not found", art: "pin", title: en.notFound.title, body: en.notFound.body, action: en.notFound.home },
];

const OWNERS: Case[] = [
  { screen: "Today · no bookings", art: "court", title: en.merchant.today.emptyTitle, body: en.merchant.today.emptyBody, action: en.merchant.today.shareLink, go: true },
  { screen: "Today · needs you", art: "court", title: E.needsYou.title, body: E.needsYou.body },
  { screen: "Earnings", art: "pitch", title: en.merchant.earnings.emptyTitle, body: en.merchant.earnings.emptyBody },
  { screen: "Alerts", art: "court", title: E.caughtUp },
  { screen: "Payment link", art: "court", title: en.merchant.payLink.noBooking, body: en.merchant.payLink.noBookingBody },
  { screen: "Your arenas · none yet", art: "pin", title: E.noArenas.title, body: E.noArenas.body, action: en.menu.listArena },
];

const ARTS = Object.keys(EMPTY_ART) as EmptyArt[];
const ART_USE: Record<EmptyArt, string> = { pitch: "Games · posts · money", court: "Hours · caught up", pin: "Arenas · saved", map: "No match", bracket: "Tournaments" };

function Group({ title, cases }: { title: string; cases: Case[] }) {
  return (
    <View style={{ gap: stack.block }}>
      <T v="bodyStrong" accessibilityRole="header">{title}</T>
      {cases.map((k) => (
        <Spec key={k.screen} label={k.screen}>
          <EmptyState art={k.art} title={k.title} body={k.body} action={k.action} actionVariant={k.go ? "go" : "secondary"} onAction={() => {}} />
        </Spec>
      ))}
    </View>
  );
}

export function EmptyStatesKit() {
  return (
    <Section title="Empty states" note="A drawing in court lines · the reason · one way forward">
      <Spec label="The drawings · one per kind of empty">
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[6], rowGap: stack.group }}>
          {ARTS.map((a) => (
            <View key={a} style={{ flexBasis: "40%", flexGrow: 1, gap: space[3] }}>
              <EmptyArtLines art={a} width={128} />
              <T v="caption" tone="secondary">{ART_USE[a]}</T>
            </View>
          ))}
        </View>
      </Spec>
      <Group title="Players" cases={PLAYERS} />
      <Group title="Arena owners" cases={OWNERS} />
    </Section>
  );
}
