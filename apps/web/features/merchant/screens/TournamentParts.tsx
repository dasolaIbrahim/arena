"use client";
// Pieces the three tournament screens share (W08, W09 and the list): the status as symbol + label, sharing the public
// page, form dots, the league table with form, a fixture row with inline score entry, the score editor, and the bracket. Built here, not in
// @arena/ui-web, because that package is read-only in batch 5b; the web StandingsTable has no form column and the web
// Bracket is not interactive. Candidates to promote after the batch.
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { clock } from "@arena/format";
import { Button, Chip, Icon, IconButton, cx } from "@arena/ui-web";
import type { DeskMatch, DeskRound, DeskSide, DeskStanding, DeskStatus, Form, Score } from "../data-tournaments";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./tournamentParts.module.css";

const W = en.merchantWeb;
const D = W.tournamentDesk;
const F = D.manage.fixtures;
const B = D.manage.bracket;

// ── Status: always a symbol and a word
const SYMBOL: Record<Exclude<DeskStatus, "draft">, "live" | "available" | "booked" | "closed"> = {
  live: "live",
  published: "available",
  finished: "booked",
  cancelled: "closed",
};
export function DeskStatusBadge({ status }: { status: DeskStatus }) {
  return (
    <span className={cx("t-label", s.status, status === "draft" && s.statusQuiet)}>
      {status === "draft" ? <Icon name="document" size={16} /> : <StatusSymbol status={SYMBOL[status]} size={16} pulse={status === "live"} />}
      {W.tournament.status[status]}
    </span>
  );
}

// ── Sharing: the tournament's public page in the phone app, which lives on this site under /phone. Built on click,
// never while rendering.
const publicUrl = (id: string) => `${location.origin}/phone/tournaments/${id}`;
/** Copies the public link and says so; where the clipboard is closed, the toast shows the link instead. */
export function useCopyLink() {
  const ui = useMerchantUi();
  return async (id: string) => {
    const url = publicUrl(id);
    try {
      await navigator.clipboard.writeText(url);
      ui.showToast(D.manage.linkCopied);
    } catch {
      ui.showToast(url, { tone: "info" });
    }
  };
}
/** Share: the system share sheet where the browser has one, otherwise the link is copied. */
export function useShare(t: { id: string; name: string }) {
  const copyLink = useCopyLink();
  return async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t.name, text: B.shareText(t.name), url: publicUrl(t.id) });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    await copyLink(t.id);
  };
}

// ── Form: win = Signal dot, draw = grey dot, loss = ring, always with the spoken words (as the player app)
export function FormDots({ form }: { form: ReadonlyArray<Form> }) {
  if (form.length === 0) return <span className={cx("t-caption", s.formNone)} aria-hidden="true">·</span>;
  const words = form.map((f) => en.tournaments.stats.formWord[f]).join(", ");
  return (
    <span className={s.form} role="img" aria-label={`${en.tournaments.stats.form}: ${words}`}>
      {form.map((f, i) => <span key={i} className={cx(s.dot, f === "W" && s.dotWin, f === "D" && s.dotDraw, f === "L" && s.dotLoss)} />)}
    </span>
  );
}

