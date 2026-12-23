import { useState } from "react";
import { MapPin } from "@arena/brand";
import { ARENAS } from "@arena/mocks";
import { ArenaCard, ArenaCardSkeleton, ArenaRow, Button, Cluster, MapMarker, MapPeekCard, PeekRail, ROW_INSET, Rows } from "@arena/ui-web";
import { A } from "./data";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

/** A map card that can be put away: swipe it down by the grabber, press Close, or Escape. It leaves, then this brings it back. */
function PutAway() {
  const [shown, setShown] = useState(true);
  return (
    <div className={s.phone}>
      {shown ? <MapPeekCard arena={A.live} nextFree="7 pm" onBook={() => {}} onOpen={() => {}} onClose={() => setShown(false)} /> : <Button variant="secondary" size="m" onClick={() => setShown(true)}>Show the card again</Button>}
    </div>
  );
}

export function Arenas() {
  const [saved, setSaved] = useState(true);
  const [sel, setSel] = useState(A.live.id);
  return (
    <Section id="arenas" title="Arenas" note="One arena per row at full width · the photo is the card">
      <div className={s.phones}>
        <Spec label="Feed card · live · saved"><div className={s.phone}><ArenaCard arena={A.live} saved={saved} onSave={() => setSaved((v) => !v)} onOpen={() => {}} priority /></div></Spec>
        <Spec label="Feed card · available"><div className={s.phone}><ArenaCard arena={A.available} onSave={() => {}} onOpen={() => {}} /></div></Spec>
        <Spec label="Feed card · no photos yet"><div className={s.phone}><ArenaCard arena={A.noPhoto} onSave={() => {}} onOpen={() => {}} /></div></Spec>
        <Spec label="Feed card · full today"><div className={s.phone}><ArenaCard arena={A.full} onOpen={() => {}} /></div></Spec>
        <Spec label="Feed card · loading"><div className={s.phone}><ArenaCardSkeleton /></div></Spec>
        <Spec label="List rows · quiet dividers"><div className={s.phone}><Rows inset={ROW_INSET}>{[A.live, A.hoops, A.padel, A.closed, A.ask].map((a) => <ArenaRow key={a.id} arena={a} onOpen={() => {}} />)}</Rows></div></Spec>
      </div>
      <div className={s.specs}>
        <Spec label="Map · pins by sport and status · a cluster · the peek rail" wide>
          <div className={s.map}>
            <div className={s.mapPins}>
              {ARENAS.slice(0, 8).filter((a, i, l) => l.findIndex((b) => b.sport === a.sport && b.status === a.status) === i).map((a) => (
                <MapMarker key={a.id} arena={a} selected={sel === a.id} onSelect={() => setSel(a.id)} />
              ))}
              <MapPin sport="padel" status="ask" size={40} />
              <Cluster count={12} live={3} onExpand={() => {}} />
              <Cluster count={4} live={0} onExpand={() => {}} />
            </div>
            <PeekRail label="Arenas near this pin">
              {[A.live, A.hoops, A.padel].map((a) => <MapPeekCard key={a.id} arena={a} nextFree={a === A.live ? "7 pm" : a === A.hoops ? "6 pm" : undefined} onBook={() => {}} onOpen={() => {}} />)}
            </PeekRail>
          </div>
        </Spec>
        <Spec label="Map card · put away: swipe down by the grabber · Close (44 px) · Escape"><PutAway /></Spec>
      </div>
    </Section>
  );
}
