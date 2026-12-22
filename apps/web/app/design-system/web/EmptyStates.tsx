"use client";
// The web dashboard's empty states, for Floodlight's web components page (team meeting, 20 Dec 2026: "add more
// empty-state designs to the design system"). Each sits in a panel, as on the dashboard: a drawing in court lines, the
// reason, at most one way forward. The phone's are in the phone kit (apps/mobile/src/dev/kit/EmptyStates.tsx); the
// inventory of every screen is studio/critiques/empty-states-2026-12-22.md.
import { en } from "@arena/copy";
import { EMPTY_ART, type EmptyArt } from "@arena/icons";
import { EmptyArtLines, EmptyState } from "@arena/ui-web";
import { Section } from "../../kitchen-sink/Section";
import s from "./empty.module.css";

type Case = { screen: string; art: EmptyArt; title: string; body?: string; action?: string; go?: boolean };

const W = en.merchantWeb;
const E = en.emptyStates;

const DASHBOARD: Case[] = [
  { screen: "Overview · needs you", art: "court", title: E.needsYou.title, body: E.needsYou.body },
  { screen: "Arenas", art: "pin", title: W.arenas.emptyTitle, body: W.arenas.emptyBody, action: W.arenas.add, go: true },
  { screen: "Bookings · a quiet day", art: "court", title: W.bookings.noneToday },
  { screen: "Availability", art: "court", title: W.availability.emptyTitle, body: W.availability.emptyBody, action: W.arenas.add },
  { screen: "Policies", art: "pin", title: W.policies.emptyTitle, body: W.policies.emptyBody, action: W.arenas.add },
  { screen: "Tournaments", art: "bracket", title: W.tournamentDesk.emptyTitle, body: W.tournamentDesk.emptyBody, action: W.tournamentDesk.create, go: true },
  { screen: "Tournament · teams", art: "bracket", title: W.tournamentDesk.manage.teams.emptyTitle, body: W.tournamentDesk.manage.teams.emptyBody },
  { screen: "Tournament · fixtures", art: "bracket", title: W.tournamentDesk.manage.fixtures.emptyTitle, body: W.tournamentDesk.manage.fixtures.emptyBody },
  { screen: "Reviews", art: "pitch", title: W.reviewsDesk.emptyTitle, body: W.reviewsDesk.emptyBody },
  { screen: "Reviews · filtered", art: "map", title: W.reviewsDesk.noMatchTitle, body: W.reviewsDesk.noMatchBody, action: W.reviewsDesk.clear },
  { screen: "Reviews · every one replied", art: "court", title: W.reviewsDesk.caughtUpTitle, body: W.reviewsDesk.caughtUpBody, action: W.reviewsDesk.all },
  { screen: "Live feed", art: "pitch", title: W.feedDesk.emptyTitle, body: W.feedDesk.emptyBody },
  { screen: "Live feed · one arena", art: "pitch", title: W.feedDesk.emptyTitle, action: W.feedDesk.allArenas },
  { screen: "Blocked players", art: "pitch", title: W.blockedDesk.emptyTitle, body: W.blockedDesk.emptyBody, action: W.blockedDesk.block },
  { screen: "Blocked players · search", art: "map", title: E.playerSearch.title, body: E.playerSearch.body },
  { screen: "Analytics", art: "pitch", title: W.analyticsDesk.emptyTitle, body: W.analyticsDesk.emptyBody, action: W.analyticsDesk.emptyAction },
  { screen: "Payouts", art: "pitch", title: E.payouts.title, body: E.payouts.body },
  { screen: "Settings · chat with ARENA", art: "pitch", title: E.chat.title, body: E.chat.body },
];

const ARTS = Object.keys(EMPTY_ART) as EmptyArt[];
const ART_USE: Record<EmptyArt, string> = { pitch: "Games · posts · money", court: "Hours · caught up", pin: "Arenas · saved", map: "No match", bracket: "Tournaments" };

export function EmptyStatesWeb() {
  return (
    <Section id="empty" title="Empty states" note="A drawing in court lines · the reason · one way forward">
      <figure className={s.arts}>
        <ul className={s.artList}>
          {ARTS.map((a) => (
            <li key={a} className={s.art}>
              <EmptyArtLines art={a} className={s.artLines} />
              <span className={`t-caption ${s.cap}`}>{ART_USE[a]}</span>
            </li>
          ))}
        </ul>
        <figcaption className={`t-caption ${s.cap}`}>The drawings · one per kind of empty</figcaption>
      </figure>
      <div className={s.grid}>
        {DASHBOARD.map((k) => (
          <figure key={k.screen} className={s.case}>
            <div className={s.panel}>
              <EmptyState art={k.art} title={k.title} body={k.body} action={k.action} actionVariant={k.go ? "go" : "secondary"} onAction={() => {}} />
            </div>
            <figcaption className={`t-caption ${s.cap}`}>{k.screen}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
