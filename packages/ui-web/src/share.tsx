"use client";
// The share dialog on the web (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena
// to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)"). It shows
// exactly what goes: the card as the link preview draws it, the words and the link; then Copy link, Save image and
// Share, the one action. Share sends the story picture with the words where the browser can share files, else the
// link (its preview is the card), else copies it. States: the card loading, sharing, shared, failed, offline (Copy link
// still works) and a thing made after the build (the kind's own card until its own is drawn). Focus moves in on open,
// stays inside, and goes back to the button that opened it.
import { useEffect, useId, useRef, useState } from "react";
import { useExit } from "./exit";
import { shareImagePath, shareKindImagePath, type ShareItem } from "@arena/api";
import { en } from "@arena/copy";
import { Button, IconButton } from "./Button";
import { Banner } from "./feedback";
import { cx } from "./cx";
import s from "./share.module.css";

const S = en.share.sheet;
type Nav = Navigator & { canShare?: (d: ShareData) => boolean };
type Phase = "idle" | "sharing" | "shared" | "copied" | "saved" | "failed";

const shortUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const fileName = (item: ShareItem) => `arena-${item.kind}-${item.id || "card"}.png`.toLowerCase();

/** The card's picture: the item's own once the build has drawn it, else its kind's. */
export const shareImageSrc = (item: ShareItem, size: "og" | "story", origin = "") =>
  `${origin}${item.built ? shareImagePath(item.kind, item.id, size) : shareKindImagePath(item.kind, size)}`;

export function ShareDialog({ open, item: itemIn, onClose, origin = "" }: { open: boolean; item: ShareItem | null; onClose: () => void; origin?: string }) {
  // The dialog keeps its item and stays mounted for its exit (a fade), then goes.
  const lastItem = useRef(itemIn);
  if (itemIn) lastItem.current = itemIn;
  const item = itemIn ?? lastItem.current;
  const { mounted, closing } = useExit(open);
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<"loading" | "ready" | "missing">("loading");
  const [phase, setPhase] = useState<Phase>("idle");
  const [story, setStory] = useState<Blob | null>(null);
  const [offline, setOffline] = useState(false);

  // Opening: reset, fetch the story picture ahead of the tap (Share must open inside the click), move focus in.
  useEffect(() => {
    if (!open || !item) return;
    setImg("loading");
    setPhase("idle");
    setStory(null);
    setOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    let live = true;
    if (item.built) {
      fetch(shareImageSrc(item, "story", origin))
        .then((r) => (r.ok && (r.headers.get("content-type") ?? "").startsWith("image/") ? r.blob() : Promise.reject(new Error("no image"))))
        .then((b) => { if (live) setStory(b); }, () => undefined);
    }
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    requestAnimationFrame(() => box.current?.querySelector<HTMLButtonElement>("[data-share]")?.focus());
    return () => { live = false; root.style.overflow = was; opener?.focus({ preventScroll: true }); };
  }, [open, item, origin]);

  if (!mounted || !item) return null;

  const words = `${item.text} ${item.url}`;
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
  };
  const share = async () => {
    setPhase("sharing");
    const nav = navigator as Nav;
    if (story && nav.canShare) {
      const file = new File([story], fileName(item), { type: "image/png" });
      if (nav.canShare({ files: [file] })) {
        try { await nav.share({ files: [file], title: item.title, text: words }); setPhase("shared"); return; }
        catch (e) { if ((e as Error).name === "AbortError") { setPhase("idle"); return; } }
      }
    }
    if (typeof nav.share === "function") {
      try { await nav.share({ title: item.title, text: item.text, url: item.url }); setPhase("shared"); return; }
      catch (e) { if ((e as Error).name === "AbortError") { setPhase("idle"); return; } }
    }
    setPhase((await copy(words)) ? "copied" : "failed");
  };
  const copyLink = async () => setPhase((await copy(item.url)) ? "copied" : "failed");
  const save = async () => {
    try {
      let blob: Blob | null = story;
      if (!blob) {
        const r = await fetch(shareImageSrc(item, "story", origin));
        if (!r.ok) throw new Error("no image");
        blob = await r.blob();
      }
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = fileName(item);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      setPhase("saved");
    } catch {
      setPhase("failed");
    }
  };
  // Tab stays inside the dialog; Escape closes it.
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
    if (e.key !== "Tab" || !box.current) return;
    const all = [...box.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
    const first = all[0];
    const last = all[all.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  };
  const done = phase === "shared" ? S.shared : phase === "copied" ? S.copied : phase === "saved" ? S.saved : null;

  return (
    <div className={cx(s.root, closing && s.closing)}>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={box} className={s.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKey}>
        <div className={s.head}>
          <h2 id={titleId} className="t-title-m">{S.title}</h2>
          <IconButton icon="close" label={S.close} tone="plain" onClick={onClose} />
        </div>
        <div className={cx(s.card, img === "loading" && s.cardLoading)}>
          {img !== "missing" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shareImageSrc(item, "og", origin)} alt={S.cardA11y(item.alt)} width={1200} height={630} className={cx(s.image, img === "ready" && s.imageIn)}
              onLoad={() => setImg("ready")} onError={() => setImg("missing")} />
          ) : (
            <div className={s.missing}><p className="t-label">{item.headline}</p><p className="t-caption">{item.line}</p></div>
          )}
        </div>
        <div className={s.words}>
          <p className="t-body">{item.text}</p>
          <p className={cx("t-caption", s.url)} aria-label={S.linkA11y(item.url)}>{shortUrl(item.url)}</p>
        </div>
        {!item.built && <p className={cx("t-caption", s.note)}>{S.noImage}</p>}
        {offline && <Banner tone="offline">{S.offline}</Banner>}
        {phase === "failed" && <Banner tone="warning">{S.failed}</Banner>}
        <p className={cx("t-caption", s.done)} role="status" aria-live="polite">{done ?? ""}</p>
        <div className={s.actions}>
          <Button variant="secondary" size="m" onClick={() => void copyLink()}>{S.copy}</Button>
          {item.built && !offline && <Button variant="secondary" size="m" icon="gallery" onClick={() => void save()}>{S.save}</Button>}
          <span className={s.spacer} />
          <Button data-share variant="primary" size="m" icon="share" loading={phase === "sharing"} onClick={() => void share()}>{S.share}</Button>
        </div>
      </div>
    </div>
  );
}
