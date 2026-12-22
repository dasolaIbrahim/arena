"use client";
// W16's working tabs: the CSV upload (template, drop or choose, the server's check with row errors, import), email to
// past players (composer, live preview, test, send with Undo, one a week) and the support thread with ARENA.
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from "react";
import { en } from "@arena/copy";
import { clock, day, hour, phone as phoneFmt, when } from "@arena/format";
import { Button, Icon, cx } from "@arena/ui-web";
import { useOwner, useOwnerAction } from "../data";
import {
  CSV_COLUMNS, cancelEmail, checkCsv, csvTemplate, importBookings, sendEmail, sendSupport, sendTestEmail,
  type CsvCheck, type CsvError, type SettingsView,
} from "../data-account";
import { Panel, SectionHead, liftClass } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./settings.module.css";

const S = en.merchantWeb.settingsDesk;
const W = en.merchantWeb;

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** A multi-line field in the kit's field shape (the kit has no textarea yet; promote after the batch). */
function TextArea({ id: given, label, value, onChange, placeholder, rows = 5, onEnter }: { id?: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; onEnter?: () => void }) {
  const auto = useId();
  const id = given ?? auto;
  return (
    <div className={s.field}>
      <label htmlFor={id} className={cx("t-label", sh.secondary)}>{label}</label>
      <textarea
        id={id}
        className={cx("t-body", s.textarea)}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onEnter ? (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onEnter(); } } : undefined}
      />
    </div>
  );
}

/** A tab's layout: what it is on the left (title and one line), the thing itself on the right. */
export function TabLayout({ title, line, aside, children }: { title: string; line?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className={s.layout}>
      <div className={s.lead}>
        <h2 className={cx("t-title-m", sh.title)}>{title}</h2>
        {line && <p className={cx("t-body", sh.secondary, s.leadLine)}>{line}</p>}
        {aside}
      </div>
      <div className={s.main}>{children}</div>
    </div>
  );
}

// ── CSV upload
type Stage = { kind: "idle" } | { kind: "checking"; file: string } | { kind: "checked"; result: CsvCheck } | { kind: "imported"; count: number };
const problemLine = (e: CsvError) => (e.problem === "arena" ? S.csv.problems.arena(e.arena ?? "") : e.problem === "taken" ? S.csv.problems.taken(e.arena ?? "", hour(e.hhmm ?? "00:00")) : S.csv.problems[e.problem]);

