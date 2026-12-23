// No short word left alone at a line end (owner, 23 Dec 2026: "this looks weird because of the orphan A in the middle,
// fix everywhere"): each short word is tied to the word after it with a no-break space, so a line can end before it but
// never on it. A run of short words ("if the arena") ties all the way through: the word before is only looked at, never
// taken. A short word that closes a clause ("check in,") ties back to the word before it instead, so the pair breaks
// as one, and a time or unit stays with its number ("6 pm", as pages/parts.tsx does). The copy in site.ts stays plain;
// the site ties its words where it draws them.
const SHORT = /(?<=^|[\s(])(a|an|the|of|to|in|or|on|at|by|for|and|is|it|as|if|&)\s+(?=\S)/gi;
const CLOSING = /\s+(in|on|it|up|to|of|at|by|is|as)(?=[,.;:!?)])/gi;
const UNIT = /(\d) (pm|am|km|m|min|hours?)\b/g;

export const tie = (text: string): string =>
  text.replace(SHORT, "$1\u00a0").replace(CLOSING, "\u00a0$1").replace(UNIT, "$1\u00a0$2");
