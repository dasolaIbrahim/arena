"use client";
// The Admin console's parts (Phase 9, 22 Dec 2026): a status mark (symbol + word), the decision line, key caps, the
// reason dialog every decision goes through, and the dispute map drawn in the app's map style. The parts are the
// console's own (features/admin/shared.tsx, screens/DisputeMap.tsx).
import { useState } from "react";
import { ADMIN_VENUES, DISPUTES } from "@arena/mocks";
import { Button } from "@arena/ui-web";
import { DisputeMap } from "@/features/admin/screens/DisputeMap";
import { ActivityLine, Figures, Kbd, Mark, ReasonDialog } from "@/features/admin/shared";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const CASE = DISPUTES[0]!;
const AT = CASE.openedAt;

export function AdminKit() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <Section id="admin" title="Admin console" note="Keyboard-first tools for the ARENA team: every status a symbol and a word, every decision stamped">
      <div className={s.specs}>
        <Spec label="Status mark · up · slow · down · quiet">
          <div className={s.col}>
            <Mark icon="check" tone="ok">Up</Mark>
            <Mark icon="alert" tone="warn">Slow</Mark>
            <Mark icon="close" tone="bad">Down</Mark>
            <Mark icon="clock" tone="quiet">Pending</Mark>
          </div>
        </Spec>
        <Spec label="Decision line · who and when, on every action">
          <div className={s.col}>
            <ActivityLine what="deleted" decision={{ by: "Ada", at: AT }} />
            <ActivityLine what="removed" decision={{ by: "Kemi", at: AT }} subject="D-1037 · Dayo Ola" />
            <ActivityLine what="refunded" decision={{ by: "Femi", at: AT }} subject="PSK-4K2M9A" />
          </div>
        </Spec>
        <Spec label="Key caps · j k move · a r e act · ⌘K search">
          <div className={s.row}>
            <Kbd>j</Kbd><Kbd>k</Kbd><Kbd>a</Kbd><Kbd>r</Kbd><Kbd>e</Kbd><Kbd>x</Kbd><Kbd>⌘K</Kbd><Kbd>?</Kbd>
          </div>
        </Spec>
        <Spec label="Figures · the player's standing in a case">
          <div className={s.col}>
            <Figures items={[{ value: "23", label: "Games" }, { value: "91%", label: "On time" }, { value: "1", label: "Strikes in 30 days" }, { value: "0", label: "Disputes before" }]} />
          </div>
        </Spec>
        <Spec label="Reason dialog · preset reasons (1 to 9) · note · ⌘↵ confirms">
          <div className={s.col}>
            <Button variant="danger" size="m" onClick={() => setOpen(true)}>Delete this?</Button>
            {picked && <span className="t-caption">Last reason: {picked}</span>}
          </div>
        </Spec>
        <Spec label="Dispute map · Black ground · streets in line.default · the venue's pin · Signal dots · 200 m ring" wide>
          <div className={s.col}>
            <DisputeMap venue={ADMIN_VENUES.legends} points={CASE.checkIns} sport="football5" />
          </div>
        </Spec>
      </div>
      <ReasonDialog
        open={open}
        title="Delete this?"
        line="It comes down at once. The player is told why."
        reasons={{ nudity: "Nudity", harassment: "Harassment or threats", spam: "Spam or ads", other: "Something else" }}
        confirm="Delete"
        tone="danger"
        onClose={() => setOpen(false)}
        onConfirm={(reason) => { setPicked(reason ?? "none"); setOpen(false); }}
      />
    </Section>
  );
}
