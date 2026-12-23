// Referrals on the web (W17, owner 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the code panel on
// Night, the three figures, a status cell per stage (a symbol and a word), the history table with every stage (23 Dec,
// about 01:57: "show referal history in the refer screens") and its loading shape. The parts are the screen's own
// (features/merchant/screens/Referrals.tsx).
import { en } from "@arena/copy";
import { REFERRAL_STAGES } from "@arena/api";
import { OWNER_REFERRAL, OWNER_REFERRAL_HISTORY } from "@arena/mocks";
import { CodePanel, Figures, HistorySkeleton, ReferredTable, StatusCell } from "@/features/merchant/screens/Referrals";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const O = en.referral.owner;
// One entry per stage, in the order an owner moves through them, from the same fixtures the screen reads.
const STAGES = ["earned", "active", "joined", "invited", "expired"] as const;
const ROWS = STAGES.map((st) => OWNER_REFERRAL_HISTORY.find((e) => e.stage === st)!);

export function ReferralKit() {
  return (
    <Section id="referral" title="Referrals" note="An owner brings an owner: the code, the figures, where each one is">
      <div className={s.specs}>
        <Spec label="Code panel · Night · a long code sets smaller, never wraps">
          <div className={s.col}><CodePanel code={OWNER_REFERRAL.code} /></div>
        </Spec>
        <Spec label="Figures · the number over its label">
          <div className={s.col}>
            <Figures items={[{ value: String(OWNER_REFERRAL.invited), label: O.figures.referred }, { value: String(OWNER_REFERRAL.pending), label: O.figures.pending }, { value: String(OWNER_REFERRAL.freeDays), label: O.figures.freeDays }]} />
          </div>
        </Spec>
        <Spec label="Status · invited · signed up · arena live · earned · expired">
          <div className={s.col}>{REFERRAL_STAGES.map((k) => <StatusCell key={k} stage={k} />)}</div>
        </Spec>
        <Spec label="History · earned (30 free days) · arena live (on its way) · signed up · invited (masked contact, Remind) · expired · rows under 600 px" wide>
          <div className={s.col}><ReferredTable rows={ROWS} onRemind={() => {}} /></div>
        </Spec>
        <Spec label="History loading" wide>
          <div className={s.col}><HistorySkeleton /></div>
        </Spec>
      </div>
    </Section>
  );
}
