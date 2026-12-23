"use client";
// The money pieces, from the prototype's own rules (packages/mocks/rules.ts): the refund you see before you cancel
// (arena-theta-plum's refund slider, direction §19.2 point 8) and the escrow line an owner's money walks along.
import { useState, type CSSProperties } from "react";
import type { CancellationPreset } from "@arena/api";
import { en, site } from "@arena/copy";
import { naira } from "@arena/format";
import { priceBreakdown, refundPreview } from "@arena/mocks";
import { cx } from "@arena/ui-web";
import { useReveal } from "../motion";
import { Choice, Odometer, tie } from "./parts";
import p from "./pages.module.css";

/** The worked example every money line uses: a ₦12,500 slot, paid online (total ₦12,875), cancelled 6 hours before. */
const PRICE = priceBreakdown(1250000, { online: true });
const PRESETS: readonly CancellationPreset[] = ["flexible", "moderate", "strict"];
const MINUS = "\u2212";

/** Pick the arena's rule and watch the naira roll: You paid, Arena price back, Paystack fee, You'll get back. */
export function RefundDial({ who }: { who: "player" | "owner" }) {
  const [preset, setPreset] = useState<CancellationPreset>("moderate");
  const r = refundPreview({ totalKobo: PRICE.total.amount, paid: true, preset, hoursBefore: 6, cancelledBy: "player" });
  const C = en.cancelFlow;
  const words = who === "player" ? site.pagesUi.players.cancel : site.pagesUi.owners.rules;
  const fee = r.paystackFee.amount;
  return (
    <div className={p.dial}>
      <Choice label={words.rule} options={PRESETS.map((v) => ({ value: v, label: en.policyName[v] }))} value={preset} onChange={setPreset} className={p.dialChoice} />
      <p className={p.dialWhen}>{words.when}</p>
      <dl className={p.dialRows}>
        <div className={p.dialRow}><dt>{C.youPaid}</dt><dd>{naira(PRICE.total.amount)}</dd></div>
        <div className={p.dialRow}><dt>{C.arenaRefund}</dt><dd><Odometer value={naira(r.refundable.amount)} /></dd></div>
        <div className={p.dialRow}><dt>{C.paystackFee}</dt><dd><Odometer value={fee ? `${MINUS}${naira(fee)}` : naira(0)} /></dd></div>
        <div className={cx(p.dialRow, p.dialTotal)}><dt>{C.youGetBack}</dt><dd><Odometer value={naira(r.youGetBack.amount)} /></dd></div>
      </dl>
      <p className={p.dialLine}>{tie(en.policy[preset])}</p>
    </div>
  );
}

/** Paid online · Held by ARENA · Game played · Paid to your bank: the line fills step by step as it comes into view. */
export function EscrowLine() {
  const [ref, state] = useReveal<HTMLDivElement>();
  const steps = site.pagesUi.owners.escrow;
  return (
    <div ref={ref} className={p.escrow} data-reveal={state} style={{ "--n": steps.length } as CSSProperties}>
      <span className={p.escrowTrack} aria-hidden="true"><span className={p.escrowFill} /></span>
      <ol className={p.escrowList}>
        {steps.map((st, i) => (
          <li key={st} className={p.escrowStep} style={{ "--k": i } as CSSProperties}>
            <span className={p.escrowDot} aria-hidden="true" />
            <span className={p.escrowWord}>{st}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
