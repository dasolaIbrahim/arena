"use client";
// W06 Policies: how players pay (two radio cards) and what happens if they cancel (three preset cards, each with a
// worked example in naira from the API), per arena. Changes apply to new bookings only; the change log sits below.
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CancellationPreset, PaymentMode } from "@arena/api";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import { Button, EmptyState, Icon, SegmentedControl, Skeleton, cx } from "@arena/ui-web";
import { savePolicies, useOwner, useOwnerAction, usePolicies, type ArenaPolicies } from "../data";
import { PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./policies.module.css";

const W = en.merchantWeb;
const PRESETS: CancellationPreset[] = ["flexible", "moderate", "strict"];
const paymentLabel = (m: PaymentMode | string) => (m === "prepay" ? W.policies.prepay.title : W.policies.venue.title);
const presetLabel = (p: string) => en.policyName[p as CancellationPreset] ?? p;

export function Policies() {
  const ui = useMerchantUi();
  const router = useRouter();
  const owner = useOwner();
  const q = usePolicies();
  const arenas = owner.data?.arenas ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const arenaId = picked ?? ui.arenaId ?? arenas[0]?.id ?? "";
  const arena = arenas.find((a) => a.id === arenaId) ?? arenas[0];
  const [drafts, setDrafts] = useState<Record<string, ArenaPolicies>>({});
  const saved = q.data?.byArena[arenaId];
  const draft = drafts[arenaId] ?? saved;
  const dirty = !!saved && !!draft && (saved.paymentMode !== draft.paymentMode || saved.cancellationPreset !== draft.cancellationPreset);
  const set = (next: Partial<ArenaPolicies>) => draft && setDrafts((d) => ({ ...d, [arenaId]: { ...draft, ...next } }));
  const save = useOwnerAction(savePolicies, (_r, id) => { ui.showToast(W.policies.saved); setDrafts((d) => { const n = { ...d }; delete n[id]; return n; }); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  return (
    <QueryState
      q={q}
      skeleton={<PoliciesSkeleton />}
      isEmpty={(d) => Object.keys(d.byArena).length === 0}
      empty={<div className={s.page}><PageHead title={W.policies.title} /><Panel><EmptyState title={W.policies.emptyTitle} body={W.policies.emptyBody} action={W.arenas.add} onAction={() => router.push("/m/arenas/new")} /></Panel></div>}
    >
      {(data) => (
        <div className={s.page}>
          <PageHead title={W.policies.title} line={W.policies.newOnly}>
            <Button variant="go" size="m" id="save-policies" loading={save.isPending} disabled={!dirty} reason={dirty ? undefined : W.policies.nothingChanged} onClick={() => draft && save.mutate([arenaId, draft, owner.data?.name.split(" ")[0] ?? ""])}>{W.policies.save}</Button>
          </PageHead>

          {arenas.length > 1 && (
            <div className={s.tabs}>
              <SegmentedControl label={W.availability.arena} value={arenaId} onChange={setPicked} options={arenas.map((a) => ({ value: a.id, label: a.name }))} />
            </div>
          )}

          {draft && arena && (
            <>
              <section className={s.section}>
                <SectionHead title={W.policies.payment} />
                <div className={s.cards2} role="radiogroup" aria-label={W.policies.payment}>
                  {(["prepay", "pay_at_venue"] as const).map((mode) => {
                    const c = mode === "prepay" ? W.policies.prepay : W.policies.venue;
                    const on = draft.paymentMode === mode;
                    return (
                      <button key={mode} type="button" role="radio" aria-checked={on} className={cx(s.card, on && s.cardOn)} onClick={() => set({ paymentMode: mode })}>
                        <span className={s.cardHead}>
                          <span className="t-title-m">{c.title}</span>
                          <span className={cx(s.radio, on && s.radioOn)} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
                        </span>
                        <span className={cx("t-body", sh.secondary)}>{c.line}</span>
                        <ul className={s.points}>
                          {c.points.map((p) => <li key={p} className={cx("t-caption", s.point)}><Icon name="check" size={16} className={s.pointIcon} />{p}</li>)}
                        </ul>
                        {saved?.paymentMode === mode && <span className={cx("t-caption", s.current)}>{W.policies.current}</span>}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className={s.section}>
                <SectionHead title={W.policies.cancellation}>
                  <span className={cx("t-caption", sh.secondary)}>{W.policies.exampleFor(arena.name)}</span>
                </SectionHead>
                <div className={s.cards3} role="radiogroup" aria-label={W.policies.cancellation}>
                  {PRESETS.map((preset) => {
                    const on = draft.cancellationPreset === preset;
                    const ex = data.examples[arenaId]?.find((e) => e.preset === preset);
                    return (
                      <button key={preset} type="button" role="radio" aria-checked={on} className={cx(s.card, on && s.cardOn)} onClick={() => set({ cancellationPreset: preset })}>
                        <span className={s.cardHead}>
                          <span className="t-title-m">{en.policyName[preset]}</span>
                          <span className={cx(s.radio, on && s.radioOn)} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
                        </span>
                        <span className={cx("t-body", sh.secondary)}>{en.policy[preset]}</span>
                        {ex && (
                          <span className={cx("t-caption", s.example)}>
                            {ex.back.amount > 0 ? W.policies.example(naira(ex.total.amount), ex.hours, naira(ex.back.amount)) : W.policies.exampleNone(naira(ex.total.amount), ex.hours)}
                          </span>
                        )}
                        {saved?.cancellationPreset === preset && <span className={cx("t-caption", s.current)}>{W.policies.current}</span>}
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          <Panel>
            <SectionHead title={W.policies.log} as="h3" />
            {data.log.length === 0 ? (
              <p className={cx("t-body", sh.secondary, s.none)}>{W.policies.logEmpty}</p>
            ) : (
              <ul className={s.log}>
                {data.log.map((l) => (
                  <li key={l.id} className={s.logRow}>
                    <span className="t-body">{W.policies.logLine(l.by, W.policies.fields[l.field], l.field === "payment" ? paymentLabel(l.from) : presetLabel(l.from), l.field === "payment" ? paymentLabel(l.to) : presetLabel(l.to))}</span>
                    <span className={cx("t-caption", sh.secondary)}>{day(l.at)} · {clock(l.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </QueryState>
  );
}

function PoliciesSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={300} height={20} /></div>
      <Skeleton width={360} height={36} radius="var(--radius-pill)" />
      <div className={s.cards2}><Skeleton height={220} radius="var(--radius-lg)" /><Skeleton height={220} radius="var(--radius-lg)" /></div>
      <div className={s.cards3}><Skeleton height={200} radius="var(--radius-lg)" /><Skeleton height={200} radius="var(--radius-lg)" /><Skeleton height={200} radius="var(--radius-lg)" /></div>
    </div>
  );
}
