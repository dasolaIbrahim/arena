"use client";
// The tournament pieces, drawn from the prototype's own fixtures (packages/mocks): the Ikoyi Padel Open's bracket with
// its live semi-final, the Ikeja Winter League's table and its results card, the rows of who a tournament is for
// (rotating-face's and cursr's big type rows) and the accolades (janeb's awards list).
import { Logo, StatusSymbol } from "@arena/brand";
import { en, site } from "@arena/copy";
import { TOURNAMENTS, type Tournament } from "@arena/mocks";
import { Icon, cx } from "@arena/ui-web";
import { Reveal, Tilt } from "../motion";
import { tie } from "./parts";
import p from "./pages.module.css";

const byId = (id: string): Tournament => TOURNAMENTS.find((t) => t.id === id)!;
export const PADEL = byId("t_4");
export const LEAGUE = byId("t_5");

/** A knockout, round by round; the player's own pair stepped up, the live game with its dot and its word. */
export function Bracket({ t = PADEL, compact }: { t?: Tournament; compact?: boolean }) {
  const live = en.status.live();
  return (
    <div className={cx(p.bracket, compact && p.bracketCompact)} role="group" aria-label={t.name} tabIndex={0}>
      {(t.rounds ?? []).map((round) => (
        <div key={round.name} className={p.round}>
          <p className={p.roundName}>{round.name}</p>
          <ul className={p.matches}>
            {round.matches.map((m) => (
              <li key={m.id} className={cx(p.match, (m.a.name === t.joinedAs || m.b.name === t.joinedAs) && p.matchMine)}>
                {m.live && (
                  <span className={p.matchLive}>
                    <StatusSymbol status="live" size={12} pulse />
                    {live}
                  </span>
                )}
                {(["a", "b"] as const).map((side) => (
                  <span key={side} className={p.side} data-win={m.winner === side || undefined}>
                    <span className={p.sideName}>{m[side].name}</span>
                    <span className={p.sideScore}>{m[side].score ?? ""}</span>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A league table: the champions on top, the player's own team stepped up. */
export function Standings({ t = LEAGUE, rows = 5 }: { t?: Tournament; rows?: number }) {
  const H = en.tournament.standings;
  return (
    <table className={p.table}>
      <caption className="sr-only">{t.name}</caption>
      <thead>
        <tr>
          <th scope="col">{H.pos}</th>
          <th scope="col" className={p.tableTeam}>{H.team}</th>
          <th scope="col">{H.p}</th>
          <th scope="col" className={p.tableWide}>{H.w}</th>
          <th scope="col" className={p.tableWide}>{H.d}</th>
          <th scope="col" className={p.tableWide}>{H.l}</th>
          <th scope="col">{H.gd}</th>
          <th scope="col">{H.pts}</th>
        </tr>
      </thead>
      <tbody>
        {(t.standings ?? []).slice(0, rows).map((r) => (
          <tr key={r.team} className={cx(r.pos === 1 && p.rowTop, r.team === t.joinedAs && p.rowMine)}>
            <td>{r.pos}</td>
            <th scope="row" className={p.tableTeam}>{r.team}</th>
            <td>{r.p}</td>
            <td className={p.tableWide}>{r.w}</td>
            <td className={p.tableWide}>{r.d}</td>
            <td className={p.tableWide}>{r.l}</td>
            <td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
            <td className={p.tablePts}>{r.pts}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The results card a finished league goes out as (CLAUDE.md: every share carries its design), leaning to the pointer. */
export function ResultsCard({ t = LEAGUE }: { t?: Tournament }) {
  const R = site.pagesUi.tournaments.results;
  const top = (t.standings ?? []).slice(0, 3);
  return (
    <Tilt lean={4} className={p.resultsTilt}>
      <figure className={p.results}>
        <div className={p.resultsTop}>
          <Logo size={20} />
          <span className={p.resultsKind}>{R.title}</span>
        </div>
        <p className={p.resultsName}>{t.name}</p>
        <div className={p.resultsWinner}>
          <span className={p.resultsLabel}>{R.champions}</span>
          <span className={p.resultsTeam}>{t.winner}</span>
        </div>
        <ol className={p.resultsRows}>
          {top.map((r) => (
            <li key={r.team}>
              <span className={p.resultsPos}>{r.pos}</span>
              <span className={p.resultsRowTeam}>{r.team}</span>
              <span className={p.resultsPts}>{en.tournaments.glance.pts(r.pts)}</span>
            </li>
          ))}
        </ol>
        <figcaption className={p.resultsFoot}>{site.inline([t.organiser.name, en.sport.football5])}</figcaption>
      </figure>
    </Tilt>
  );
}

/** Who it's for, in big type rows; a Chalk band rises behind the row under the pointer and the words turn Black. */
export function TypeRows({ items }: { items: readonly string[] }) {
  return (
    <ul className={p.typeRows}>
      {items.map((it, i) => (
        <Reveal as="li" key={it} index={i} className={p.typeRow}>
          <span className={p.typeWord}>{it}</span>
          <Icon name="chevron" size={32} className={p.typeIcon} />
        </Reveal>
      ))}
    </ul>
  );
}

const ACCOLADES = ["mvp", "topScorer", "cleanSheets", "champions"] as const;

/** janeb's awards list: hairline rows, the name on the left and how it's earned on the right. */
export function Awards() {
  const A = en.progress.accolades;
  return (
    <ul className={p.awards}>
      {ACCOLADES.map((k, i) => (
        <Reveal as="li" key={k} index={i} className={p.award}>
          <span className={p.awardName}>{tie(A[k].name)}</span>
          <span className={p.awardHow}>{tie(A[k].how)}</span>
        </Reveal>
      ))}
    </ul>
  );
}
