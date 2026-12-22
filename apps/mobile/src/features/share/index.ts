// The share system on the phone (owner, 22 Dec 2026, about 14:36: "every share carries its design"): shareThing opens
// the sheet, ShareHost (mounted once at the root) draws it. See store.ts and ShareSheet.tsx.
export { shareThing, useShareSheet, type ShareThing } from "./store";
export { ShareHost } from "./ShareSheet";
export { SharePreview } from "./Preview";
