"use client";
// Push notifications (owner, 23 Dec 2026, the /push prototype): one banner as a system draws it, and the lock screen it lands on.
// The parts are @arena/ui-web's PushBanner and LockScreen; the alerts are the page's own (features/push/alerts.ts).
import { useRef, useState } from "react";
import { en } from "@arena/copy";
import { dateLong } from "@arena/format";
import { showcase } from "@arena/mocks";
import { Button, LockScreen, PushBanner, type PushItem } from "@arena/ui-web";
import { bannerOf, buildAlerts } from "@/features/push/alerts";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const P = en.pushPage;
const ALERTS = buildAlerts();
const get = (id: string) => bannerOf(ALERTS.find((a) => a.id === id)!);
const STAGE = ["p-bookings", "p-checkin", "p-live", "o-booking", "o-payout"];

/** The lock screen with a Send that plays the entrance: a new banner slides in over 400 ms while the stack makes room. */
function Lock() {
  const [items, setItems] = useState<PushItem[]>([]);
  const n = useRef(0);
  const send = () => {
    const i = n.current++;
    setItems((cur) => [{ id: `${STAGE[i % STAGE.length]}-${i}`, ...get(STAGE[i % STAGE.length]!) }, ...cur].slice(0, 5));
  };
  return (
    <div className={s.col}>
      <div className={s.row}>
        <Button variant="secondary" size="m" onClick={send}>{P.send}</Button>
        <Button variant="ghost" size="m" onClick={() => setItems([])}>{P.clear}</Button>
      </div>
      <LockScreen label={P.lock.label} date={dateLong(showcase.NOW)} time={P.lock.time} items={items} empty={P.lock.empty} />
    </div>
  );
}

export function PushKit() {
  return (
    <Section id="push" title="Push notifications" note="Alerts as a system banner on a lock screen: a solid raised surface, the Live Pin, a bold title, a line or two, a row of actions">
      <div className={s.specs}>
        <Spec label="Banner · app icon · name · time · bold title · one or two lines">
          <div className={s.col}>
            <PushBanner {...get("o-review")} />
          </div>
        </Spec>
        <Spec label="Banner · a status is its symbol and its word · booked · closed">
          <div className={s.col}>
            <PushBanner {...get("o-booking")} />
            <PushBanner {...get("o-cancel")} />
          </div>
        </Spec>
        <Spec label="Banner · action row · a tap opens the link in a new tab">
          <div className={s.col}>
            <PushBanner {...get("p-checkin")} />
            <PushBanner {...get("p-bookings")} />
          </div>
        </Spec>
        <Spec label="Lock screen · at the phone's real size · slide and fade in over 400 ms, fade only with reduced motion" wide>
          <Lock />
        </Spec>
      </div>
    </Section>
  );
}
