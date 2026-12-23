"use client";
// The owners' walkthrough stage (owner, 23 Dec 2026, 02:24): ONE stage that every scene transforms, never four screens.
// Real ui-web pieces on flat Night: the arena card with its mock photo, the Live Pin with its status badge going
// Available → Booked → Live, booking rows that fill a day, and the money in naira: Held → Next payout → Paid.
//   0 List your arena   the card rises, the pin lands: Available, live the moment it's published
//   1 Get booked online the card lifts away, four bookings fill the day, the pin turns Booked
//   2 Paid every day    the bookings fold into the money: Held, then Next payout, then Paid
//   3 Run your day      today's games come in, and the pin goes Live
// Which scene is on is one attribute (data-scene); every element's place in every scene is in walkthrough.module.css, on
// transform and opacity only. `still` jumps without moving (the kit's previews, reduced motion). Hidden from screen readers:
// the scene's own line says it all.
import type { CSSProperties } from "react";
import { PinMark, type Status } from "@arena/brand";
import { en } from "@arena/copy";
import { arenaName, naira } from "@arena/format";
import { ArenaCard, Icon, StatusBadge, cx } from "@arena/ui-web";
import { DAY_ROWS, MONEY, TODAY_ROWS, WALK_ARENA } from "./walk-data";
import s from "./walkthrough.module.css";

const T = en.merchantWeb.ownerStartDesk.walkthrough.stage;
const HEAD_STATUS: readonly { key: "a" | "b" | "l"; status: Status }[] = [
  { key: "a", status: "available" },
  { key: "b", status: "booked" },
  { key: "l", status: "live" },
];

export function WalkStage({ scene, still }: { scene: number | null; still?: boolean }) {
  return (
    <div className={s.stage} data-scene={scene ?? "idle"} data-still={still || undefined} aria-hidden="true">
      <div className={s.col}>
        <div className={s.head}>
          <div className={s.pinbox}>
            {HEAD_STATUS.map(({ key, status }) => (
              <span key={key} className={cx(s.stack, s[`p_${key}`])}><PinMark size={44} status={status} pulse={status === "live"} /></span>
            ))}
          </div>
          <div className={s.headText}>
            <div className={s.cell}>
              <span className={cx("t-body-strong", s.stack, s.n1)}><Icon name="check" size={16} />{T.published}</span>
              <span className={cx("t-body-strong", s.stack, s.n2)}>{arenaName(WALK_ARENA)}</span>
            </div>
            <div className={s.cell}>
              {HEAD_STATUS.map(({ key, status }) => (
                <span key={key} className={cx(s.stack, s[`l_${key}`])}><StatusBadge status={status} /></span>
              ))}
            </div>
          </div>
        </div>

        <div className={s.card}><ArenaCard arena={WALK_ARENA} priority /></div>

        <div className={cx(s.list, s.day)}>
          {DAY_ROWS.map((r, i) => (
            <div key={r.id} className={s.row} style={{ "--i": i } as CSSProperties}>
              <span className={cx("t-label", s.hour)}>{r.hour}</span>
              <span className={s.who}>
                <span className="t-body-strong">{T.who[i]}</span>
                <span className={cx("t-caption", s.sub)}>{T.paid(naira(r.kobo))}</span>
              </span>
              <StatusBadge status="booked" />
            </div>
          ))}
        </div>

        <div className={cx(s.list, s.money)}>
          {([
            { k: "held", icon: "clock", ...T.held, kobo: MONEY.held },
            { k: "next", icon: "calendar", ...T.next, kobo: MONEY.next },
            { k: "paid", icon: "check", ...T.paidOut, kobo: MONEY.paid },
          ] as const).map((f, i) => (
            <div key={f.k} className={cx(s.fig, f.k === "paid" && s.figPaid)} style={{ "--i": i } as CSSProperties}>
              <span className={s.mark}><Icon name={f.icon} size={16} /></span>
              <span className={s.figText}>
                <span className="t-label">{f.label}</span>
                <span className={cx("t-caption", s.sub)}>{f.line}</span>
              </span>
              <span className={cx("t-title-m", "tnum")}>{naira(f.kobo)}</span>
            </div>
          ))}
        </div>

        <div className={cx(s.list, s.today)}>
          {TODAY_ROWS.map((r, i) => (
            <div key={r.id} className={s.row} style={{ "--i": i } as CSSProperties}>
              <span className={cx("t-label", s.hour)}>{r.hour}</span>
              <span className={s.who}>
                <span className="t-body-strong">{T.today[i]?.name}</span>
                <span className={cx("t-caption", s.sub)}>{T.today[i]?.line}</span>
              </span>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
