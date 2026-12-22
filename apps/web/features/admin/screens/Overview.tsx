"use client";
// A02 Overview: the queues with their counts (tiles that open them), bookings today, payment alerts, service health as a
// symbol and a word per service, and what the team decided today. Two scenarios: admin_quiet (every queue clear) and
// admin_incident (Paystack webhooks down, realtime behind).
import Link from "next/link";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { clock, day } from "@arena/format";
import type { HealthRow } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { useAdminOverview, type Activity } from "../data";
import { ActivityLine, Mark, PageHead, PageSkeleton, Panel, QueryState, SectionHead, ago, useAdminNow, type MarkTone } from "../shared";
import sh from "../shared.module.css";
import s from "./overview.module.css";

const A = en.admin;
const HEALTH: Record<HealthRow["status"], { icon: IconName; tone: MarkTone }> = { ok: { icon: "check", tone: "ok" }, degraded: { icon: "alert", tone: "warn" }, down: { icon: "close", tone: "bad" } };
const PAGE: Record<Activity["kind"], string> = { moderation: "/admin/moderation", dispute: "/admin/disputes", transaction: "/admin/payments", person: "/admin/people" };
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export function Overview() {
  const now = useAdminNow();
  const nowIso = new Date(now).toISOString();
  const q = useAdminOverview();
  return (
    <QueryState q={q} skeleton={<PageSkeleton tiles={4} rows={2} />}>
      {(o) => {
        const alerts = o.payments.failedWebhooks + o.payments.mismatches;
        return (
          <div className={s.page}>
            <PageHead title={A.overview.title} line={A.overview.line(day(nowIso), clock(nowIso))} />

            <section className={s.tiles} aria-label={A.overview.title}>
              <Tile href="/admin/moderation" label={A.overview.tiles.moderation} value={o.queues.moderation} line={o.queues.moderation ? A.overview.waiting : A.overview.allClear} meta={o.queues.oldestModeration ? A.overview.oldest(ago(o.queues.oldestModeration, now)) : undefined} tone={o.queues.moderation ? "plain" : "ok"} />
              <Tile href="/admin/disputes" label={A.overview.tiles.disputes} value={o.queues.disputes} line={o.queues.disputes ? A.overview.open : A.overview.allClear} meta={o.queues.oldestDispute ? A.overview.oldest(ago(o.queues.oldestDispute, now)) : undefined} tone={o.queues.disputes ? "plain" : "ok"} />
              <Tile href="/admin/reports" label={A.overview.tiles.bookings} value={o.bookingsToday.count} line={A.overview.liveNow(o.bookingsToday.live)} meta={A.overview.onYesterday(signed(o.bookingsToday.delta))} tone="plain" />
              <Tile href="/admin/payments" label={A.overview.tiles.payments} value={alerts} line={alerts ? A.overview.alerts(o.payments.failedWebhooks, o.payments.mismatches) : A.overview.allClear} tone={alerts ? "warn" : "ok"} />
            </section>

            <div className={s.columns}>
              <Panel label={A.overview.health}>
                <SectionHead title={A.overview.health}>
                  <span className={cx("t-caption", sh.secondary)}>{A.overview.healthLine(clock(o.health[0]?.checkedAt ?? nowIso))}</span>
                </SectionHead>
                <ul className={s.health}>
                  {o.health.map((h) => (
                    <li key={h.key} className={s.healthRow}>
                      <span className="t-body">{A.overview.service[h.key]}</span>
                      <span className={cx("t-caption", sh.secondary, s.healthDetail)}>{h.detail}</span>
                      <Mark icon={HEALTH[h.status].icon} tone={HEALTH[h.status].tone} strong>{A.overview.status[h.status]}</Mark>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel label={A.overview.recent}>
                <SectionHead title={A.overview.recent} />
                {o.recent.length === 0 ? (
                  <p className={cx("t-body", sh.secondary, s.empty)}>{A.overview.recentEmpty}</p>
                ) : (
                  <ul className={s.recent}>
                    {o.recent.map((a) => (
                      <li key={a.id}>
                        <Link href={PAGE[a.kind]} className={s.recentRow}>
                          <ActivityLine what={a.what} decision={{ by: a.by, at: a.at }} subject={a.subject} className={s.recentLine} />
                          <Icon name="chevron" size={16} className={s.chev} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        );
      }}
    </QueryState>
  );
}

/** A count that opens its queue: label, the number, one line under it. Quiet when there is nothing to do. */
function Tile({ href, label, value, line, meta, tone }: { href: string; label: string; value: number; line: string; meta?: string; tone: MarkTone }) {
  return (
    <Link href={href} className={s.tile} aria-label={A.overview.openTile(label)}>
      <span className={cx("t-caption", s.tileLabel)}>{label}</span>
      <span className={cx("t-score-l", s.tileValue, tone === "ok" && s.tileQuiet)}>{value}</span>
      <span className={cx("t-body", s.tileLine)}>
        {tone !== "plain" && <Icon name={tone === "ok" ? "check" : "alert"} size={16} className={cx(s.tileIcon, s[`tileIcon_${tone}`])} />}
        {line}
      </span>
      {meta && <span className={cx("t-caption", s.tileMeta)}>{meta}</span>}
    </Link>
  );
}
