// The home's product screens play their flows from the site's one table, pages/flows.ts (owner, 23 Dec 2026, about
// 10:45: "whenever a product screenshot is displayed accross the entire website, make sure the screen is animated..
// simplicity is key here"). A shot is a flow with the words a screen reader hears for it.
import { FLOWS, type Flow } from "../pages/flows";

export type Shot = Flow & { alt: string };

export const shot = (name: "book" | "find" | "play" | "share" | "owner", alt: string): Shot => ({ frames: [name], ...FLOWS[name], alt });
