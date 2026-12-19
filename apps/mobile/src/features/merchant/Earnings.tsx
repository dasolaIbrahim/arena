// M09 Earnings: four figures that roll, seven days as bars, then every transaction with what ARENA kept and what the
// owner gets. Payout details live on the web dashboard.
import { useState } from "react";
import { Linking, View } from "react-native";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import { showcase, type Transaction } from "@arena/mocks";
import { DayBars, EmptyState, Icon, KpiTile, Press, Row, Rows, Skeleton, T, c, radius, space, stack } from "@arena/ui-native";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { useEarnings } from "./data";

const noon = (ymd: string) => `${ymd}T11:00:00.000Z`;

export function Earnings() {
  const q = useEarnings();
  const [sel, setSel] = useState(showcase.TODAY);
  const header = <DugoutHeader pill title={en.merchant.earnings.title} />;
  const e = q.data;
  const empty = e && e.transactions.length === 0 && e.today.amount === 0;
  return (
    <DugoutScreen header={header}>
      {q.isPending ? (
        <View style={{ gap: space[3] }} aria-hidden>
          <Row style={{ gap: space[3] }}><Skeleton height={96} radius={radius.md} style={{ flex: 1 }} /><Skeleton height={96} radius={radius.md} style={{ flex: 1 }} /></Row>
          <Row style={{ gap: space[3] }}><Skeleton height={96} radius={radius.md} style={{ flex: 1 }} /><Skeleton height={96} radius={radius.md} style={{ flex: 1 }} /></Row>
          <Skeleton height={160} radius={radius.md} style={{ marginTop: space[5] }} />
        </View>
      ) : q.isError || !e ? (
        <EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors } | null)?.code ?? "server_error"]} action={en.actions.retry} onAction={() => void q.refetch()} />
      ) : empty ? (
        <EmptyState title={en.merchant.earnings.emptyTitle} body={en.merchant.earnings.emptyBody} />
      ) : (
        <View style={{ gap: stack.block }}>
          <View style={{ gap: space[3] }}>
            <Row style={{ gap: space[3] }}>
              <KpiTile label={en.merchant.earnings.today} value={naira(e.today.amount)} />
              <KpiTile label={en.merchant.earnings.week} value={naira(e.week.amount)} />
            </Row>
            <Row style={{ gap: space[3] }}>
              <KpiTile label={en.merchant.earnings.pending} value={naira(e.pendingPayout.amount)} />
              <KpiTile label={en.merchant.earnings.paidOut} value={naira(e.paidOut.amount)} />
            </Row>
          </View>

          <View style={{ gap: space[4] }}>
            <T v="label" tone="secondary">{en.merchant.earnings.chart}</T>
            <DayBars label={en.merchant.earnings.chart} selected={sel} onSelect={setSel}
              days={e.days.map((d) => ({ key: d.date, label: d.date === showcase.TODAY ? en.book.today : (day(noon(d.date)).split(" ")[0] ?? ""), value: d.amount.amount, text: naira(d.amount.amount) }))} />
          </View>

          <View style={{ gap: space[3] }}>
            <T v="titleM">{en.merchant.earnings.transactions}</T>
            <Rows>
              {e.transactions.map((t) => <TxRow key={t.id} t={t} />)}
            </Rows>
          </View>

          <Press onPress={() => void Linking.openURL("https://arena.ng/owner")} accessibilityRole="link" style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
            <T v="body" style={{ flex: 1 }}>{en.merchant.earnings.web}</T>
            <Icon name="chevron" size={20} color={c.text.tertiary} />
          </Press>
        </View>
      )}
    </DugoutScreen>
  );
}

function TxRow({ t }: { t: Transaction }) {
  const sub = t.status === "paid" ? en.merchant.earnings.net(naira(t.net.amount)) : en.merchant.earnings.status[t.status];
  return (
    <Row style={{ paddingVertical: space[4], gap: space[4], alignItems: "flex-start" }} accessibilityLabel={`${t.player}, ${t.arenaName}, ${naira(t.gross.amount)}, ${sub}`}>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong" numberOfLines={1}>{t.player}</T>
        <T v="caption" tone="secondary" numberOfLines={1}>{t.arenaName} · {day(t.at)} · {clock(t.at)} · {en.source[t.source]}</T>
      </View>
      <View style={{ alignItems: "flex-end", gap: stack.pair }}>
        <T v="bodyStrong" tone={t.status === "refunded" ? "secondary" : "primary"} style={{ fontVariant: ["tabular-nums"] }}>{naira(t.gross.amount)}</T>
        <T v="caption" tone={t.status === "pending" ? "warning" : "secondary"} style={{ fontVariant: ["tabular-nums"] }}>{sub}</T>
      </View>
    </Row>
  );
}
