"use client";

import { useSearchParams } from "next/navigation";
import { Logo } from "@arena/brand";
import { ThemeFrame } from "../_shared/ThemeFrame";
import { tileData } from "./data";
import { TileA } from "./a/Tile";
import { TileB } from "./b/Tile";
import { TileC } from "./c/Tile";
import s from "./tiles.module.css";

const TILES = [
  { id: "a", name: "A · Faithful Floodlight", Tile: TileA },
  { id: "b", name: "B · Editorial, poster-led", Tile: TileB },
  { id: "c", name: "C · Minimal, Apple-calm", Tile: TileC },
] as const;

/** Phase 1: three style tiles side by side at 1440, stacked at 390. ?tile=a|b|c shows one. Dark only (owner: "arena is dark mode"). */
export function TilesPage() {
  const params = useSearchParams();
  const only = params.get("tile");
  const shown = only ? TILES.filter((t) => t.id === only) : TILES;
  return (
    <ThemeFrame toggle={false}>
      <main className={s.page}>
        <header className={s.head}>
          <Logo size={28} />
          <p className="t-caption" style={{ color: "var(--color-text-secondary)" }}>Phase 1 · style tiles · pick one</p>
        </header>
        <div className={s.tiles} data-count={shown.length}>
          {shown.map(({ id, name, Tile }) => (
            <section key={id} id={`tile-${id}`} className={s.tile} aria-label={name}>
              <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>{name}</h2>
              <Tile data={tileData} />
            </section>
          ))}
        </div>
      </main>
    </ThemeFrame>
  );
}
