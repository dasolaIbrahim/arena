"use client";
// The website's frame and home pieces (23 Dec 2026), from apps/web/features/site/: the label roll, the letter rise of the
// menu, the bank between pages, the brand's picture frames with the brand book's photos, the status board, the rolling
// sum, the bracket and the footer's big lockup. Each runs here as it does on /website/.
import { useEffect, useState, type CSSProperties } from "react";
import { site } from "@arena/copy";
import { PinMark } from "@arena/brand";
import { naira } from "@arena/format";
import { Chars, Frame, LabelRoll, pictureSrc, pictureSrcSet } from "../../features/site/motion";
import { Bracket } from "../../features/site/home/Bracket";
import { Rolling } from "../../features/site/home/Rolling";
import { StatusBoard } from "../../features/site/home/StatusBoard";
import { LiveScreen } from "../../features/site/LiveScreen";
import { FooterLogo } from "../../features/site/shell/FooterLogo";
import shell from "../../features/site/shell/shell.module.css";
import menu from "../../features/site/shell/menu.module.css";
import home from "../../features/site/home/home.module.css";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

/** The bank in a box: cover from the left, hold the name, lift away. */
function BankDemo() {
  const [state, setState] = useState<"idle" | "cover" | "lift">("idle");
  useEffect(() => {
    if (state === "cover") { const t = setTimeout(() => setState("lift"), 900); return () => clearTimeout(t); }
    if (state === "lift") { const t = setTimeout(() => setState("idle"), 500); return () => clearTimeout(t); }
  }, [state]);
  return (
    <div style={{ position: "relative", width: "100%", height: 240, overflow: "hidden", borderRadius: "var(--radius-lg)", background: "var(--color-surface-base)" }}>
      <button type="button" className="t-label" onClick={() => setState("cover")} style={{ position: "absolute", inset: "auto auto var(--space-4) var(--space-4)", minHeight: 44, padding: "0 var(--space-5)", borderRadius: "var(--radius-pill)", border: 0, background: "var(--color-surface-raised)", color: "var(--color-text-primary)", cursor: "pointer" }}>
        Play the bank
      </button>
      <div className={shell.bank} data-state={state} data-from="left" data-contained="" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <span key={i} className={shell.column} style={{ "--k": i } as CSSProperties} />)}
        <div className={shell.bankLabel} data-on={state === "cover" || undefined}>
          <PinMark size={48} />
          <span className={shell.bankName}>{site.menu.pages[1]?.label}</span>
        </div>
      </div>
    </div>
  );
}

/** A menu row whose letters rise, replayed on demand. */
function MenuRowDemo() {
  const [run, setRun] = useState(0);
  const page = site.menu.pages[2]!;
  return (
    <div className={menu.menu} data-state="in" style={{ position: "static", display: "block", overflow: "visible", zIndex: "auto" }} key={run}>
      <ul className={menu.list} style={{ width: "100%" }}>
        <li className={menu.item} style={{ "--r": 0 } as CSSProperties}>
          <a className={menu.row} href="#website" onClick={(e) => { e.preventDefault(); setRun((n) => n + 1); }}>
            <span className={menu.title}>
              <span className="sr-only">{page.label}</span>
              <span className={menu.mask}><Chars text={page.label} charClassName={menu.char} /></span>
            </span>
            <span className={menu.hint}>{page.hint}</span>
          </a>
        </li>
      </ul>
    </div>
  );
}

function RollDemo() {
  const [run, setRun] = useState(0);
  return (
    <button type="button" onClick={() => setRun((n) => n + 1)} style={{ border: 0, background: "none", color: "inherit", cursor: "pointer", padding: 0 }}>
      <span className="t-display-l" style={{ display: "block" }} key={run}><Rolling value={naira(1287500)} /></span>
    </button>
  );
}

export function WebsiteKit() {
  return (
    <Section id="website" title="Website" note="The frame and home of /website/ (23 Dec 2026): every effect is reproduced from a named studio reference in our own code, on plain grounds with the brand book's photos in the brand's frames.">
      <div className={s.specs}>
        <Spec label="Label roll · nav links, buttons, footer links (oko, agenciex, janeb)">
          <a href="#website" className="t-label" style={{ color: "var(--color-text-primary)", textDecoration: "none" }}><LabelRoll>{site.tryIt.label}</LabelRoll></a>
          <a href="#website" className={home.pill} style={{ marginTop: 0 }}><LabelRoll>{site.home.players.buttons?.[0]?.label ?? ""}</LabelRoll></a>
        </Spec>
        <Spec label="Menu row · letters rise 12 ms apart (milastone) · click to replay">
          <MenuRowDemo />
        </Spec>
        <Spec label="The bank · two lamps per column, Night leads (joyful-studies' two-layer wipe)" wide>
          <BankDemo />
        </Spec>
        <Spec label="Picture frames · Pin (the face in the head) · Arch (places) · rounded (brand book p 31-53)" wide>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-end", width: "100%" }}>
            <div style={{ width: 180 }}><Frame shape="pin" tile="phone-wall" alt="" sizes="180px" position="50% 12%" /></div>
            <div style={{ width: 200 }}><Frame shape="arch" tile="hoop-night" alt="" sizes="200px" ratio="4 / 5" /></div>
            <div style={{ width: 320 }}><Frame shape="rounded" tile="court-floodlight" alt="" sizes="320px" ratio="16 / 9" /></div>
          </div>
        </Spec>
        <Spec label="Live screen · every product screen moves the way the app moves: a tap, the next screen pushes in, then back to the first (owner, 23 Dec 2026)">
          <div style={{ width: 220, borderRadius: "var(--radius-xl)", overflow: "hidden" }}>
            <LiveScreen frames={["find", "book", "play"]} taps={[{ x: 46, y: 55 }, { x: 76, y: 93 }]} alt="Find a pitch, pick a time, then check in" sizes="220px" />
          </div>
        </Spec>
        <Spec label="Status board · the legend lights with the scroll, each pin drops as its word lights (halvorne, oko)" wide>
          <div style={{ width: "100%" }}><StatusBoard cards={site.home.live.cards ?? []} src={pictureSrc("courts-above", 1280)} srcSet={pictureSrcSet("courts-above")} /></div>
        </Spec>
        <Spec label="Rolling sum · the rightmost digit first (milastone, spinn) · click to replay">
          <RollDemo />
        </Spec>
        <Spec label="Bracket · drawn round by round, the champion's pin lights">
          <div style={{ width: "100%" }}><Bracket /></div>
        </Spec>
        <Spec label="Footer lockup · scrubbed by how much of it is in view, the dot lights last (cursr, spinn, oko)" wide>
          <div style={{ width: "100%", padding: "var(--space-6)" }}><FooterLogo /></div>
        </Spec>
      </div>
    </Section>
  );
}
