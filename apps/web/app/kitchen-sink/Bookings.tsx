import { useMemo, useState } from "react";
import type { Slot } from "@arena/api";
import { BookingCard, HoldTimer, MatchdayTicket, PriceBreakdown, SlotChip, SlotPicker, type TicketState } from "@arena/ui-web";
import { A, BOOKINGS, DAYS, NOW, PRICE, TODAY, TONIGHT, slotsFor } from "./data";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const STATES: TicketState[] = ["upcoming", "checkin", "live", "completed", "cancelled", "no_show"];
const SLOT_STATES: Array<Slot["state"] | "selected"> = ["free", "selected", "taken", "held_by_me", "live", "past"];

export function Bookings() {
  const [date, setDate] = useState(TODAY);
  const [duration, setDuration] = useState(60);
  const slots = useMemo(() => slotsFor(date, duration), [date, duration]);
  const [sel, setSel] = useState<Slot | undefined>(() => slotsFor(TODAY, 60).find((x) => x.start.includes("T18:00") || x.start.includes("T19:00")));
  const holdEnds = useMemo(() => new Date(Date.now() + 581_000).toISOString(), []);
  const holdLow = useMemo(() => new Date(Date.now() + 45_000).toISOString(), []);
  const sample = slotsFor(TODAY, 60).find((x) => x.state === "free")!;
  return (
    <Section id="booking" title="Booking" note="Pick a day, a length, an hour · the full price before you pay">
      <div className={s.phones}>
        <Spec label="Slot picker · today, now line at 5:20 pm · tap a taken hour">
          <div className={s.phone}>
            <SlotPicker days={DAYS} date={date} today={TODAY} onDate={setDate} duration={duration} onDuration={(m) => { setDuration(m); setSel(undefined); }} slots={slots} selected={sel} onSelect={setSel} now={NOW} />
          </div>
        </Spec>
        <Spec label="Price · hold timer">
          <div className={s.phone}>
            <PriceBreakdown price={PRICE} policy={A.live.cancellationPreset} paymentMode={A.live.paymentMode} />
            <HoldTimer expiresAt={holdEnds} />
            <HoldTimer expiresAt={holdLow} />
          </div>
        </Spec>
        <Spec label="Bookings list">
          <div className={s.phone}>{BOOKINGS.map((b) => <BookingCard key={b.code} booking={b} onOpen={() => {}} />)}</div>
        </Spec>
      </div>
      <div className={s.specs}>
        <Spec label="Slot chip states · free · selected · taken · held by you · live · past" wide>
          {SLOT_STATES.map((st) => <SlotChip key={st} slot={sample} state={st} onPress={() => {}} />)}
        </Spec>
      </div>
      <div className={s.phones}>
        {STATES.map((st) => (
          <Spec key={st} label={`Ticket · ${st.replace("_", "-")}`}>
            <div className={s.phone}><MatchdayTicket booking={TONIGHT} state={st} onCheckIn={() => {}} onDispute={() => {}} /></div>
          </Spec>
        ))}
      </div>
    </Section>
  );
}
