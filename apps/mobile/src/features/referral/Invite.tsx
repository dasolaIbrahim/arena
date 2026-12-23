// Invite friends (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"). One idea per block: what you
// both get, your code on Night (tap to copy), three figures (invited, pending, earned), the history of who you've invited
// and where each one stands (23 Dec, about 01:57: "show referal history in the refer screens"), then for someone new a
// code of their own to enter. The one action, Share your invite, sits in the bar at the bottom.
import { useState } from "react";
import { View } from "react-native";
import { Redirect } from "expo-router";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { Button, EmptyState, T, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { copyText } from "@/features/merchant/arenas";
import { useNote } from "@/features/shared/actions";
import { Async, BottomBar, Headline, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { useApp } from "@/lib/store";
import { playerReward, usePlayerReferral } from "./data";
import { PlayerHistory } from "./History";
import { CodePanel, CodeRow, CodeSheet, Figures, ReferralSkeleton } from "./parts";
import { shareInvite } from "./share";

const P = en.referral.player;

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
            // The empty state brings its own 40 of air above and below, so the blocks around it sit 12 away.
            return (
              <View style={{ gap: d.invited ? stack.section : stack.item }}>
                <Settle i={0} style={{ gap: stack.group }}>
                  <View style={{ gap: stack.pair }}>
                    <Headline style={{ marginBottom: 0 }}>{P.headline}</Headline>
                    <T v="body" tone="secondary">{P.line(reward)}</T>
                  </View>
                  <CodePanel code={d.code} onCopy={() => { void copyText(d.code); note(en.referral.copied); }} />
                  {d.invited > 0 && (
                    <Figures items={[
                      { value: String(d.invited), label: P.figures.invited },
                      { value: String(d.pending), label: P.figures.pending },
                      { value: naira(d.earned.amount), label: P.figures.earned },
                    ]} />
                  )}
                </Settle>

                <Settle i={1} style={{ gap: stack.item }}>
                  {d.invited ? (
                    // Remind re-shares the invite card, as the Share button does.
                    <PlayerHistory onRemind={() => void shareInvite("player", session.user.name, d.code)} />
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
