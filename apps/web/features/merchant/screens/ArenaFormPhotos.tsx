"use client";
// The photo uploader: drop files on the section or choose them, each uploads with its own progress, the first photo is
// the cover. Reorder by dragging a tile, or from its menu by keyboard (Make cover · Move earlier · Move later · Remove).
// Tiles glide to their new place (FLIP on transform). A failed upload says so and offers Try again.
import { useLayoutEffect, useRef, useState, type DragEvent } from "react";
import { en } from "@arena/copy";
import { Button, Icon, cx } from "@arena/ui-web";
import { MAX_PHOTOS, newId, uploadPhoto, type DraftPhoto } from "../data-arenas";
import { Menu } from "../shared";
import { useMerchantUi } from "../ui";
import s from "./arenaForm.module.css";

const E = en.merchantWeb.arenaEdit;
const TYPES = /^image\/(jpeg|png|webp)$/;
type SetPhotos = (fn: (list: DraftPhoto[]) => DraftPhoto[]) => void;

const moveTo = (list: DraftPhoto[], id: string, to: number) => {
  const from = list.findIndex((p) => p.id === id);
  if (from < 0 || from === to) return list;
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, to)), 0, it!);
  return next;
};
const cssMs = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

export function Photos({ photos, setPhotos, name, error, id }: { photos: DraftPhoto[]; setPhotos: SetPhotos; name: string; error?: string; id: string }) {
  const ui = useMerchantUi();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  // FLIP: remember where each tile was (relative to the grid) and glide it from there after a reorder.
  const grid = useRef<HTMLUListElement>(null);
  const tiles = useRef(new Map<string, HTMLLIElement>());
  const rects = useRef(new Map<string, { x: number; y: number; w: number; h: number }>());
  const order = photos.map((p) => p.id).join(",");
  useLayoutEffect(() => {
    const g = grid.current?.getBoundingClientRect();
    if (!g) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = cssMs("--duration-change");
    const easing = getComputedStyle(document.documentElement).getPropertyValue("--easing-brand").trim() || "ease-out";
    tiles.current.forEach((el, key) => {
      const r = el.getBoundingClientRect();
      const now = { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height };
      const was = rects.current.get(key);
      if (was && !reduce && (Math.abs(was.x - now.x) > 1 || Math.abs(was.y - now.y) > 1)) {
        el.animate(
          [{ transformOrigin: "top left", transform: `translate(${was.x - now.x}px, ${was.y - now.y}px) scale(${was.w / now.w}, ${was.h / now.h})` }, { transformOrigin: "top left", transform: "none" }],
          { duration, easing },
        );
      }
      rects.current.set(key, now);
    });
  }, [order]);

  const upload = (ph: DraftPhoto) => {
    uploadPhoto((pct) => setPhotos((list) => list.map((p) => (p.id === ph.id ? { ...p, progress: pct } : p))))
      .then(() => setPhotos((list) => list.map((p) => (p.id === ph.id ? { ...p, state: "ready", progress: 100 } : p))))
      .catch(() => setPhotos((list) => list.map((p) => (p.id === ph.id ? { ...p, state: "failed" } : p))));
  };
  const add = (files: FileList | File[]) => {
    const all = [...files];
    const images = all.filter((f) => TYPES.test(f.type));
    const room = Math.max(0, MAX_PHOTOS - photos.length);
    const fresh: DraftPhoto[] = images.slice(0, room).map((f, i) => ({ id: newId("ph"), url: URL.createObjectURL(f), alt: E.photoAlt(name || E.previewName, photos.length + i + 1), state: "uploading", progress: 0 }));
    if (fresh.length) setPhotos((list) => [...list, ...fresh]);
    fresh.forEach(upload);
    const wrong = all.length - images.length;
    setNote(wrong ? E.wrongType(wrong) : images.length > room ? E.tooMany : null);
  };
  const retry = (ph: DraftPhoto) => {
    setPhotos((list) => list.map((p) => (p.id === ph.id ? { ...p, state: "uploading", progress: 0 } : p)));
    upload(ph);
  };
  const remove = (ph: DraftPhoto) => {
    const at = photos.findIndex((p) => p.id === ph.id);
    setPhotos((list) => list.filter((p) => p.id !== ph.id));
    ui.showToast(E.removed, { undo: () => setPhotos((list) => { const next = [...list]; next.splice(at, 0, ph); return next; }) });
  };

  // Files dropped anywhere on the section add photos; a tile dragged over another takes its place.
  const isFiles = (e: DragEvent) => e.dataTransfer.types.includes("Files");
  const onOver = (e: DragEvent<HTMLDivElement>) => {
    if (isFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; if (!over) setOver(true); }
    else if (dragId) e.preventDefault();
  };
  const onLeave = (e: DragEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); };
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    if (isFiles(e)) add(e.dataTransfer.files);
    setDragId(null);
  };
  const pick = () => input.current?.click();
  const full = photos.length >= MAX_PHOTOS;

  return (
    <div id={id} className={cx(s.photos, over && s.photosOver)} onDragOver={onOver} onDragLeave={onLeave} onDrop={onDrop}>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      {photos.length === 0 ? (
        <div className={s.drop}>
          <Icon name="gallery" size={32} className={s.dropIcon} />
          <span className={s.dropText}>
            <span className="t-body-strong">{E.drop}</span>
            <span className={cx("t-caption", s.secondary)}>{E.dropTypes}</span>
          </span>
          <Button variant="secondary" size="m" onClick={pick} data-focus>{E.choose}</Button>
        </div>
      ) : (
        <ul ref={grid} className={s.grid}>
          {photos.map((p, i) => (
            <li
              key={p.id}
              ref={(el) => { if (el) tiles.current.set(p.id, el); else tiles.current.delete(p.id); }}
              className={cx(s.tile, i === 0 && s.tileCover, dragId === p.id && s.tileDragging)}
              draggable={p.state === "ready"}
              onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", p.id); setDragId(p.id); }}
              onDragEnter={() => { if (dragId && dragId !== p.id) setPhotos((list) => moveTo(list, dragId, list.findIndex((x) => x.id === p.id))); }}
              onDragEnd={() => setDragId(null)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URLs and fixture photos, not optimisable */}
              <img className={s.tileImg} src={p.url} alt={p.alt} draggable={false} />
              {i === 0 && p.state === "ready" && <span className={cx("t-label", s.coverPill)}>{E.cover}</span>}
              {p.state === "uploading" && (
                <span className={s.tileVeil} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.progress} aria-label={p.alt}>
                  <span className={cx("t-label", "tnum")}>{E.uploading(p.progress)}</span>
                  <span className={s.bar}><span className={s.barOn} style={{ transform: `scaleX(${p.progress / 100})` }} /></span>
                </span>
              )}
              {p.state === "failed" && (
                <span className={cx(s.tileVeil, s.tileFailed)}>
                  <span className={cx("t-label", s.failedText)}><Icon name="alert" size={16} />{E.failed}</span>
                  <Button variant="secondary" size="s" onClick={() => retry(p)}>{E.retry}</Button>
                </span>
              )}
              <Menu
                className={s.tileMenu}
                label={E.photoMenu(i + 1)}
                align="end"
                button={() => <span className={s.tileMenuDot}><Icon name="more" size={20} /></span>}
                items={[
                  ...(i > 0 && p.state === "ready" ? [{ id: "cover", label: E.makeCover, icon: "star" as const, run: () => setPhotos((list) => moveTo(list, p.id, 0)) }] : []),
                  ...(i > 0 ? [{ id: "earlier", label: E.moveEarlier, icon: "back" as const, run: () => setPhotos((list) => moveTo(list, p.id, i - 1)) }] : []),
                  ...(i < photos.length - 1 ? [{ id: "later", label: E.moveLater, icon: "chevron" as const, run: () => setPhotos((list) => moveTo(list, p.id, i + 1)) }] : []),
                  { id: "remove", label: E.removePhoto, icon: "trash" as const, run: () => remove(p) },
                ]}
              />
            </li>
          ))}
          {!full && (
            <li className={s.tileAddItem}>
              <button type="button" className={s.tileAdd} onClick={pick} data-focus>
                <Icon name="plus" size={24} />
                <span className="t-label">{E.addMore}</span>
              </button>
            </li>
          )}
        </ul>
      )}
      {(error || note) && (
        <p className={cx("t-caption", s.error)} role="alert">
          <Icon name="alert" size={16} />
          {error ?? note}
        </p>
      )}
    </div>
  );
}
