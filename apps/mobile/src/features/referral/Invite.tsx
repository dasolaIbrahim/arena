// Invite friends (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"). One idea per block: what you
// both get, your code on Night (tap to copy), three figures, who you've brought and where each one is, then for someone
// new a code of their own to enter. The one action, Share your invite, sits in the bar at the bottom.
import { useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import { en } from "@arena/copy";
import { dayMonth, naira } from "@arena/format";
import type { Invite, InviteStatus } from "@arena/mocks";
import { Button, EmptyState, T, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { copyText } from "@/features/merchant/arenas";
import { useNote } from "@/features/shared/actions";
import { Async, BottomBar, Group, Headline, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { SectionHead } from "@/features/home/parts";
import { useApp } from "@/lib/store";
import { playerReward, usePlayerReferral } from "./data";
import { CodePanel, CodeRow, CodeSheet, Figures, PERSON_INSET, PersonRow, ReferralSkeleton, type MarkKind } from "./parts";
import { shareInvite } from "./share";

const P = en.referral.player;

/** Played: a Signal check. Joined: the Signal dot. Waiting: a grey clock. */
export const INVITE_MARK: Record<InviteStatus, MarkKind> = { played: { icon: "check", on: true }, joined: { dot: true }, waiting: { icon: "clock", on: false } };

export function InviteRow({ invite: i }: { invite: Invite }) {
  const status = P.status[i.status];
  const date = dayMonth(i.at);
  return <PersonRow name={i.name} line={date} status={status} mark={INVITE_MARK[i.status]} done={i.status !== "waiting"} label={P.rowA11y(i.name, status, date)} />;
}

export function InviteScreen() {
  useScenarioParam();
  const session = useApp((s) => s.session);
  const q = usePlayerReferral();
  const [sheet, setSheet] = useState(false);
  const note = useNote((s) => s.show);
  if (!session) return <Redirect href={{ pathname: "/sign-up", params: { returnTo: "/invite" } }} />;
  const reward = playerReward();
  const r = q.data;
  return (
    <Shell bar={r && <BottomBar><Button icon="share" onPress={() => void shareInvite("player", session.user.name, r.code)}>{en.referral.share}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack="router" />
        <Async q={q} skeleton={<ReferralSkeleton />}>
          {(d) => {
            const played = d.invites.filter((i) => i.status === "played").length;
            // The empty state brings its own 40 of air above and below, so the blocks around it sit 12 away.
            return (
              <View style={{ gap: d.invites.length ? stack.section : stack.item }}>
                <Settle i={0} style={{ gap: stack.group }}>
                  <View style={{ gap: stack.pair }}>
                    <Headline style={{ marginBottom: 0 }}>{P.headline}</Headline>
                    <T v="body" tone="secondary">{P.line(reward)}</T>
                  </View>
                  <CodePanel code={d.code} onCopy={() => { void copyText(d.code); note(en.referral.copied); }} />
                  {d.invites.length > 0 && (
                    <Figures items={[
                      { value: String(d.invites.length), label: P.figures.invited },
                      { value: String(played), label: P.figures.played },
                      { value: naira(d.earned.amount), label: P.figures.earned },
                    ]} />
                  )}
                </Settle>

                <Settle i={1} style={{ gap: stack.item }}>
                  {d.invites.length ? (
                    <>
                      <SectionHead title={P.list} />
                      <Group inset={PERSON_INSET}>{d.invites.map((i) => <InviteRow key={i.id} invite={i} />)}</Group>
                    </>
                  ) : (
                    <EmptyState art="pin" title={P.emptyTitle} body={P.emptyBody(reward)} />
                  )}
                </Settle>

                <Settle i={2} style={{ gap: stack.group }}>
                  {(d.canRedeem || d.redeemed) && <CodeRow done={d.redeemed ? { title: P.redeemed(naira(d.redeemed.value.amount)), line: P.redeemedLine } : undefined} onPress={() => setSheet(true)} />}
                  <T v="caption" tone="tertiary">{P.terms}</T>
                </Settle>
              </View>
            );
          }}
        </Async>
      </Screen>
      <CodeSheet open={sheet} onClose={() => setSheet(false)} role="player" helper={P.helper(reward)} />
    </Shell>
  );
}