// ── The league table: P W D L GD Pts and form, the same reading as the player app
export function StandingsTable({ rows, flash, label }: { rows: ReadonlyArray<DeskStanding>; flash?: { teams: string[]; n: number }; label: string }) {
  const h = en.tournament.standings;
  return (
    <div className={s.tableWrap}>
      <table className={s.table} aria-label={label}>
        <thead>
          <tr>
            <th scope="col" className={cx("t-label", s.num, s.pos)}>{h.pos}</th>
            <th scope="col" className={cx("t-label", s.teamCol)}>{h.team}</th>
            {(["p", "w", "d", "l", "gd", "pts"] as const).map((k) => <th key={k} scope="col" className={cx("t-label", s.num, k === "gd" && s.wide, k === "pts" && s.pts)}>{h[k]}</th>)}
            <th scope="col" className={cx("t-label", s.formCol)}>{en.tournaments.stats.form}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.team}_${flash?.teams.includes(r.team) ? flash.n : 0}`} className={cx(flash?.teams.includes(r.team) && s.flash)}>
              <td className={cx("t-body", s.num, s.pos, sh.secondary)}>{r.pos}</td>
              <th scope="row" className={cx("t-body", s.teamCol)}>{r.team}</th>
              <td className={cx("t-body", s.num)}>{r.p}</td>
              <td className={cx("t-body", s.num)}>{r.w}</td>
              <td className={cx("t-body", s.num)}>{r.d}</td>
              <td className={cx("t-body", s.num)}>{r.l}</td>
              <td className={cx("t-body", s.num)}>{r.gd > 0 ? `+${r.gd}` : r.gd < 0 ? `−${Math.abs(r.gd)}` : 0}</td>
              <td className={cx("t-body-strong", s.num)}>{r.pts}</td>
              <td className={s.formCol}><FormDots form={r.form} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Names for rounds and placeholder slots
export function roundTitle(r: DeskRound): string {
  if (r.name.kind === "matchday") return D.matchday(r.name.n);
  if (r.name.kind === "group") return D.group(r.name.letter);
  return D.rounds[r.name.matches] ?? D.rounds[1]!;
}
export function sideName(side: DeskSide): string {
  if (side.name) return side.name;
  if (side.label && /^[12][A-Z]$/.test(side.label)) return D.groupSlot(Number(side.label[0]), side.label[1]!);
  if (side.label) return D.new.team(side.label);
  return D.openSpot;
}

// ── The score editor: two numbers, and who went through when a knockout ends level
export function ScoreEditor({ match, onSave, onCancel, saving, autoFocus = true, stacked }: { match: DeskMatch; onSave: (score: Score) => void; onCancel: () => void; saving?: boolean; autoFocus?: boolean; stacked?: boolean }) {
  const [sa, setSa] = useState(match.a.score !== undefined ? String(match.a.score) : "");
  const [sb, setSb] = useState(match.b.score !== undefined ? String(match.b.score) : "");
  const [through, setThrough] = useState<"a" | "b" | undefined>(match.winner);
  const [error, setError] = useState<string | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => { if (autoFocus) { first.current?.focus(); first.current?.select(); } }, [autoFocus]);
  const level = sa !== "" && sa === sb;
  const save = () => {
    const a = Number(sa);
    const b = Number(sb);
    if (sa === "" || sb === "" || !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) { setError(F.enter); first.current?.focus(); return; }
    if (match.knockout && a === b && !through) { setError(F.pickThrough); return; }
    onSave({ sa: a, sb: b, winner: match.knockout && a === b ? through : undefined });
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Enter") { e.preventDefault(); save(); }
    if (e.key === "Escape") { e.preventDefault(); onCancel(); }
  };
  const clean = (v: string) => v.replace(/\D/g, "").slice(0, 2);
  return (
    <div className={cx(s.editor, stacked && s.editorStacked)} onKeyDown={key}>
      <div className={s.editorScores}>
        <label className={s.scoreField}>
          <span className={cx("t-caption", s.scoreName)}>{sideName(match.a)}</span>
          <input ref={first} className={cx("t-title-m", s.scoreInput)} inputMode="numeric" pattern="[0-9]*" onFocus={(e) => e.currentTarget.select()} value={sa} onChange={(e) => { setSa(clean(e.target.value)); setError(null); }} aria-label={F.scoreFor(sideName(match.a))} aria-describedby={error ? `${id}-err` : undefined} />
        </label>
        <span className={cx("t-body", sh.secondary, s.scoreDash)} aria-hidden="true">–</span>
        <label className={s.scoreField}>
          <span className={cx("t-caption", s.scoreName)}>{sideName(match.b)}</span>
          <input className={cx("t-title-m", s.scoreInput)} inputMode="numeric" pattern="[0-9]*" onFocus={(e) => e.currentTarget.select()} value={sb} onChange={(e) => { setSb(clean(e.target.value)); setError(null); }} aria-label={F.scoreFor(sideName(match.b))} aria-describedby={error ? `${id}-err` : undefined} />
        </label>
      </div>
      {match.knockout && level && (
        <div className={s.through}>
          <span className={cx("t-label", sh.secondary)}>{F.through}</span>
          <span className={s.throughChoices} role="group" aria-label={F.through}>
            {(["a", "b"] as const).map((k) => <Chip key={k} selected={through === k} onClick={() => { setThrough(k); setError(null); }}>{sideName(match[k])}</Chip>)}
          </span>
        </div>
      )}
      {error && <p id={`${id}-err`} className={cx("t-caption", s.editorError)} role="alert"><Icon name="alert" size={16} />{error}</p>}
      <div className={s.editorActions}>
        <Button variant="ghost" size="s" onClick={onCancel}>{F.cancel}</Button>
        <Button variant="secondary" size="s" loading={saving} onClick={save}>{F.save}</Button>
      </div>
    </div>
  );
}

// ── One fixture: when · team – result – team. The result pill is the one control: the score (edit it), "Enter score"
// once the day has come, or "vs" before. A live game shows its minute where the time was, as a match centre does.
export function FixtureRow({ match, editing, onEdit, onCancel, onSave, saving, readOnly }: { match: DeskMatch; editing: boolean; onEdit: () => void; onCancel: () => void; onSave: (score: Score) => void; saving?: boolean; readOnly?: boolean }) {
  const won = (side: "a" | "b") => match.state === "done" && match.winner === side;
  const lost = (side: "a" | "b") => match.state === "done" && !!match.winner && match.winner !== side;
  const live = match.state === "live";
  const hasScore = match.state === "done" || live;
  // Focus comes back to the result once the editor closes, so the keyboard keeps its place in the list.
  const pill = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(editing);
  useEffect(() => {
    if (wasEditing.current && !editing) pill.current?.focus({ preventScroll: true });
    wasEditing.current = editing;
  }, [editing]);
  const label = F.matchLabel(sideName(match.a), sideName(match.b));
  const result = hasScore ? <span className="t-body-strong">{match.a.score} – {match.b.score}</span> : <span className={cx("t-caption", s.vs)}>{F.vs}</span>;
  return (
    <li className={cx(s.fixture, editing && s.fixtureEditing, match.state === "open" && s.fixtureOpen)} aria-label={label}>
      {live ? (
        <span className={s.fixtureWhen}>
          <span className={cx("t-label", s.status, s.live)}><StatusSymbol status="live" size={16} pulse />{W.tournament.status.live}</span>
          <span className={cx("t-caption", sh.secondary, s.fixtureTime)}>{F.minute(match.minute ?? 0)}</span>
        </span>
      ) : (
        <span className={cx("t-label", s.fixtureTime, sh.secondary)}>{clock(match.at)}</span>
      )}
      {editing ? (
        <ScoreEditor match={match} onSave={onSave} onCancel={onCancel} saving={saving} />
      ) : (
        <span className={s.fixtureTeams}>
          <span className={cx(won("a") ? "t-body-strong" : "t-body", s.sideA, lost("a") && sh.secondary, !match.a.name && s.placeholder)}>{sideName(match.a)}</span>
          {!readOnly && match.scorable ? (
            <button ref={pill} type="button" className={cx(s.score, s.scoreButton, live && s.scoreLive, !hasScore && s.scoreEnter)} onClick={onEdit} aria-label={hasScore ? `${F.edit} · ${label} · ${match.a.score} – ${match.b.score}${live ? ` · ${F.live(match.minute ?? 0)}` : ""}` : `${F.enter} · ${label}`}>
              {hasScore ? result : <span className="t-label">{F.enter}</span>}
            </button>
          ) : (
            <span className={cx(s.score, live && s.scoreLive)}>{result}</span>
          )}
          <span className={cx(won("b") ? "t-body-strong" : "t-body", s.sideB, lost("b") && sh.secondary, !match.b.name && s.placeholder)}>{sideName(match.b)}</span>
        </span>
      )}
    </li>
  );
}

// ── The bracket: rounds as columns, each match in the middle of the two that feed it; a scorable match opens its score.
// After the owner's posters (22 Dec 2026, about 13:50, "tournament bracket reference for arena tournaments"): each
// round's name sits right above its column's first game, so the names step down with the tree, and the trophy stands
// under the final with the champion, as on the phone (packages/ui-native/src/bracket.tsx).
export function BracketView({ rounds, onOpen, compact, full, label }: { rounds: ReadonlyArray<DeskRound>; onOpen?: (m: DeskMatch) => void; compact?: boolean; full?: boolean; label: string }) {
  const last = rounds[rounds.length - 1];
  const final = !compact && last?.matches.length === 1 ? last.matches[0] : undefined;
  return (
    <div className={cx(s.bracketScroll, full && s.bracketScrollFull)} role="region" aria-label={label} tabIndex={full ? undefined : 0}>
      <div className={cx(s.bracket, compact && s.bracketCompact, final && rounds.length <= 2 && s.bracketCrowned)} style={{ "--rounds": rounds.length } as CSSProperties}>
        {rounds.map((r, ri) => (
          <div key={r.key} className={cx(s.round, ri < rounds.length - 1 && s.roundFeeds, ri > 0 && s.roundFed)}>
            {r.matches.map((m, mi) => (
              <div key={m.id} className={s.slot}>
                <div className={s.game}>
                  {mi === 0 && <span className={cx("t-label", s.roundHead, sh.secondary)}>{roundTitle(r)}</span>}
                  <BracketMatch m={m} onOpen={onOpen && m.scorable ? () => onOpen(m) : undefined} compact={compact} />
                  {m === final && <Champion m={m} />}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Under the final: the trophy, "Champions", and the winner once there is one. */
function Champion({ m }: { m: DeskMatch }) {
  const won = m.state === "done" && m.winner ? sideName(m[m.winner]) : undefined;
  const T = en.tournaments.full;
  return (
    <div className={s.champion} aria-label={`${T.champions}, ${won ?? T.toDecide}`}>
      <Icon name="tournaments" size={24} className={won ? undefined : s.championWaiting} />
      <span className={cx("t-caption", sh.secondary)}>{T.champions}</span>
      {won ? <span className="t-body-strong">{won}</span> : <span className={cx("t-caption", s.placeholder)}>{T.toDecide}</span>}
    </div>
  );
}

/**
 * The bracket in a full window: rounds as columns, scrolling both ways, with Share. Esc or Close leaves and focus goes
 * back to the button that opened it. Sits under the toasts, so "Link copied" still shows.
 */
export function BracketFull({ open, onClose, onShare, title, line, rounds }: { open: boolean; onClose: () => void; onShare: () => void; title: string; line: string; rounds: ReadonlyArray<DeskRound> }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    box.current?.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    return () => { root.style.overflow = was; opener?.focus({ preventScroll: true }); };
  }, [open]);
  if (!open || typeof document === "undefined") return null;
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key !== "Tab" || !box.current) return;
    // Keep Tab inside the window.
    const f = [...box.current.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])")].filter((el) => !el.hasAttribute("disabled"));
    if (f.length === 0) return;
    const first = f[0]!, last = f[f.length - 1]!;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return createPortal(
    <div ref={box} className={s.full} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} onKeyDown={key}>
      <header className={s.fullHead}>
        <div className={s.fullText}>
          <h2 id={`${id}-t`} className={cx("t-title-m", s.fullTitle)}>{title}</h2>
          <p className={cx("t-caption", sh.secondary, s.fullLine)}>{line}</p>
        </div>
        <div className={s.fullActions}>
          <Button variant="ghost" size="m" icon="share" onClick={onShare}>{B.share}</Button>
          <IconButton data-close icon="close" label={W.common.close} onClick={onClose} />
        </div>
      </header>
      <div className={s.fullBody} tabIndex={0} aria-label={B.viewLabel(title)}>
        <BracketView rounds={rounds} full label={B.viewLabel(title)} />
      </div>
    </div>,
    document.body,
  );
}

function BracketMatch({ m, onOpen, compact }: { m: DeskMatch; onOpen?: () => void; compact?: boolean }) {
  const side = (k: "a" | "b") => {
    const x = m[k];
    const lost = m.state === "done" && m.winner && m.winner !== k;
    const won = m.state === "done" && m.winner === k;
    return (
      <span className={cx(s.bSide, lost && s.bLost)}>
        <span className={cx(won ? "t-body-strong" : "t-body", s.bName, !x.name && s.placeholder)}>{x.name || x.label ? sideName(x) : "\u2014"}</span>
        {x.score !== undefined && <span className={cx(won ? "t-body-strong" : "t-body", s.bScore)}>{x.score}</span>}
      </span>
    );
  };
  const body: ReactNode = (
    <>
      {/* Live is a notch in the card's top edge: the symbol and the word, never the colour alone (as on the phone). */}
      {m.state === "live" && (
        <span className={s.bNotch} aria-hidden>
          <StatusSymbol status="live" size={12} pulse />
          <span className="t-label">{en.tournament.badge.ongoing}</span>
        </span>
      )}
      {side("a")}
      {side("b")}
    </>
  );
  const name = `${sideName(m.a)} · ${sideName(m.b)}${m.state === "done" ? ` · ${m.a.score} – ${m.b.score}` : ""}`;
  return onOpen ? (
    <button type="button" className={cx(s.bMatch, s.bOpenable, compact && s.bCompact, m.state === "live" && s.bLive)} onClick={onOpen} aria-label={`${name} · ${m.state === "done" ? F.edit : F.enter}`}>{body}</button>
  ) : (
    <div className={cx(s.bMatch, compact && s.bCompact)} aria-label={name}>{body}</div>
  );
}
