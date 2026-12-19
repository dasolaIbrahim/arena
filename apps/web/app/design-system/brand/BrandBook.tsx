"use client";
// The Brand page (owner, 19 Dec 2026, 02:10: "brand identity module design, use this, the code is already in the cloud
// sessions", with the link to the artifact "ARENA brand identity"). It shows that brand book as published, from
// public/brand-book/ (see its README), inside the Floodlight shell. The app bar's tabs are the book's chapters:
// picking one scrolls the book there, and scrolling the book lights the chapter you are in.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppBar, useSubPage } from "../AppPage";
import s from "../ds.module.css";

// The chapters and the page each opens on (the book's own contents list). Videos sit between pages 61 and 62.
const CHAPTERS = [
  { id: "start", label: "Start", anchor: "p01" },
  { id: "logo", label: "Logo", anchor: "p06" },
  { id: "colour-and-type", label: "Colour and type", anchor: "p21" },
  { id: "system", label: "System", anchor: "p29" },
  { id: "in-use", label: "In use", anchor: "p38" },
  { id: "motion-and-voice", label: "Motion and voice", anchor: "p58" },
  { id: "videos", label: "Videos", anchor: "videos" },
  { id: "files", label: "Files", anchor: "p65" },
] as const;

/** The chapter a page belongs to: "p23" is in Colour and type, the video gallery is its own tab. */
function chapterOf(pageId: string): string {
  if (pageId === "videos") return "videos";
  const n = Number(pageId.slice(1));
  let found: string = CHAPTERS[0].id;
  for (const c of CHAPTERS) {
    if (c.anchor === "videos") continue;
    if (n >= Number(c.anchor.slice(1))) found = c.id;
  }
  return found;
}

const BOOK = "/brand-book/index.html?embed";

export function BrandBook() {
  const [active, choose, ready] = useSubPage(CHAPTERS);
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  // While a tab's jump is scrolling, the chapters it passes don't light up.
  const jumping = useRef(0);
  // The scroll reader needs the current chapter without re-subscribing on every change.
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const jump = useCallback((id: string, smooth: boolean) => {
    const doc = frame.current?.contentDocument;
    const anchor = CHAPTERS.find((c) => c.id === id)?.anchor;
    const target = anchor ? doc?.getElementById(anchor) : null;
    if (!target) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    jumping.current = Date.now() + 1200;
    target.scrollIntoView({ behavior: smooth && !still ? "smooth" : "auto", block: "start" });
  }, []);

  // Once the book has loaded, open it on the chapter the address asks for (/design-system/brand/#logo). Only once:
  // after that, changes come from the tabs or from scrolling.
  const opened = useRef(false);
  useEffect(() => {
    if (!loaded || !ready || opened.current) return;
    opened.current = true;
    if (active !== "start") jump(active, false);
  }, [loaded, ready, active, jump]);

  // Scrolling the book lights the chapter in view.
  useEffect(() => {
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (!loaded || !win || !doc) return;
    let queued = 0;
    const read = () => {
      queued = 0;
      if (Date.now() < jumping.current) return;
      const line = win.innerHeight * 0.35;
      let current = "p01";
      doc.querySelectorAll<HTMLElement>(".pgwrap, .vg").forEach((el) => {
        if (el.id && el.getBoundingClientRect().top <= line) current = el.id;
      });
      const id = chapterOf(current);
      if (id !== activeRef.current) choose(id);
    };
    const onScroll = () => {
      if (!queued) queued = win.requestAnimationFrame(read);
    };
    const onEnd = () => {
      jumping.current = 0;
    };
    win.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("scrollend", onEnd);
    return () => {
      win.removeEventListener("scroll", onScroll);
      win.removeEventListener("scrollend", onEnd);
      if (queued) win.cancelAnimationFrame(queued);
    };
  }, [loaded, choose]);

  const onChoose = (id: string) => {
    choose(id);
    jump(id, true);
  };

  return (
    <>
      <AppBar title="Brand" items={CHAPTERS} active={active} onChoose={onChoose} />
      <main id="ds-pane" role="tabpanel" aria-labelledby={`tab-${active}`} className={s.bookPane}>
        {ready && <iframe ref={frame} src={BOOK} title="ARENA brand book" onLoad={() => setLoaded(true)} />}
      </main>
    </>
  );
}
