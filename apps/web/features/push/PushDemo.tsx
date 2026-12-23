"use client";
// The push notification prototype (owner, 23 Dec 2026): a phone on a lock screen, and beside it every alert by audience, each
// with a Send that drops it onto the phone. Tapping a banner opens its deep link in the phone prototype (/phone) in a new tab.
import { useRef, useState } from "react";
import Link from "next/link";
import { en } from "@arena/copy";
import { Button, Icon, LockScreen, Rows, type PushItem } from "@arena/ui-web";
import { bannerOf, type Audience, type PushAlert } from "./alerts";
import s from "./push.module.css";

const P = en.pushPage;
/** The lock screen holds what fits; an older alert slides off the bottom. */
const MAX = 5;

function Group({ id, title, note, alerts, onSend }: { id: Audience; title: string; note: string; alerts: PushAlert[]; onSend: (a: PushAlert) => void }) {
  return (
    <section className={s.group} aria-labelledby={`push-${id}`}>
      <header className={s.groupHead}>
        <h2 id={`push-${id}`} className={s.groupTitle}>{title}</h2>
        <p className={s.note}>{note}</p>
      </header>
      <Rows pad={16}>
        {alerts.map((a) => (
          <div key={a.id} className={s.row}>
            <div className={s.what}>
              <span className={s.label}>{a.label}</span>
              <span className={s.line}>{a.line}</span>
              {a.off && (
                <span className={s.off}>
                  <Icon name="minus" size={16} />
                  {P.offByDefault}
                </span>
              )}
            </div>
            <Button variant="secondary" size="m" aria-label={P.sendAlert(a.label)} onClick={() => onSend(a)}>{P.send}</Button>
          </div>
        ))}
      </Rows>
    </section>
  );
}

export function PushDemo({ alerts, date }: { alerts: PushAlert[]; date: string }) {
  const [sent, setSent] = useState<{ n: number; alert: PushAlert }[]>([]);
  const count = useRef(0);

  // One notification per event: sending an alert again brings it back to the top instead of stacking a twin.
  const send = (alert: PushAlert) => {
    const n = ++count.current;
    setSent((cur) => [{ n, alert }, ...cur.filter((x) => x.alert.id !== alert.id)].slice(0, MAX));
  };

  const items: PushItem[] = sent.map(({ n, alert }) => ({ id: `${alert.id}-${n}`, ...bannerOf(alert) }));

  return (
    <main className={s.page}>
      <div className={s.grid}>
        <header className={s.head}>
          <Link href="/hub/" className={s.back}>‹ {P.back}</Link>
          <h1 className={s.title}>{P.title}</h1>
          <p className={s.lede}>{P.line}</p>
        </header>

        <div className={s.phone}>
          <div className={s.bar}>
            <Button variant="ghost" size="m" onClick={() => setSent([])}>{P.clear}</Button>
          </div>
          <LockScreen label={P.lock.label} date={date} time={P.lock.time} items={items} empty={P.lock.empty} />
        </div>

        <div className={s.lists}>
          <Group id="players" title={P.players.title} note={P.players.note} alerts={alerts.filter((a) => a.audience === "players")} onSend={send} />
          <Group id="owners" title={P.owners.title} note={P.owners.note} alerts={alerts.filter((a) => a.audience === "owners")} onSend={send} />
        </div>
      </div>
    </main>
  );
}
