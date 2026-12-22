// Referrals on the web (W17, owner 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the code panel on
// Night, the three figures, a status cell per state (a symbol and a word), and the table of owners brought. The parts are
// the screen's own (features/merchant/screens/Referrals.tsx). Not registered yet: the lead wires it into sections.ts.
import { en } from "@arena/copy";
import { OWNER_REFERRAL, type ReferredOwner } from "@arena/mocks";
import { CodePanel, Figures, ReferredTable, StatusCell } from "@/features/merchant/screens/Referrals";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const O = en.referral.owner;
const at = OWNER_REFERRAL.referred[0]!.at;
const ROWS: ReferredOwner[] = [
  { id: "k1", name: "Kola Bankole", arena: "Bankole Arena, Ojodu", status: "first_booking", at },
  { id: "k2", name: "Tunde Lawal", arena: "Lawal Pitch, Isolo", status: "live", at },
  { id: "k3", name: "Ngozi Eze", arena: "Eze Courts, Ajah", status: "signed_up", at },
];

export function ReferralKit() {
  return (
    <Section id="referral" title="Referrals" note="An owner brings an owner: the code, the figures, where each one is">
      <div className={s.specs}>
        <Spec label="Code panel · Night · a long code sets smaller, never wraps">
          <div className={s.col}><CodePanel code={OWNER_REFERRAL.code} /></div>
        </Spec>
        <Spec label="Figures · the number over its label">
          <div className={s.col}>
            <Figures items={[{ value: "2", label: O.figures.referred }, { value: "1", label: O.figures.live }, { value: "30", label: O.figures.freeDays }]} />
          </div>
        </Spec>
        <Spec label="Status · signed up · arena live · first booking">
          <div className={s.col}>{(["signed_up", "live", "first_booking"] as const).map((k) => <StatusCell key={k} status={k} />)}</div>
        </Spec>
        <Spec label="Owners brought · a table, rows under 600 px" wide>
          <div className={s.col}><ReferredTable rows={ROWS} /></div>
        </Spec>
      </div>
    </Section>
  );
}
