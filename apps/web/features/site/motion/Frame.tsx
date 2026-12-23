"use client";
// The brand's picture containers (docs/15, the poster grammar): the Pin (the photo inside the Live Pin's head, once per
// layout, large), the Arch (places) and the rounded rectangle (everything else). A brand-book photo or a /tiles stand-in
// with its size and srcset, lazy unless `priority`. Inside a link the photo grows to 1.04 in its frame on hover (the frame never moves).
// `depth` adds the scroll depth; `caption` sits on a solid band under the photo, never on it. No scrim, no tint.
import { useId, type CSSProperties, type ReactNode } from "react";
import { HEAD_PATH } from "@arena/brand";
import { cx } from "@arena/ui-web";
import { ScrollDepth } from "./ScrollDepth";
import { pictureSize, pictureSrc, pictureSrcSet, type PictureName } from "./tiles";
import m from "./motion.module.css";

/** The head's box in the 48-unit grid: x 6 to 42, y 4 to the tip at 46.5. */
const HEAD = { x: 6, y: 4, w: 36, h: 42.5 } as const;

export function Frame({ shape, tile, alt, sizes, ratio, priority, caption, depth, position, className }: {
  shape: "pin" | "arch" | "rounded"; tile: PictureName; alt: string; sizes: string; ratio?: string; priority?: boolean;
  caption?: ReactNode; depth?: 0.1 | 0.25 | 0.45; position?: string; className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [w, h] = pictureSize(tile);
  // The pin keeps the head's own proportions; the others default to 4:5.
  const aspect = shape === "pin" ? `${HEAD.w} / ${HEAD.h}` : (ratio ?? "4 / 5");
  const [aw, ah] = aspect.split("/").map((n) => Number(n.trim()));
  const style = { "--frame-ratio": aspect, "--arch-y": `${(50 * (aw ?? 4)) / (ah ?? 5)}%`, ...(shape === "pin" ? { clipPath: `url(#pin${id})` } : null) } as CSSProperties;
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; srcset is ours
    <img className={m.frameImg} src={pictureSrc(tile)} srcSet={pictureSrcSet(tile)} sizes={sizes} width={w} height={h} alt={alt}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" style={position ? { objectPosition: position } : undefined} />
  );
  return (
    <figure className={cx(m.frame, className)} data-shape={shape}>
      {shape === "pin" && (
        <svg width="0" height="0" className={m.frameDefs} aria-hidden="true" focusable="false">
          <clipPath id={`pin${id}`} clipPathUnits="objectBoundingBox">
            <path d={HEAD_PATH} transform={`scale(${1 / HEAD.w} ${1 / HEAD.h}) translate(${-HEAD.x} ${-HEAD.y})`} />
          </clipPath>
        </svg>
      )}
      <div className={m.frameBox} style={style}>
        {depth ? <ScrollDepth depth={depth} className={m.frameDepth}>{img}</ScrollDepth> : img}
      </div>
      {caption && <figcaption className={m.frameCaption}>{caption}</figcaption>}
    </figure>
  );
}
