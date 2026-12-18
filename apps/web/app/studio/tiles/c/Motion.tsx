import { PinMark, STATUS_LABEL } from "@arena/brand";
import { hour, naira } from "@arena/format";
import type { TileData } from "../data";
import { StatusPill } from "../../_shared/StatusPill";
import { Icon, type IconName } from "./icons";
import { TABS } from "./chrome";
import s from "./tile.module.css";

const TAB_ICON: IconName[] = ["home", "explore", "bookings", "live"];

/**
 * The motion sample, three ideas on one Night stage, all on the one easing and looping every 3 s:
 * the dot coming on (brand.css pulse) · slot select (7 pm fills, 8 pm extends the pill, the price rolls 0 → 12,500) · the dock lens sliding Home → Explore.
 * Transform and opacity only. Under reduced motion each demo rests in its end state.
 */
export function Motion({ data }: { data: TileData }) {
  const a = data.arena;
  const demo = data.slots.filter((x) => x.start >= "18:00" && x.start <= "21:00");
  return (
    <section className={`${s.panel} ${s.night} ${s.stage}`} aria-label="Motion">
      <div className={s.pulseRow}>
        <PinMark status="live" size={40} pulse title="Live" />
        <StatusPill status="live" size="s" pulse>
          {STATUS_LABEL.live} · {a.playing} playing
        </StatusPill>
      </div>

      <div className={s.demoLane} aria-label="Slot select">
        <span className={s.demoPill} aria-hidden="true">
          <span className={s.pillCap} />
          <span className={s.pillMid} />
          <span className={`${s.pillCap} ${s.pillCapR}`} />
        </span>
        {demo.map((sl) => {
          const picked = sl.start === "19:00" || sl.start === "20:00";
          return (
            <span key={sl.start} className={`t-button tnum ${s.chip} ${picked ? s.demoChip : s.chipMutedNight}`} data-beat={sl.start === "19:00" ? "first" : sl.start === "20:00" ? "second" : undefined}>
              {picked ? (
                <>
                  <span className={s.lblOff}>{hour(sl.start)}</span>
                  <span className={s.lblOn}>{hour(sl.start)}</span>
                </>
              ) : (
                hour(sl.start)
              )}
            </span>
          );
        })}
      </div>
      {/* The total on its own line, so the lane never squeezes it. Before a pick it reads "–", never ₦0. */}
      <div className={s.priceRow}>
        <span className={`t-body ${s.muted}`}>7 pm to 8 pm</span>
        <span className={`t-score-m ${s.price}`} aria-label={naira(a.priceFromKobo)}>
          <span className={s.priceRoll}>
            <span>–</span>
            <span>{naira(a.priceFromKobo)}</span>
          </span>
        </span>
      </div>

      <div className={`${s.glass} ${s.miniDock}`} aria-label="Tab bar lens">
        <span className={`${s.lens} ${s.lensDemo}`} aria-hidden="true" />
        {TABS.map((t, i) => (
          <span key={t} className={`${s.tab} ${i <= 1 ? s.tabDemo : ""}`} data-tab={i} aria-label={t}>
            <Icon name={TAB_ICON[i] ?? "home"} />
          </span>
        ))}
      </div>
    </section>
  );
}
