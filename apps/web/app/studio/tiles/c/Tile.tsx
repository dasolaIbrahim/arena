import type { TileData } from "../data";
import { Home } from "./Home";
import { Menu } from "./Menu";
import { Explore } from "./Explore";
import { Book } from "./Book";
import { Badges, Colour, Ticket, Type } from "./Strip";
import { Motion } from "./Motion";
import s from "./tile.module.css";

/**
 * Tile C · Minimal, Apple-calm. Four phones (Home → Menu → Explore → Book), then the pieces that do not fit a screen
 * as flat panels in the same 390 column: the ticket, the badges with the app icon, the type pairing, colour as used, the motion stage.
 */
export function TileC({ data }: { data: TileData }) {
  return (
    <div className={s.root}>
      <div className={s.phones}>
        <Home data={data} />
        <Menu data={data} />
        <Explore data={data} />
        <Book data={data} />
      </div>
      <Ticket data={data} />
      <Badges />
      <Type data={data} />
      <Colour />
      <Motion data={data} />
    </div>
  );
}
