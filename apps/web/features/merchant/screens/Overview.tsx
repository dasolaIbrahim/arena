"use client";
// W01 Overview: the KPI row with sparklines, Today's lanes, the needs-you column, upcoming tournaments. A new owner sees
// the setup list instead, with real progress (../data-start.ts): an owner fresh from the start (/m/start) until every
// step is done or they hide it, and an account with no arenas. Steps are done or to do; nothing waits for review (owner,
// 22 Dec 2026, 13:33). The "Signed in, a few past games" scenario shows the full demo dashboard either way.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { en } from "@arena/copy";
import { clock, day, hour, naira } from "@arena/format";
import type { OwnerTournament } from "@arena/mocks";
import { ArenaLanes, Button, Icon, KpiTile, Skeleton, cx } from "@arena/ui-web";
import { TODAY, bookingState, confirmArrival, markPaid, releaseBooking, resendPaymentLink, undoAction, useDay, useNeedsYou, useOverview, useOwner, useOwnerAction, useOwnerTournaments, type Need } from "../data";
import { firstHour, toLaneBookings } from "../lanes";
import { dismissSetup, restoreSetup, useSetup } from "../data-start";
import { PageHead, Panel, QueryState, SectionHead, pct, signed } from "../shared";
import { SetupList } from "../start/parts";
import { useMerchantNow, useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./overview.module.css";

const W = en.merchantWeb;
const firstName = (n: string) => n.split(" ")[0] ?? n;

export function Overview() {
  const now = useMerchantNow();
  const ui = useMerchantUi();
  const owner = useOwner();
  const today = useDay(TODAY);
  const ov = useOverview();
  const setup = useSetup();

  const arenasAll = owner.data?.arenas ?? [];
  const arenas = ui.arenaId ? arenasAll.filter((a) => a.id === ui.arenaId) : arenasAll;
  const bookings = (today.data?.bookings ?? []).filter((b) => !ui.arenaId || b.arena.id === ui.arenaId);
  const states = bookings.map((b) => bookingState(b, now));
  const live = states.filter((x) => x === "live").length;
  const counted = states.filter((x) => x !== "cancelled").length;

  return (
    <QueryState q={owner} skeleton={<OverviewSkeleton />} isEmpty={(o) => o.arenas.length === 0 || setup.on} empty={<Setup name={owner.data ? firstName(owner.data.name) : ""} />}>
      {(o) => (
        <div className={s.page}>
          <PageHead title={W.overview.greeting(new Date(now).getHours(), firstName(o.name))} line={today.data ? W.overview.line(arenas.length, counted, live) : <Skeleton width={280} height={20} />} />

          <section className={s.kpis} aria-label={W.overview.title}>
            {ov.data ? (
              <>
                <KpiTile label={W.overview.kpi.bookings} value={String(ov.data.bookingsToday.value)} delta={W.overview.onLastWeek(signed(ov.data.bookingsToday.delta))} trend={trend(ov.data.bookingsToday.delta)} series={ov.data.bookingsToday.series} />
                <KpiTile label={W.overview.kpi.fill} value={pct(ov.data.fill.value)} delta={W.overview.onLastWeek(signed(Math.round(ov.data.fill.delta * 100), " pts"))} trend={trend(ov.data.fill.delta)} series={ov.data.fill.series} />
                <KpiTile label={W.overview.kpi.earnings} value={naira(ov.data.earnings.value.amount)} delta={W.overview.onLastWeek(signed(ov.data.earnings.deltaPct, "%"))} trend={trend(ov.data.earnings.deltaPct)} series={ov.data.earnings.series} />
                <KpiTile label={W.overview.kpi.noShow} value={pct(ov.data.noShow.value)} delta={W.overview.onLastWeek(signed(Math.round(ov.data.noShow.delta * 100), " pts"))} trend={trend(-ov.data.noShow.delta)} series={ov.data.noShow.series} />
              </>
            ) : (
              Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={148} radius="var(--radius-lg)" />)
            )}
          </section>

          <div className={s.columns}>
            <Panel pad={false} className={s.todayPanel}>
              <div className={s.panelHead}>
                <SectionHead title={W.overview.today}>
                  <Link href="/m/bookings" className={cx("t-label", s.link)}>{W.overview.openCalendar}<Icon name="chevron" size={16} /></Link>
                </SectionHead>
              </div>
              <Today arenas={arenas} now={now} />
            </Panel>
            <Panel className={s.needsPanel}>
              <SectionHead title={W.overview.needsYou} />
              <NeedsYou now={now} />
            </Panel>
          </div>

          <Tournaments />
        </div>
      )}
    </QueryState>
  );
}

