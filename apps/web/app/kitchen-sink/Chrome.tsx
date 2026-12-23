import { useState } from "react";
import { en } from "@arena/copy";
import { TAB_ICON } from "@arena/icons";
import { BottomSheet, Button, Dialog, FloatingTabBar, Glass, PriceBreakdown, type Tab, ScrollCue } from "@arena/ui-web";
import { A, PRICE } from "./data";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

type K = keyof typeof TAB_ICON;
const TABS: Tab<K>[] = (Object.keys(TAB_ICON) as K[]).map((k) => ({ key: k, label: en.tabs[k], icon: TAB_ICON[k] }));

export function Chrome() {
  const [tab, setTab] = useState<K>("home");
  const [hidden, setHidden] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState(false);
  return (
    <Section id="chrome" title="Glass and chrome" note="Glass only on floating chrome · content stays solid">
      <div className={s.specs}>
        <Spec label="Glass · bar · control · card · over a photo" wide>
          <div className={s.photoStage}>
            <img src="/tiles/night-run.jpg" alt="" />
            <Glass variant="bar" className={s.glassDemo}><span className="t-label">Bar</span></Glass>
            <Glass variant="control" className={s.glassDemo}><span className="t-label">Control</span></Glass>
            <Glass variant="card" className={s.glassCard}><span className="t-body">Card · the peek card and the checkout bar</span></Glass>
          </div>
        </Spec>
        <Spec label="Scroll cue · while more waits below · gone once the page moves · tap goes most of a screen down">
          <ScrollCue label={en.hub.scroll} inline />
        </Spec>
        <Spec label="Tab bar · icons only · the lens slides · hides on scroll">
          <div className={s.phoneShort}>
            <FloatingTabBar tabs={TABS} value={tab} onChange={setTab} hidden={hidden} label="Main" className={s.inFrame} />
          </div>
          <Button variant="secondary" size="s" onClick={() => setHidden((h) => !h)}>{hidden ? "Show" : "Hide"} the tab bar</Button>
        </Spec>
        <Spec label="Bottom sheet · drag the header down to dismiss">
          <Button variant="secondary" size="m" onClick={() => setSheet(true)}>Open the sheet</Button>
          <span className={`t-caption ${s.note}`}>Command palette: press ⌘K</span>
        </Spec>
        <Spec label="Dialog · a question and its actions · Esc closes · focus returns to the opener">
          <Button variant="secondary" size="m" onClick={() => setDialog(true)}>Open the dialog</Button>
        </Spec>
      </div>
      <Dialog open={dialog} onClose={() => setDialog(false)} title="Release Pitch B?" tone="alert"
        actions={<><Button variant="ghost" size="m" onClick={() => setDialog(false)}>Cancel</Button><Button variant="danger" size="m" onClick={() => setDialog(false)} data-autofocus>Release</Button></>}>
        <p className="t-body">Nobody has checked in for the 7 pm booking.</p>
      </Dialog>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Your booking" footer={<Button variant="go" block price="₦12,875" onClick={() => setSheet(false)}>Pay</Button>}>
        <PriceBreakdown price={PRICE} policy={A.live.cancellationPreset} paymentMode={A.live.paymentMode} />
      </BottomSheet>
    </Section>
  );
}
