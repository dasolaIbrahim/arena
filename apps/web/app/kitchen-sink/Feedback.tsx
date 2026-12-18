import { useState } from "react";
import type { Status } from "@arena/brand";
import { en } from "@arena/copy";
import { Banner, EmptyState, PolicyBadge, Rows, StatusBadge, Toast } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const ALL: Status[] = ["live", "available", "booked", "full", "ask", "closed"];
const WORDS: Record<Status, string> = { live: en.status.live(8), available: en.status.available, booked: en.status.booked, full: en.status.full, ask: en.status.ask, closed: en.status.closed };

export function Feedback() {
  const [toast, setToast] = useState(true);
  return (
    <Section id="status" title="Status and feedback" note="Every status is a symbol and words, never colour alone">
      <div className={s.specs}>
        <Spec label="Status · dot · compact" wide>
          {ALL.map((st) => <StatusBadge key={st} status={st} size="dot">{WORDS[st]}</StatusBadge>)}
          <span className={s.gap} />
          {ALL.map((st) => <StatusBadge key={st} status={st}>{WORDS[st]}</StatusBadge>)}
        </Spec>
        <Spec label="Status · full pill · inverse for photos" wide>
          {ALL.map((st) => <StatusBadge key={st} status={st} size="full">{WORDS[st]}</StatusBadge>)}
          <StatusBadge status="live" size="full" tone="inverse">{WORDS.live}</StatusBadge>
        </Spec>
        <Spec label="Policies" wide>
          <div className={s.col}>
            <Rows pad={16}>
              {(["flexible", "moderate", "strict"] as const).map((p) => <PolicyBadge key={p} name={en.policyName[p]} line={en.policy[p]} infoLabel="How refunds work" onInfo={() => {}} />)}
            </Rows>
          </div>
        </Spec>
        <Spec label="Banners" wide>
          <div className={s.col}>
            <Banner tone="offline" action={en.actions.retry} onAction={() => {}}>{en.offline.banner("6:12 pm")}</Banner>
            <Banner tone="warning">{en.strikes.count(1)}. {en.strikes.rule}</Banner>
            <Banner tone="info" onDismiss={() => {}} dismissLabel="Dismiss">{en.strikes.prepayUntil("15 Feb")}</Banner>
            <Banner tone="pending">Your NIN is being checked. It usually takes a few minutes.</Banner>
          </div>
        </Spec>
        <Spec label="Toasts · success · with Undo · error · info" wide>
          <div className={s.col}>
            <Toast static>{en.payment.booked}</Toast>
            {toast && <Toast static onUndo={() => setToast(false)} undoLabel={en.owner.undo}>{en.owner.markedPaid}</Toast>}
            <Toast tone="error" static>{en.payment.failed}</Toast>
            <Toast tone="info" static>{en.status.liveUntil("Pitch A", "8 pm")}</Toast>
          </div>
        </Spec>
        <Spec label="Empty state"><div className={s.col}><EmptyState title="No games yet" body={en.empty.bookings.replace("No games yet. ", "")} action={en.empty.bookingsAction} actionVariant="go" /></div></Spec>
        <Spec label="Empty state · no action"><div className={s.col}><EmptyState title="All caught up" body={en.empty.tournaments} /></div></Spec>
      </div>
    </Section>
  );
}