export function CsvTab() {
  const ui = useMerchantUi();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const [over, setOver] = useState(false);
  const check = useOwnerAction(checkCsv, (result) => setStage({ kind: "checked", result }), () => { setStage({ kind: "idle" }); ui.showToast(W.states.errorTitle, { tone: "error" }); });
  const doImport = useOwnerAction(importBookings, (count) => setStage({ kind: "imported", count }), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const read = async (file: File | undefined) => {
    if (!file) return;
    setStage({ kind: "checking", file: file.name });
    check.mutate([file.name, await file.text()]);
  };
  const drop = (e: DragEvent<HTMLDivElement>) => { e.preventDefault(); setOver(false); void read(e.dataTransfer.files[0]); };
  const again = () => { setStage({ kind: "idle" }); if (input.current) input.current.value = ""; input.current?.click(); };

  const aside = (
    <div className={s.leadExtra}>
      <Button variant="secondary" size="m" icon="document" onClick={() => { download("arena-bookings-template.csv", csvTemplate()); ui.showToast(S.csv.templateDone); }}>{S.csv.template}</Button>
      <p className={cx("t-caption", sh.secondary, s.flush)}>{S.csv.columns} · {CSV_COLUMNS.join(" · ")}</p>
    </div>
  );

  return (
    <TabLayout title={S.csv.title} line={S.csv.line} aside={aside}>
      <input ref={input} type="file" accept=".csv,text/csv" className={s.fileInput} tabIndex={-1} aria-hidden="true" onChange={(e) => void read(e.target.files?.[0])} />
      {stage.kind === "idle" && (
        <div
          className={cx(s.drop, over && s.dropOver)}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
        >
          <Icon name="document" size={32} className={s.dropIcon} />
          <span className="t-title-m">{S.csv.drop}</span>
          <span className={cx("t-caption", sh.secondary)}>{S.csv.or}</span>
          <Button variant="secondary" size="m" onClick={() => input.current?.click()}>{S.csv.choose}</Button>
        </div>
      )}

      {stage.kind === "checking" && (
        <Panel className={s.stack}>
          <span className="t-body" aria-live="polite">{S.csv.reading(stage.file)}</span>
          <span className={s.progress} aria-hidden="true"><span className={s.progressRun} /></span>
        </Panel>
      )}

      {stage.kind === "checked" && !stage.result.ok && (
        <Panel className={s.stack}>
          <p className={cx("t-body", s.bad)} role="alert">
            <Icon name="alert" size={20} />
            {stage.result.problem === "columns" ? S.csv.bad.columns((stage.result.missing ?? []).join(" · ")) : S.csv.bad[stage.result.problem]}
          </p>
          <span className={cx("t-caption", sh.secondary)}>{stage.result.file}</span>
          <div><Button variant="secondary" size="m" onClick={again}>{S.csv.again}</Button></div>
        </Panel>
      )}

      {stage.kind === "checked" && stage.result.ok && (
        <CsvResult result={stage.result} importing={doImport.isPending} onImport={() => stage.result.ok && doImport.mutate([stage.result.ready])} onAgain={again} />
      )}

      {stage.kind === "imported" && (
        <Panel className={s.stack}>
          <span className={cx("t-label", s.okLine)}><Icon name="check" size={20} />{S.csv.imported(stage.count)}</span>
          <p className={cx("t-body", sh.secondary, s.flush)}>{S.csv.importedLine}</p>
          <div className={s.actions}>
            <Button variant="secondary" size="m" onClick={() => router.push("/m/bookings")}>{S.csv.openCalendar}</Button>
            <Button variant="ghost" size="m" onClick={again}>{S.csv.again}</Button>
          </div>
        </Panel>
      )}
    </TabLayout>
  );
}

function CsvResult({ result, importing, onImport, onAgain }: { result: Extract<CsvCheck, { ok: true }>; importing: boolean; onImport: () => void; onAgain: () => void }) {
  const { ready, errors } = result;
  return (
    <Panel className={s.stack}>
      <div className={s.resultHead}>
        <span className={cx("t-caption", sh.secondary)}>{result.file}</span>
        <span className={s.counts}>
          <span className={cx("t-label", s.okLine)}><Icon name="check" size={16} />{S.csv.ready(ready.length)}</span>
          {errors.length > 0 && <span className={cx("t-label", s.warnLine)}><Icon name="alert" size={16} />{S.csv.toFix(errors.length)}</span>}
        </span>
      </div>
      {errors.length > 0 && (
        <ul className={s.errors}>
          {errors.map((e) => (
            <li key={e.row} className={s.errorRow}>
              <span className={cx("t-label tnum", s.rowNo)}>{S.csv.row(e.row)}</span>
              <span className="t-body">{problemLine(e)}</span>
            </li>
          ))}
        </ul>
      )}
      {ready.length > 0 && (
        <>
          <SectionHead title={S.csv.preview} as="h3"><span className={cx("t-caption", sh.secondary)}>{W.common.of(Math.min(5, ready.length), ready.length)}</span></SectionHead>
          <div className={s.previewScroll}>
            <table className={s.preview}>
              <thead>
                <tr>{(["arena", "when", "player", "paid"] as const).map((k) => <th key={k} scope="col" className={cx("t-label", sh.secondary)}>{S.csv.cols[k]}</th>)}</tr>
              </thead>
              <tbody>
                {ready.slice(0, 5).map((r) => {
                  const at = new Date(`${r.date}T${r.hhmm}:00+01:00`).toISOString();
                  return (
                    <tr key={r.row}>
                      <td className="t-body">{r.arena}</td>
                      <td className="t-body">{day(at)} · {clock(at)}</td>
                      <td className="t-body"><span className={s.cellStack}><span>{r.player}</span><span className={cx("t-caption", sh.secondary)}>{phoneFmt(r.phone)}</span></span></td>
                      <td className={cx("t-body", !r.paid && sh.secondary)}>{r.paid ? S.csv.paidYes : S.csv.paidNo}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {errors.length > 0 && ready.length > 0 && <p className={cx("t-caption", sh.secondary, s.flush)}>{S.csv.fixNote}</p>}
      <div className={s.actions}>
        {ready.length > 0 && <Button variant="go" size="m" loading={importing} onClick={onImport}>{S.csv.import(ready.length)}</Button>}
        <Button variant="ghost" size="m" onClick={onAgain}>{S.csv.again}</Button>
      </div>
    </Panel>
  );
}

// ── Email past players
export function EmailTab({ d }: { d: SettingsView }) {
  const ui = useMerchantUi();
  const owner = useOwner();
  const now = useMerchantNow();
  const venue = d.business.name || owner.data?.venue || "";
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const m = d.marketing;
  const test = useOwnerAction(sendTestEmail, (to) => ui.showToast(S.email.testSent(to)), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  // Sending clears the draft; Undo calls the email back and puts the draft back in the composer.
  const send = useOwnerAction(sendEmail, (r) => {
    const draft = { subject, body };
    setSubject("");
    setBody("");
    ui.showToast(S.email.sent(r.audience), { undo: () => { void cancelEmail(r.was).then(() => { setSubject(draft.subject); setBody(draft.body); ui.showToast(S.email.cancelled, { tone: "info" }); }); } });
  }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const filled = !!subject.trim() && !!body.trim();
  const blocked = m.audience === 0 ? S.email.none : m.nextAt ? S.email.weekly(when(m.nextAt, new Date(now))) : !filled ? S.email.needBoth : undefined;
  return (
    <TabLayout
      title={S.email.title}
      line={m.audience ? S.email.audience(m.audience) : S.email.none}
      aside={m.lastSent ? <p className={cx("t-caption", sh.secondary, s.flush)}>{S.email.lastSent(m.lastSent.subject, day(m.lastSent.at))}</p> : undefined}
    >
      <div className={s.emailGrid}>
        <Panel className={s.stack}>
          <div className={cx(liftClass, s.stack)}>
            <SimpleInput label={S.email.subject} value={subject} onChange={setSubject} placeholder={S.email.subjectPlaceholder} />
            <TextArea label={S.email.message} value={body} onChange={setBody} placeholder={S.email.messagePlaceholder} rows={7} />
          </div>
          <div className={s.sendRow}>
            <Button variant="go" size="m" loading={send.isPending} disabled={!!blocked} aria-describedby={blocked ? "email-why" : undefined} onClick={() => send.mutate([subject.trim()])}>{S.email.send(m.audience)}</Button>
          </div>
          {blocked && <p id="email-why" className={cx("t-caption", sh.secondary, s.why, m.audience === 0 && s.srOnly)}>{blocked}</p>}
        </Panel>
        <section className={s.previewCard} aria-label={S.email.preview}>
          <span className={cx("t-label", sh.secondary)}>{S.email.preview}</span>
          <div className={s.mail}>
            <span className={cx("t-caption", sh.secondary)}>{S.email.from(venue)}</span>
            <span className={cx("t-title-m", !subject.trim() && s.ghostText)}>{subject.trim() || S.email.emptySubject}</span>
            <p className={cx("t-body", s.mailBody, !body.trim() && s.ghostText)}>{body.trim() || S.email.emptyMessage}</p>
            <span className={cx("t-caption", s.ghostText, s.mailFoot)}>{S.email.footer(venue)}</span>
          </div>
          <Button variant="secondary" size="m" className={s.testButton} loading={test.isPending} disabled={!filled} onClick={() => test.mutate([subject, body])}>{S.email.sendTest}</Button>
        </section>
      </div>
    </TabLayout>
  );
}

function SimpleInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id} className={cx("t-label", sh.secondary)}>{label}</label>
      <input id={id} className={cx("t-body", s.textInput)} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

// ── Chat with ARENA
export function SupportTab({ d }: { d: SettingsView }) {
  const ui = useMerchantUi();
  const now = useMerchantNow();
  const [text, setText] = useState("");
  const fieldId = useId();
  const end = useRef<HTMLDivElement>(null);
  const send = useOwnerAction((t: string) => sendSupport(t, S.support.reply), () => setText(""), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [d.support.length, d.replyPending]);
  const go = () => {
    if (!text.trim()) { document.getElementById(fieldId)?.focus(); return; }
    if (!send.isPending) send.mutate([text]);
  };
  const days = d.support.map((m) => when(m.at, new Date(now)));
  return (
    <TabLayout title={S.support.title} line={S.support.line}>
      <Panel pad={false} className={s.chat}>
        <div className={s.thread} role="log" aria-label={S.support.thread} aria-live="polite">
          {d.support.length === 0 && <p className={cx("t-body", sh.secondary, s.threadEmpty)}>{S.support.empty}</p>}
          {d.support.map((msg, i) => {
            const showDay = i === 0 || days[i] !== days[i - 1];
            return (
              <Bubble key={msg.id} from={msg.from} day={showDay ? days[i] : undefined} at={clock(msg.at)} queued={msg.queued}>
                {msg.text}
              </Bubble>
            );
          })}
          {d.replyPending && <div className={cx("t-caption", sh.secondary, s.typing)}><span className={s.typingDots} aria-hidden="true"><i /><i /><i /></span>{S.support.typing}</div>}
          <div ref={end} />
        </div>
        <div className={cx(s.composer, liftClass)}>
          <TextArea id={fieldId} label={S.support.placeholder} value={text} onChange={setText} placeholder={S.support.placeholder} rows={2} onEnter={go} />
          <Button variant="go" size="m" icon="chat" loading={send.isPending} onClick={go}>{S.support.send}</Button>
        </div>
      </Panel>
    </TabLayout>
  );
}

function Bubble({ from, day: dayLabel, at, queued, children }: { from: "you" | "admin"; day?: string; at: string; queued?: boolean; children: ReactNode }) {
  return (
    <>
      {dayLabel && <span className={cx("t-caption", s.dayMark)}>{dayLabel}</span>}
      <div className={cx(s.bubbleRow, from === "you" && s.mine)}>
        <div className={cx(s.bubble, from === "you" ? s.bubbleYou : s.bubbleArena)}>
          <span className={cx("t-caption", s.who)}>{from === "you" ? S.support.you : S.support.arena} · {at}</span>
          <span className="t-body">{children}</span>
          {queued && <span className={cx("t-caption", s.who)}><Icon name="clock" size={16} />{S.support.queued}</span>}
        </div>
      </div>
    </>
  );
}
