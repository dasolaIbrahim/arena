// The empty-state drawings (team meeting, 20 Dec 2026: "add more empty-state designs to the design system"): court lines,
// brackets and map streets, the brand's only illustration (docs/15 §6), thin and one colour. Each is drawn once in a
// 160 × 104 box with the icon stroke (1.75, round caps and joins); never a character, a ball or a fill. ui-web and
// ui-native draw them in their EmptyState. Which drawing for which emptiness:
// pitch · no games, posts, reviews or money yet   court · no free hours, nothing booked today, nothing needs you
// pin · no arena, nothing saved                   map · nothing matches a search or filter
// bracket · tournaments, teams, fixtures

export type EmptyArt = "pitch" | "court" | "pin" | "map" | "bracket";
export interface EmptyArtPaths { d: string; circle?: { cx: number; cy: number; r: number } }
export const EMPTY_ART_BOX = { width: 160, height: 104 } as const;

// The shared outline: the pitch and the court are the same rectangle, radius 6, inset by the stroke.
const FRAME = "M10 4h140a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z";

export const EMPTY_ART: Record<EmptyArt, EmptyArtPaths> = {
  // A football pitch: halfway line, both boxes, the centre circle.
  pitch: { d: `${FRAME}M80 4v96M4 34h22v36H4M156 34h-22v36h22`, circle: { cx: 80, cy: 52, r: 14 } },
  // A tennis court: the alleys, the service boxes, the net standing just proud of the lines.
  court: { d: `${FRAME}M4 20h152M4 84h152M44 20v64M116 20v64M44 52h72M80 1v102` },
  // One pin standing on the ground, its head open.
  pin: { d: "M80 90s-26-22.4-26-44a26 26 0 0 1 52 0c0 21.6-26 44-26 44zM66 100h28", circle: { cx: 80, cy: 46, r: 9 } },
  // A map tile with three streets and no pin on it.
  map: { d: `${FRAME}M4 70C40 66 58 38 92 36s50 0 64-10M58 100c6-22 26-36 40-60S118 14 120 4M4 30c18 2 30 10 38 26` },
  // An eight-team knockout drawn from both sides, the final still an empty ring.
  bracket: { d: "M4 14h24v24H4M4 66h24v24H4M28 26h20v52H28M48 52h22M156 14h-24v24h24M156 66h-24v24h24M132 26h-20v52h20M112 52H90", circle: { cx: 80, cy: 52, r: 10 } },
};
