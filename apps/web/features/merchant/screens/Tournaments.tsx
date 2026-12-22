"use client";
// The owner's tournaments, the way into W08 (Create tournament) and W09 (Manage tournament). One row per tournament:
// name, format · day · arena, teams in against spots, the status as symbol + label. Current first, then past. A draft
// opens the stepper where it was left; everything else opens its manage page. One primary action: Create tournament.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { en } from "@arena/copy";
import { day } from "@arena/format";
import { Banner, Button, EmptyState, Icon, Skeleton, cx } from "@arena/ui-web";
import { useOwner } from "../data";
import { useDeskTournaments, type DeskSummary } from "../data-tournaments";
import { PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantUi } from "../ui";
import { DeskStatusBadge } from "./TournamentParts";
import sh from "../shared.module.css";
import s from "./tournaments.module.css";

const W = en.merchantWeb;
const D = W.tournamentDesk;
const PAST = new Set(["finished", "cancelled"]);

export const hrefFor = (t: Pick<DeskSummary, "id" | "status">) => (t.status === "draft" ? `/m/tournaments/new?draft=${t.id}` : `/m/tournaments/${t.id}`);
export const dates = (t: Pick<DeskSummary, "start" | "end">) => (day(t.start) === day(t.end) ? day(t.start) : `${day(t.start)} to ${day(t.end)}`);

export function Tournaments() {
  const router = useRouter();
  const ui = useMerchantUi();
  const owner = useOwner();
  const q = useDeskTournaments();
  const create = () => router.push("/m/tournaments/new");
  const unverified = owner.data ? !owner.data.verified : false;

  return (
    <QueryState
      q={q}
      skeleton={<ListSkeleton />}
      isEmpty={(d) => d.length === 0}
      empty={
        <div className={s.page}>
          <PageHead title={D.title} />
          <Panel><EmptyState title={D.emptyTitle} body={D.emptyBody} action={D.create} actionVariant="go" onAction={create} /></Panel>
        </div>
      }
    >
      {(all) => {
        const rows = all.filter((t) => !ui.arenaId || t.arenaId === ui.arenaId).sort((a, b) => order(a) - order(b) || a.start.localeCompare(b.start));
        const current = rows.filter((t) => !PAST.has(t.status));
        const past = rows.filter((t) => PAST.has(t.status)).sort((a, b) => b.start.localeCompare(a.start));
        const drafts = current.filter((t) => t.status === "draft").length;
        return (
          <div className={s.page}>
            <PageHead title={D.title} line={D.count(current.length - drafts, drafts)}>
              <Button variant="go" size="m" icon="plus" onClick={create}>{D.create}</Button>
            </PageHead>
            {unverified && <Banner tone="pending" action={D.getVerified} onAction={() => router.push("/m/badge")}>{D.reviewNote}</Banner>}
            {current.length > 0 && <Group title={D.groups.current} rows={current} />}
            {past.length > 0 && <Group title={D.groups.past} rows={past} />}
          </div>
        );
      }}
    </QueryState>
  );
}

/** Live first, then what needs the owner (rejected, pending), then published by date, then drafts. */
const order = (t: DeskSummary) => ({ live: 0, rejected: 1, pending: 2, published: 3, draft: 4, finished: 5, cancelled: 6 })[t.status];

function Group({ title, rows }: { title: string; rows: DeskSummary[] }) {
  return (
    <section className={s.group} aria-label={title}>
      <SectionHead title={title} />
      <Panel pad={false}>
        <ul className={s.list}>
          {rows.map((t) => <Row key={t.id} t={t} />)}
        </ul>
      </Panel>
    </section>
  );
}

function Row({ t }: { t: DeskSummary }) {
  const share = t.teamsTotal ? Math.min(1, t.teamsIn / t.teamsTotal) : 0;
  const line = D.line(D.formats[t.format], dates(t), t.arenaName);
  return (
    <li>
      <Link href={hrefFor(t)} className={s.row}>
        <span className={s.main}>
          <span className="t-body-strong">{t.name}</span>
          <span className={cx("t-caption", sh.secondary)}>{line}</span>
        </span>
        <span className={s.teams}>
          {t.winner ? (
            <span className={cx("t-caption", sh.secondary)}>{D.won(t.winner)}</span>
          ) : t.status === "draft" || t.status === "rejected" ? (
            <span className={cx("t-caption", sh.secondary)}>{D.teamsTotal(t.teamsTotal)}</span>
          ) : (
            <>
              <span className={cx("t-caption", sh.secondary)}>{D.teamsIn(t.teamsIn, t.teamsTotal)}</span>
              <span className={s.meter} aria-hidden="true"><span className={s.meterFill} style={{ transform: `scaleX(${share})` }} /></span>
            </>
          )}
        </span>
        <span className={s.state}><DeskStatusBadge status={t.status} /></span>
        <Icon name="chevron" size={20} className={cx(sh.secondary, s.chev)} />
      </Link>
    </li>
  );
}

function ListSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}>
        <Skeleton width={200} height={30} />
        <Skeleton width={180} height={20} />
      </div>
      <div className={s.group}>
        <Skeleton width={120} height={24} />
        <Panel>
          <div className={s.skeletonRows} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className={sh.skeleton}>
                <Skeleton width={240} height={20} />
                <Skeleton width={320} height={16} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
