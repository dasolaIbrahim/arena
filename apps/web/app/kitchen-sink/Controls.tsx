import { useState } from "react";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { Avatar, AvatarStack, Button, Chip, HoldButton, IconButton, Input, OtpField, ProgressSteps, RatingStars, SegmentedControl, Skeleton } from "@arena/ui-web";
import { PRICE } from "./data";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

export function Buttons() {
  return (
    <Section id="buttons" title="Buttons" note="One main button per screen, in Signal">
      <div className={s.specs}>
        <Spec label="Go · L · with price" wide>
          <div className={s.col}>
            <Button variant="go" block price={naira(PRICE.total.amount)}>{en.book.pay("").trim()}</Button>
          </div>
        </Spec>
        <Spec label="Variants · M"><Button variant="go" size="m">Book</Button><Button variant="secondary" size="m">Share</Button><Button variant="ghost" size="m">Not now</Button><Button variant="danger" size="m">Release</Button></Spec>
        <Spec label="Sizes · L 56 · M 48 · S 36"><Button size="l" variant="secondary">Large</Button><Button size="m" variant="secondary">Medium</Button><Button size="s" variant="secondary">Small</Button></Spec>
        <Spec label="Leading icon"><Button variant="secondary" size="m" icon="share">{en.actions.share}</Button><Button variant="secondary" size="m" icon="location">{en.actions.directions}</Button></Spec>
        <Spec label="Loading keeps its width"><Button variant="go" size="m" loading>Book</Button><Button variant="secondary" size="m" loading>Share</Button></Spec>
        <Spec label="Disabled says why"><Button variant="go" size="m" disabled reason="Pick a time first" id="ks-dis">Book</Button></Spec>
        <Spec label="Icon buttons · base · plain · glass"><IconButton icon="menu" label="Menu" /><IconButton icon="close" label="Close" tone="plain" /><IconButton icon="share" label="Share" tone="glass" /></Spec>
      </div>
    </Section>
  );
}

export function Holds() {
  const [n, setN] = useState(0);
  return (
    <Section id="hold" title="Hold button" note="Press and hold · the ring fills in 0.9 s · let go early and it springs back">
      <div className={s.specs}>
        <Spec label="Check in"><HoldButton key={`a${n}`} label={en.checkIn.hold} doneLabel={en.checkIn.live("Pitch A")} icon="scan" onComplete={() => {}} /></Spec>
        <Spec label="Destructive owner action"><HoldButton key={`b${n}`} label="Hold to release" doneLabel="Released" icon="close" tone="danger" onComplete={() => {}} /></Spec>
        <Spec label="Reset"><Button variant="secondary" size="s" onClick={() => setN((x) => x + 1)}>Reset both</Button></Spec>
      </div>
    </Section>
  );
}

export function Inputs() {
  const [otp, setOtp] = useState("4417");
  const [wrong, setWrong] = useState("381920");
  return (
    <Section id="inputs" title="Inputs" note="Label above · helper or error below · the error says what to do">
      <div className={s.specs}>
        <Spec label="Phone"><div className={s.col}><Input label={en.auth.phoneTitle} prefix="+234" placeholder="803 123 4417" inputMode="tel" helper={en.auth.phoneHint} /></div></Spec>
        <Spec label="Money"><div className={s.col}><Input label="Price per hour" prefix="₦" defaultValue="12,500" inputMode="numeric" /></div></Spec>
        <Spec label="Error"><div className={s.col}><Input label={en.auth.phoneTitle} prefix="+234" defaultValue="803 12" error="Enter all 10 digits after +234" /></div></Spec>
        <Spec label="Disabled"><div className={s.col}><Input label="Venue" defaultValue="Legends Court" disabled /></div></Spec>
        <Spec label="Code · typing"><div className={s.col}><OtpField label={en.auth.codeTitle} value={otp} onChange={setOtp} resendIn={42} resendLabel={en.auth.resend} resendInLabel={en.auth.resendIn} onResend={() => {}} /></div></Spec>
        <Spec label="Code · wrong"><div className={s.col}><OtpField label={en.auth.codeTitle} value={wrong} onChange={setWrong} state="wrong" error={en.errors.otp_wrong} resendIn={0} resendLabel={en.auth.resend} resendInLabel={en.auth.resendIn} onResend={() => {}} /></div></Spec>
        <Spec label="Code · success"><div className={s.col}><OtpField label={en.auth.codeTitle} value="602114" onChange={() => {}} state="success" resendIn={0} resendLabel={en.auth.resend} resendInLabel={en.auth.resendIn} onResend={() => {}} /></div></Spec>
      </div>
    </Section>
  );
}

export function Choices() {
  const [sport, setSport] = useState("football5");
  const [dur, setDur] = useState("60");
  const [stars, setStars] = useState(4);
  return (
    <Section id="choices" title="Chips, segments, people" note="Selected is the quiet tone, never white">
      <div className={s.specs}>
        <Spec label="Filter chips" wide>
          {(["football5", "basketball", "padel", "tennis", "volleyball"] as const).map((k) => (
            <Chip key={k} selected={sport === k} onClick={() => setSport(k)} count={k === "football5" ? 18 : undefined}>{en.sport[k]}</Chip>
          ))}
        </Spec>
        <Spec label="Segmented control"><div className={s.col}><SegmentedControl label={en.book.duration} value={dur} onChange={setDur} options={[{ value: "60", label: "1 hour" }, { value: "90", label: "90 min" }, { value: "120", label: "2 hours" }]} /></div></Spec>
        <Spec label="Avatars · 56 · 40 · 32 · 24 · no photo"><Avatar name="Tobi Adeyemi" src="/tiles/avatar.jpg" size={56} /><Avatar name="Tobi Adeyemi" src="/tiles/avatar.jpg" size={40} /><Avatar name="Tobi Adeyemi" src="/tiles/avatar.jpg" size={32} /><Avatar name="Tobi Adeyemi" src="/tiles/avatar.jpg" size={24} /><Avatar name="Kemi Bello" size={40} /></Spec>
        <Spec label="Avatar stack"><AvatarStack people={[{ name: "Tobi Adeyemi", src: "/tiles/avatar.jpg" }, { name: "Kemi Bello" }, { name: "Seyi Okafor" }, { name: "Ada Eze" }]} total={15} more={(n) => `+${n} players`} /></Spec>
        <Spec label="Rating · display (half steps) · input"><RatingStars value={4.5} label="4.5 out of 5" /><RatingStars value={stars} onChange={setStars} label="Rate this arena" /></Spec>
        <Spec label="Progress steps"><div className={s.col}><ProgressSteps total={4} current={2} label="Step 2 of 4 · Your NIN" /></div></Spec>
        <Spec label="Skeleton"><div className={s.col}><Skeleton height={20} width="70%" /><Skeleton height={14} width="45%" /></div></Spec>
      </div>
    </Section>
  );
}
