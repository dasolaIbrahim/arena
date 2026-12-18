import { useState } from "react";
import { en } from "@arena/copy";
import { arenaName, clock, naira } from "@arena/format";
import { ArenaLanes, Button, DataTable, KpiTile, ModePill, ModeSwitch, StatusBadge, type Column, type LaneBooking } from "@arena/ui-web";
import { A, BOOKINGS, TODAY, at } from "./data";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const PITCHES = [{ id: "a", name: "Pitch A" }, { id: "b", name: "Pitch B" }, { id: "c", name: "Pitch C" }, { id: "d", name: "Pitch D" }];
const LANE: LaneBooking[] = [
  { id: "1", arenaId: "a", start: at(TODAY, "07:00"), end: at(TODAY, "08:00"), source: "online", label: "Tobi A." },
  { id: "2", arenaId: "a", start: at(TODAY, "17:00"), end: at(TODAY, "18:30"), source: "online", label: "Yaba Ballers", live: true },
  { id: "3", arenaId: "b", start: at(TODAY, "09:00"), end: at(TODAY, "10:00"), source: "walk_in", label: "Walk-in" },
  { id: "4", arenaId: "b", start: at(TODAY, "18:00"), end: at(TODAY, "20:00"), source: "payment_link", label: "Lekki FC" },
  { id: "5", arenaId: "c", start: at(TODAY, "06:00"), end: at(TODAY, "07:00"), source: "offline", label: "Coach Seyi" },
  { id: "6", arenaId: "d", start: at(TODAY, "19:00"), end: at(TODAY, "20:00"), source: "online", label: "Kemi B." },
];

type Row = (typeof BOOKINGS)[number];
const COLS: Column<Row>[] = [
  { key: "arena", label: "Arena", render: (b) => arenaName(b.arena), sort: (a, b) => arenaName(a.arena).localeCompare(arenaName(b.arena)) },
  { key: "time", label: "Time", render: (b) => `${clock(b.start)} to ${clock(b.end)}`, sort: (a, b) => a.start.localeCompare(b.start) },
  { key: "status", label: "Status", render: (b) => <StatusBadge status={b.status === "cancelled" ? "closed" : "booked"}>{en.bookingStatus[b.status]}</StatusBadge> },
  { key: "total", label: "Total", align: "end", render: (b) => naira(b.price.total.amount), sort: (a, b) => a.price.total.amount - b.price.total.amount },
];

export function Owner() {
  const [mode, setMode] = useState<"player" | "merchant">("merchant");
  return (
    <Section id="owner" title="Owner" note="The Dugout: dark-green chrome, the mode pill, the arenas side by side">
      <div className={s.specs}>
        <Spec label="Mode pill on the Dugout chrome · mode switch">
          <div className={s.dugout}><ModePill arena="Legends Court" onPress={() => {}} /></div>
          <div className={s.col}><ModeSwitch mode={mode} onChange={setMode} /></div>
        </Spec>
        <Spec label="KPI tiles (web)" wide>
          <div className={s.kpis}>
            <KpiTile label="Takings this week" value="₦486,500" delta="+12% on last week" trend="up" series={[30, 42, 38, 51, 47, 62, 70]} />
            <KpiTile label="Hours booked" value="41" delta="-3 on last week" trend="down" series={[9, 7, 8, 6, 5, 7, 6]} />
            <KpiTile label="No-shows" value="1" delta="Same as last week" series={[1, 0, 1, 0, 0, 1, 0]} />
          </div>
        </Spec>
        <Spec label="Arena lanes · sticky headers · now line · source in words" wide>
          <div className={s.col}><ArenaLanes arenas={PITCHES} from={6} till={23} bookings={LANE} now={at(TODAY, "17:20")} /></div>
        </Spec>
        <Spec label="Data table · sortable · bulk select · arrow keys move the focus row" wide>
          <div className={s.col}>
            <DataTable label="Bookings" columns={COLS} rows={BOOKINGS} getId={(b) => b.code} getName={(b) => b.code} selectable actions={() => <Button variant="ghost" size="s">Open</Button>} />
            <DataTable label="Bookings, dense" density="dense" columns={COLS} rows={BOOKINGS} getId={(b) => b.code} getName={(b) => b.code} />
          </div>
        </Spec>
      </div>
    </Section>
  );
}
