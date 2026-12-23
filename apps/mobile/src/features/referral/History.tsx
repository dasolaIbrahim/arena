// The referral history on the phone (owner, 23 Dec 2026, about 01:57: "show referal history in the refer screens"): who a
// player or an owner invited and where each one stands, newest first. A row per person: their name or the masked phone or
// email, where they stand as a symbol and a word with the date, and at the right the reward or Remind. It loads on its own
// (a call of its own, under the code and the figures), and has its own loading, error and offline shapes. Rows settle in on
// the one easing (250 ms, 30 ms apart, six at most); Rise holds them still for reduced motion.
// Remind re-shares the invite card, the same way the Share button does (every share carries its design).
import { useEffect, useRef, type ReactNode } from "react";
import { View } from "react-native";
import type { UseQueryResult } from "@tanstack/react-query";
import { ApiError, type OwnerReferralEntry, type PlayerReferralEntry } from "@arena/api";
import { en } from "@arena/copy";
import { clock, dayMonth, naira } from "@arena/format";
import { Banner, EmptyState, Rise, dur, space, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Group } from "@/features/bookings/lib";
import { SectionHead } from "@/features/home/parts";
import { useOwnerHistory, usePlayerHistory } from "./data";
import { HISTORY_INSET, HISTORY_INSET_PLAIN, HistoryRow, HistorySkeleton, stageMark } from "./parts";

const R = en.referral;
const P = en.referral.player;
const O = en.referral.owner;

/** A player's invite: a friend by name once they joined, by masked contact before; ₦1,000 at the right once booked (grey) and earned. */
export function InviteRow({ entry: e, onRemind }: { entry: PlayerReferralEntry; onRemind?: () => void }) {
  const stage = P.stage[e.stage];
  const date = dayMonth(e.at);
  const reward = e.reward ? naira(e.reward.amount) : undefined;
  const who = e.name ?? R.history.contactA11y(e.contact ?? "");
  const spoken = reward && (e.stage === "earned" ? R.history.earnedA11y(reward) : e.stage === "active" ? R.history.dueA11y(reward) : undefined);
  return <HistoryRow name={e.name} contact={e.contact} stage={e.stage} stageLabel={stage} mark={stageMark(e.stage, "player")} date={date} reward={reward} onRemind={onRemind} label={P.rowA11y(who, stage, date, spoken)} />;
}

/** An owner's invite: the owner and their arena (no avatars, so names stay whole); free days at the right once the arena is live (grey) and earned. */
export function ReferredRow({ entry: e, onRemind }: { entry: OwnerReferralEntry; onRemind?: () => void }) {
  const stage = O.stage[e.stage];
  const date = dayMonth(e.at);
  const reward = e.freeDays ? O.reward(e.freeDays) : undefined;
  const who = e.name ?? R.history.contactA11y(e.contact ?? "");
  const spoken = reward && (e.stage === "earned" ? R.history.earnedA11y(reward) : e.stage === "active" ? R.history.dueA11y(reward) : undefined);
  return <HistoryRow name={e.name} contact={e.contact} arena={e.arena} stage={e.stage} stageLabel={stage} mark={stageMark(e.stage, "owner")} date={date} reward={reward} onRemind={onRemind} avatar={false} label={O.rowA11y(who, e.arena, stage, date, spoken)} />;
}

/** The rows, each settling in a beat after the one above. */
export function HistoryRows<T extends { id: string }>({ items, inset, row }: { items: readonly T[]; inset: number; row: (e: T) => ReactNode }) {
  return (
    <Group inset={inset}>
      {items.map((e, i) => <Rise key={e.id} delay={Math.min(i, 6) * 30} from={space[2]} duration={dur.change}>{row(e)}</Rise>)}
    </Group>
  );
}

/**
 * Loading, error or offline, or the rows. The error keeps its place in the list, so the code and figures above stay. A failed
 * refresh keeps the rows already read and says so above them, as every other list does. A scenario change re-reads it, so the
 * switcher shows each state at once.
 */
function Section<T extends { id: string }>({ q, avatar, inset, row }: { q: UseQueryResult<{ items: T[] }>; avatar: boolean; inset: number; row: (e: T) => ReactNode }) {
  const on = useScenarios();
  const first = useRef(true);
  const { refetch } = q;
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    void refetch();
  }, [on, refetch]);
  if (q.data) {
    const offline = q.isError && q.error instanceof ApiError && q.error.code === "offline";
    return (
      <View style={{ gap: stack.item }}>
        {offline && <Banner tone="offline">{en.offline.banner(clock(new Date(q.dataUpdatedAt).toISOString()))}</Banner>}
        {q.isError && !offline && <Banner tone="warning" action={R.history.retry} onAction={() => void refetch()}>{R.history.errorTitle}</Banner>}
        <HistoryRows items={q.data.items} inset={inset} row={row} />
      </View>
    );
  }
  if (q.isPending) return <HistorySkeleton avatar={avatar} />;
  const offline = q.error instanceof ApiError && q.error.code === "offline";
  const code = q.error instanceof ApiError ? q.error.code : "server_error";
  return <EmptyState title={offline ? R.history.offlineTitle : R.history.errorTitle} body={offline ? en.common.offlineBody : en.errors[code]} action={R.history.retry} onAction={() => void q.refetch()} />;
}

/** The player's history, under its "History" heading. `onRemind` re-shares the invite card. */
export function PlayerHistory({ onRemind }: { onRemind: () => void }) {
  const q = usePlayerHistory();
  return (
    <View style={{ gap: stack.item }}>
      <SectionHead title={P.list} />
      <Section q={q} avatar inset={HISTORY_INSET} row={(e) => <InviteRow entry={e} onRemind={onRemind} />} />
    </View>
  );
}

/** The owner's history. */
export function OwnerHistory({ onRemind }: { onRemind: () => void }) {
  const q = useOwnerHistory();
  return (
    <View style={{ gap: stack.item }}>
      <SectionHead title={O.list} />
      <Section q={q} avatar={false} inset={HISTORY_INSET_PLAIN} row={(e) => <ReferredRow entry={e} onRemind={onRemind} />} />
    </View>
  );
}
