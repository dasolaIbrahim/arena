"use client";
// Drafted by the local model (qwen2.5-coder:14b) from a spec, then rewritten for the contract, copy and token rules.
import { useState } from "react";
import type { Sport } from "@arena/api";
import { StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { Avatar } from "./controls";
import { TeamFace } from "./teams";
import s from "./community.module.css";

export type TournamentStatus = keyof typeof en.tournament.status;

/** Sport tile · name · dates · fee · a spots meter · the status in words. */
export function TournamentCard({ name, sport, dates, fee, taken, total, status, onOpen }: { name: string; sport: Sport; dates: string; fee: string; taken: number; total: number; status: TournamentStatus; onOpen?: () => void }) {
  const Tag = onOpen ? "button" : "article";
  return (
    <Tag type={onOpen ? "button" : undefined} className={cx(s.card, onOpen && s.clickable)} onClick={onOpen}>
      <span className={s.tile}><Icon name={SPORT_ICON[sport]} size={24} /></span>
      <span className={s.info}>
        <span className="t-title-m">{name}</span>
        <span className={cx("t-body", s.secondary)}>{dates}</span>
        <span className="t-body-strong">{fee}</span>
      </span>
      <span className={s.meter}>
        <span className={s.track}><span className={s.fill} style={{ transform: `scaleX(${Math.min(1, taken / total)})` }} /></span>
        <span className={s.meterText}>
          <span className={cx("t-caption", status === "few" ? s.warning : s.secondary)}>{en.tournament.spotsLeft(total - taken, total)}</span>
          <span className={cx("t-label", status === "few" ? s.warning : status === "ongoing" ? s.live : s.secondary)}>{en.tournament.status[status]}</span>
        </span>
      </span>
    </Tag>
  );
}

export interface Match { id: string; a: { name: string; score?: number }; b: { name: string; score?: number }; live?: boolean; winner?: "a" | "b" }
export interface Round { name: string; matches: ReadonlyArray<Match> }

/** Rounds as columns, chalk connectors, your team on the quiet selected tone, a live match pulsing. */
export function Bracket({ rounds, yourTeam, label }: { rounds: ReadonlyArray<Round>; yourTeam?: string; label: string }) {
  return (
    <div className={s.bracket} role="region" aria-label={label}>
      {rounds.map((round, r) => (
        <div key={round.name} className={cx(s.round, r > 0 && s.roundJoined)}>
          <span className={cx("t-label", s.secondary)}>{round.name}</span>
          <div className={s.matches}>
            {round.matches.map((m) => (
              <div key={m.id} className={cx(s.match, m.live && s.matchLive)}>
                {(["a", "b"] as const).map((side) => {
                  const t = m[side];
                  const lost = m.winner && m.winner !== side;
                  return (
                    <div key={side} className={cx(s.team, lost && s.lost, t.name === yourTeam && s.yours)}>
                      {side === "a" && m.live && <StatusSymbol status="live" size={16} pulse />}
                      <TeamFace name={t.name} size={24} />
                      <span className={cx("t-body", s.teamName)}>{t.name}</span>
                      {t.score !== undefined && <span className={cx("t-body-strong", s.score)}>{t.score}</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export interface StandingRow { pos: number; team: string; p: number; w: number; d: number; l: number; gd: number; pts: number }

/** Pos · Team · P W D L GD Pts; a sticky header; your row on the selected tone. */
export function StandingsTable({ rows, yourTeam, label }: { rows: ReadonlyArray<StandingRow>; yourTeam?: string; label: string }) {
  const h = en.tournament.standings;
  const nums = ["p", "w", "d", "l"] as const;
  return (
    <div className={s.tableWrap}>
      <table className={s.table} aria-label={label}>
        <thead>
          <tr>
            <th className={cx("t-label", s.num)}>{h.pos}</th>
            <th className={cx("t-label", s.teamCol)}>{h.team}</th>
            {nums.map((k) => <th key={k} className={cx("t-label", s.num)}>{h[k]}</th>)}
            <th className={cx("t-label", s.num)}>{h.gd}</th>
            <th className={cx("t-label", s.num)}>{h.pts}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team} className={cx(row.team === yourTeam && s.yours)} aria-current={row.team === yourTeam || undefined}>
              <td className={cx("t-body", s.num, s.secondary)}>{row.pos}</td>
              <td className={cx("t-body", s.teamCol)}><span className={s.teamCell}><TeamFace name={row.team} size={24} />{row.team}</span></td>
              {nums.map((k) => <td key={k} className={cx("t-body", s.num)}>{row[k]}</td>)}
              <td className={cx("t-body", s.num)}>{row.gd > 0 ? `+${row.gd}` : row.gd}</td>
              <td className={cx("t-body-strong", s.num)}>{row.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface FeedMedia { kind: "photo" | "video"; url: string; alt: string; poster?: string }

/** Who, where and when; the media at 4:5; a caption; like and share. Video never autoplays: tap to load (low data). */
export function FeedPost({ user, arena, time, media, caption, likes, onShare }: { user: { name: string; avatarUrl?: string }; arena: string; time: string; media: FeedMedia; caption: string; likes: number; onShare?: () => void }) {
  const [liked, setLiked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <article className={s.post}>
      <header className={s.postHead}>
        <Avatar name={user.name} src={user.avatarUrl} size={32} />
        <span className={s.postWho}>
          <span className="t-body-strong">{user.name}</span>
          <span className={cx("t-caption", s.secondary)}>{arena} · {time}</span>
        </span>
      </header>
      <div className={s.media}>
        {media.kind === "photo" || !loaded ? (
          <img src={media.kind === "photo" ? media.url : media.poster} alt={media.alt} loading="lazy" decoding="async" />
        ) : (
          <video src={media.url} controls playsInline autoPlay muted />
        )}
        {media.kind === "video" && !loaded && (
          <button type="button" className={s.play} aria-label={en.feed.play} onClick={() => setLoaded(true)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
          </button>
        )}
      </div>
      <p className={cx("t-body", s.caption)}>{caption}</p>
      <footer className={s.actions}>
        <button type="button" className={cx(s.action, liked && s.liked)} aria-pressed={liked} aria-label={liked ? en.feed.liked : en.feed.like} onClick={() => setLiked((v) => !v)}>
          <Icon name="heart" size={24} />
        </button>
        <span className={cx("t-label", s.secondary)}>{en.feed.likes(likes + (liked ? 1 : 0))}</span>
        {onShare && (
          <button type="button" className={cx(s.action, s.share)} aria-label={en.feed.share} onClick={onShare}>
            <Icon name="share" size={24} />
          </button>
        )}
      </footer>
    </article>
  );
}
