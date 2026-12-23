// Player preferences (P05): the order the choices appear in, and the one-line summary Profile and the Menu show.
import type { PlayStyle, PlayTime, PlayerPrefs, Sport } from "@arena/api";
import { en } from "@arena/copy";

export const PREF_SPORTS: readonly Sport[] = ["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"];
export const PREF_TIMES: readonly PlayTime[] = ["mornings", "afternoons", "evenings", "weekends"];
export const PREF_STYLES: readonly PlayStyle[] = ["solo", "team", "both"];

/** Typed views of the copy, so a new sport, time or style fails here until it has a label. */
export const SPORT_LABEL: Record<Sport, string> = en.sport;
export const TIME_LABEL: Record<PlayTime, string> = en.core.prefs.times;
export const STYLE_LABEL: Record<PlayStyle, string> = en.core.prefs.styles;

/** "5-a-side · Evenings": two items at most, so it fits a row (the first sport, then the first time or a second sport). Undefined when nothing is set. */
export function prefsSummary(prefs?: PlayerPrefs): string | undefined {
  if (!prefs) return undefined;
  const sports = PREF_SPORTS.filter((s) => prefs.sports.includes(s)).map((s) => SPORT_LABEL[s]);
  const time = PREF_TIMES.find((t) => prefs.times.includes(t));
  const parts = [...sports.slice(0, 1), ...(time ? [TIME_LABEL[time]] : sports.slice(1, 2))];
  return parts.length ? parts.join(" · ") : undefined;
}

/** Adds the value when it's missing, removes it when it's there. */
export const toggle = <V>(list: readonly V[], v: V): V[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
