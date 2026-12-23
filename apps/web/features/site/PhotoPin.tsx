// The Live Pin as a picture frame (brand poster 01): a photo cut to the pin's own outline, the cut ring at its shoulder
// and the big Signal dot in it. The outline is the brand's drawing (@arena/brand HEAD_PATH) as an SVG clipPath in the
// box's own units, so the frame scales with its box; every edge is hard. The ring is the ground's colour, so it reads
// as a cut. Motion is the page's to give: the frame, the photo and the dot carry classes the page animates.
import { useId } from "react";
import { DOT, HEAD_PATH, MARK_BOX } from "@arena/brand";
import p from "./photo-pin.module.css";

/** A circle at the dot's centre, as percentages of the mark box (left and width of its width, top of its height). */
function disc(r: number) {
  return {
    left: `${((DOT.cx - r - MARK_BOX.x) / MARK_BOX.w) * 100}%`,
    top: `${((DOT.cy - r - MARK_BOX.y) / MARK_BOX.h) * 100}%`,
    width: `${((2 * r) / MARK_BOX.w) * 100}%`,
  };
}

export function PhotoPin({ src, srcSet, sizes, alt, position, className, frameClassName, photoClassName, dotClassName }: {
  src: string; srcSet?: string; sizes?: string; alt: string;
  /** Where the photo sits in the frame (object-position). */
  position?: string;
  className?: string; frameClassName?: string; photoClassName?: string; dotClassName?: string;
}) {
  const clip = `pin-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const join = (...c: Array<string | undefined>) => c.filter(Boolean).join(" ");
  return (
    <figure className={join(p.pin, className)}>
      <svg className={p.defs} width="0" height="0" aria-hidden="true" focusable="false">
        <clipPath id={clip} clipPathUnits="objectBoundingBox">
          <path d={HEAD_PATH} transform={`scale(${1 / MARK_BOX.w} ${1 / MARK_BOX.h}) translate(${-MARK_BOX.x} ${-MARK_BOX.y})`} />
        </clipPath>
      </svg>
      <div className={join(p.frame, frameClassName)} style={{ clipPath: `url(#${clip})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images */}
        <img className={join(p.photo, photoClassName)} src={src} srcSet={srcSet} sizes={sizes} alt={alt} style={{ objectPosition: position }} fetchPriority="high" decoding="async" />
      </div>
      <span className={p.cut} style={disc(DOT.ring)} aria-hidden="true" />
      <span className={join(p.dot, dotClassName)} style={disc(DOT.r)} aria-hidden="true" />
    </figure>
  );
}
