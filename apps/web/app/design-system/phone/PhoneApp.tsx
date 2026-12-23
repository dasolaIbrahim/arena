"use client";
import { useEffect, useRef, useState } from "react";
import { AppBar, Pane, useSubPage } from "../AppPage";
import s from "../ds.module.css";

// The phone Kitchen Sink's sections (apps/mobile/src/dev/KitchenSink.tsx, PHONE_SECTIONS), in its order.
const ITEMS = [
  { id: "icons", label: "Icons" }, { id: "buttons", label: "Buttons" }, { id: "inputs", label: "Inputs" }, { id: "choices", label: "Choices" },
  { id: "status", label: "Status" }, { id: "empty", label: "Empty states" }, { id: "arenas", label: "Arenas" }, { id: "sponsored", label: "Sponsored" },
  { id: "booking", label: "Booking" }, { id: "tickets", label: "Tickets" }, { id: "chrome", label: "Chrome" },
  { id: "notifications", label: "Notifications" }, { id: "owner", label: "Owner" }, { id: "community", label: "Tournaments" },
  { id: "game", label: "Progress" }, { id: "signin", label: "Sign-in" }, { id: "referral", label: "Referrals" }, { id: "teams", label: "Teams" }, { id: "playercard", label: "Player card" }, { id: "share", label: "Sharing" },
] as const;

/** The phone runs once; the tabs tell it which section to show (postMessage), so switching never reloads it. */
export function PhoneApp({ base }: { base: string }) {
  const [active, choose, ready] = useSubPage(ITEMS);
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string>();
  // The phone loads once, on the section the URL asks for; after that the tabs talk to it.
  useEffect(() => {
    if (ready && !src) setSrc(`${base}kitchen-sink?section=${active}`);
  }, [active, base, ready, src]);
  const tell = (section: string) => frame.current?.contentWindow?.postMessage({ type: "arena-ks-section", section }, "*");
  useEffect(() => {
    tell(active);
  }, [active]);
  // The phone says when its code is running, so a section chosen before that still lands.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === "arena-ks-ready") tell(active);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [active]);

  return (
    <>
      <AppBar title="Phone components" items={ITEMS} active={active} onChoose={choose} />
      <Pane active="phone">
        <div className={s.phoneWrap}>
          <div className={s.frame}>
            {src && (
              <iframe ref={frame} src={src} title="ARENA phone components" />
            )}
          </div>
          <section className={s.block} aria-labelledby="how">
            <h2 id="how" className="t-title-m">How to use it</h2>
            <ol className={`t-body ${s.steps}`}>
              <li>Pick a group in the bar above; the phone shows it in every state.</li>
              <li>Tap, type and drag: buttons press, sheets drag and settle, fields check what you type.</li>
              <li>On a phone, open it full screen for the real feel.</li>
            </ol>
            <p className="t-body">
              <a href={base} target="_blank" rel="noreferrer" className={s.inline}>Open full screen</a>
            </p>
            <p className={`t-caption ${s.muted} ${s.measure}`}>
              Blur and haptics differ on a real device: glass is lighter in the browser and nothing vibrates. Fonts, spacing and motion are the same.
            </p>
          </section>
        </div>
      </Pane>
    </>
  );
}
