import { Logo } from "@arena/brand";
import { PhoneFrame } from "../PhoneFrame";
import type { TileData } from "../data";
import s from "./tile.module.css";

/** Tile B · Editorial, poster-led. Stub: the visual designer replaces this with the nine pieces in studio/tiles/brief.md. */
export function TileB({ data }: { data: TileData }) {
  return (
    <div className={s.root}>
      <PhoneFrame>
        <div className={s.stub}>
          <Logo size={28} />
          <h1 className="t-display-l">{data.headline}</h1>
          <p className="t-body" style={{ color: "var(--color-text-secondary)" }}>{data.support}</p>
        </div>
      </PhoneFrame>
    </div>
  );
}