const trend = (d: number): "up" | "down" | "flat" => (d > 0 ? "up" : d < 0 ? "down" : "flat");

function Today({ arenas, now }: { arenas: ReadonlyArray<{ id: string; name: string }>; now: number }) {
  const today = useDay(TODAY);
  if (!today.data) return <div className={s.lanesSkeleton}><Skeleton height={320} radius="var(--radius-lg)" /></div>;
  const items = toLaneBookings(today.data.bookings, today.data.blocks, now).filter((b) => arenas.some((a) => a.id === b.arenaId));
  const from = Math.min(firstHour(items), Math.max(6, new Date(now + 36e5).getUTCHours() - 2));
  return (
    <div className={s.lanes}>
      <ArenaLanes compact arenas={arenas} from={from} till={23} bookings={items} now={new Date(now).toISOString()} label={W.bookings.lanesLabel} />
      <p className={cx("t-caption", sh.secondary, s.lanesNote)}>{W.overview.lanesNote(hour(`${from}:00`))}{items.length === 0 ? ` · ${W.bookings.noneToday}` : ""}</p>
    </div>
  );
}

function NeedsYou({ now }: { now: number }) {
  const ui = useMerchantUi();
  const router = useRouter();
  const needs = useNeedsYou(now);
  const release = useOwnerAction(releaseBooking, (r) => ui.showToast(W.bookings.released(r.arena.name), { undo: undoAction(releaseBooking, r.id, true) }));
  const arrive = useOwnerAction(confirmArrival, (r) => ui.showToast(W.bookings.arrived(r.player.name)));
  const paid = useOwnerAction(markPaid, (r) => ui.showToast(W.bookings.markedPaid(r.player.name), { undo: undoAction(markPaid, r.id, false) }));
  const link = useOwnerAction(resendPaymentLink, () => ui.showToast(en.merchant.booking.events.link_sent));
  if (!needs.data) return <div className={s.needsList}>{[0, 1, 2].map((i) => <Skeleton key={i} height={64} radius="var(--radius-md)" />)}</div>;
  if (needs.data.length === 0) {
    return (
      <p className={cx("t-body", sh.secondary, s.allGood)}><Icon name="check" size={20} />{W.overview.allGood}</p>
    );
  }
  const line = (n: Need) => {
    switch (n.kind) {
      case "release": return W.overview.alert.release(n.booking.arena.name, n.booking.player.name, clock(n.booking.start));
      case "unpaid": return W.overview.alert.unpaid(naira(n.booking.price.slot.amount), n.booking.player.name, n.booking.arena.name);
      case "link": return W.overview.alert.link(n.booking.player.name, naira(n.booking.price.slot.amount));
      case "reviews": return W.overview.alert.reviews(n.count);
      case "badge": return W.overview.alert.badge(n.days);
    }
  };
  const action = (n: Need) => {
    switch (n.kind) {
      case "release": return (
        <span className={s.needActions}>
          <Button variant="ghost" size="s" loading={arrive.isPending && arrive.variables?.[0] === n.booking.id} onClick={() => arrive.mutate([n.booking.id])}>{W.bookings.actions.arrived}</Button>
          <Button variant="secondary" size="s" loading={release.isPending && release.variables?.[0] === n.booking.id} onClick={() => release.mutate([n.booking.id])}>{W.overview.alertAction.release}</Button>
        </span>
      );
      case "unpaid": return <Button variant="secondary" size="s" loading={paid.isPending && paid.variables?.[0] === n.booking.id} onClick={() => paid.mutate([n.booking.id, true])}>{W.overview.alertAction.unpaid}</Button>;
      case "link": return <Button variant="secondary" size="s" loading={link.isPending && link.variables?.[0] === n.booking.id} onClick={() => link.mutate([n.booking.id])}>{W.overview.alertAction.link}</Button>;
      case "reviews": return <Button variant="secondary" size="s" onClick={() => router.push("/m/reviews")}>{W.overview.alertAction.reviews}</Button>;
      case "badge": return <Button variant="secondary" size="s" onClick={() => router.push("/m/badge")}>{W.overview.alertAction.badge}</Button>;
    }
  };
  const key = (n: Need) => ("booking" in n ? `${n.kind}_${n.booking.id}` : n.kind);
  return (
    <ul className={s.needsList}>
      {needs.data.map((n) => (
        <li key={key(n)} className={s.need}>
          <span className="t-body">{line(n)}</span>
          {action(n)}
        </li>
      ))}
    </ul>
  );
}

function Tournaments() {
  const q = useOwnerTournaments();
  const router = useRouter();
  return (
    <Panel pad={false} className={s.tournamentsPanel}>
      <div className={s.panelHead}>
        <SectionHead title={W.overview.tournaments}>
          <Button variant="ghost" size="s" icon="plus" onClick={() => router.push("/m/tournaments")}>{W.overview.newTournament}</Button>
        </SectionHead>
      </div>
      {!q.data ? (
        <div className={s.tourList}><Skeleton height={64} radius="var(--radius-md)" /></div>
      ) : q.data.length === 0 ? (
        <p className={cx("t-body", sh.secondary, s.tourEmpty)}>{W.overview.noTournaments}</p>
      ) : (
        <ul className={s.tourList}>
          {q.data.map((t) => <TournamentRow key={t.id} t={t} onOpen={() => router.push("/m/tournaments")} />)}
        </ul>
      )}
    </Panel>
  );
}

function TournamentRow({ t, onOpen }: { t: OwnerTournament; onOpen: () => void }) {
  return (
    <li>
      <button type="button" className={s.tourRow} onClick={onOpen}>
        <Icon name="tournaments" size={24} className={sh.secondary} />
        <span className={s.tourText}>
          <span className="t-body-strong">{t.name}</span>
          <span className={cx("t-caption", sh.secondary)}>{day(t.start)} to {day(t.end)} · {W.overview.teams(t.teamsTaken, t.teamsTotal)}</span>
        </span>
        <span className={cx("t-label", sh.secondary)}>{W.tournament.status[t.ownerStatus]}</span>
        <Icon name="chevron" size={20} className={sh.secondary} />
      </button>
    </li>
  );
}

/** A new owner: three steps with real progress (the account, the ID check, the first arena); each step still to do is
 * a link, and the first of them is the one main button. An owner fresh from the start can hide the list (with Undo). */
function Setup({ name }: { name: string }) {
  const ui = useMerchantUi();
  const now = useMerchantNow();
  const router = useRouter();
  const setup = useSetup();
  const S = W.ownerStartDesk.setup;
  const next = setup.next;
  const hide = () => { dismissSetup(); ui.showToast(S.hidden, { tone: "info", undo: restoreSetup }); };
  return (
    <div className={s.page}>
      <PageHead title={W.overview.greeting(new Date(now).getHours(), name)} line={S.body} />
      <Panel className={s.setup}>
        <SectionHead title={S.title}>
          <span className={s.setupHead}>
            <span className={cx("t-label", sh.secondary)}>{W.overview.setup.progress(setup.done, setup.rows.length)}</span>
            {setup.canHide && <Button variant="ghost" size="s" onClick={hide}>{S.hide}</Button>}
          </span>
        </SectionHead>
        <SetupList rows={setup.rows} />
        {next?.href && next.action && (
          <Button className={s.setupAction} variant="go" size="m" icon={next.key === "arena" ? "plus" : undefined} onClick={() => router.push(next.href!)}>{next.action}</Button>
        )}
      </Panel>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}>
        <Skeleton width={260} height={30} />
        <Skeleton width={340} height={20} />
      </div>
      <div className={s.kpis}>{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} height={148} radius="var(--radius-lg)" />)}</div>
      <div className={s.columns}>
        <Skeleton height={400} radius="var(--radius-lg)" />
        <Skeleton height={400} radius="var(--radius-lg)" />
      </div>
    </div>
  );
}
