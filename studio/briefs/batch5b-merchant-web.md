# Batch 5b · merchant web dashboard, the remaining screens (22 Dec 2026)

Four builders run at the same time, one per area, while batch 5a (shell + W01, W02, W05, W06, W07, W15) finishes its review. This file holds what all four share. Your own scope, routes and files are in your prompt.

## Read first
1. `CLAUDE.md` (locked decisions, non-negotiables) and `docs/brain/README.md`, `docs/brain/decisions.md` (the owner's words win).
2. `docs/screens/merchant_web.md`: the shell paragraph and your rows. `docs/14_arena_is_the_unit.md`: **there are no courts inside an arena**; one arena = one bookable unit with its own sport, price and hours. Anything the spec says per court is per arena.
3. `docs/15_brand_final.md` §§1, 5, 7 (mark, colour, voice), `docs/04_design_system.md`, `docs/07` copy rules if present.
4. Batch 5a's code, as the pattern to copy: `apps/web/features/merchant/Shell.tsx`, `shared.tsx` (PageHead, Panel, SectionHead, QueryState, PageSkeleton, Menu, Select, Form, RetryLine, pct, signed), `ui.tsx` (toasts with undo, `useMerchantNow`), `data.ts` (the `net()` mock latency, `mk` query keys, `useOwnerAction`, `invalidateMerchant`), and one finished screen end to end: `screens/Policies.tsx` + `policies.module.css` and `screens/Overview.tsx`. Components in `packages/ui-web/src` (read its `index.ts`). Fixtures in `packages/mocks/src/fixtures.merchant-web.ts` (data for every 5b screen is already there).
5. Skills, before designing each screen: load `refactoring-ui`; read `~/.claude/skills/.agents/skills/apple-design/SKILL.md`; at the end run the `unslop-diagnose` checks on your shots. Analytics also loads `dataviz`.

## Rules (from the owner; not up for debate)
- Dark (Floodlight) only. Tokens only: no raw hex, px font sizes or durations in components (CSS uses the token variables 5a uses). Sora only.
- **Simplicity is the ultimate sophistication.** Calm, open spacing (gutter 24; 6 · 12 · 24 · 32 · 48). One primary action per screen. Surfaces step up in tone instead of outlines; dividers only for grouping. Short supporting text (cut descriptions hard, labels 2-3 words). " · " between list items in short lists, never commas. No eyebrows over every heading, no KPI-card rows as decoration, no icon tiles, no purple, no glow, no emoji.
- Signal green (#22E27A via tokens) is the one main button and live signals only, never a large ground. Red only for destructive or closed.
- Every status = symbol + label, never colour alone. AA contrast. Targets at least 44 px. Visible keyboard focus. Everything works by keyboard.
- Money from the API shape (kobo) through `format.naira`; times through `format.time` ("7 pm"). Paystack only.
- Every screen has its states: loading skeleton, empty, error with retry, and the domain states in your rows. Use `QueryState` and the scenario switcher the way 5a does.
- No empty handlers: every control does something in the mock (update state, toast with undo where it makes sense, open a drawer).
- Motion: one easing, 150 / 250 / 400 ms, transform and opacity only, reduced-motion path.
- **Copy** lives in `packages/copy/src/en.ts`, inside `merchantWeb`, in **your own new sub-block**, inserted directly above the line `    later: {` (other builders insert at the same place; if your edit fails because the file changed, read it again and retry). When your pages no longer render `ComingSoon`, delete only your own keys from `later`. Never edit anyone else's keys.
- **Use the local models** (Ollama at http://localhost:11434, HTTP API; models qwen2.5:14b, qwen3:14b, qwen2.5-coder:14b, gemma3:12b) for bounded tasks: a copy review of your new strings against the rules above, the first draft of your critique, fixture text. You review and fix what they return.

## Files
- **Yours:** the route folders and files named in your prompt, new `apps/web/features/merchant/screens/<YourScreen>.tsx` + `<yourScreen>.module.css`, a new `apps/web/features/merchant/data-<area>.ts` for your queries and mutations (follow `data.ts`: `net()`, query keys under a `mk`-style object of your own, `useOwnerAction`), your copy sub-block.
- **Read-only (shared or batch 5a's):** `Shell.tsx`, `shared.tsx`, `ui.tsx`, `nav.ts`, `data.ts`, `lanes.ts`, every 5a screen, `packages/ui-web/**`, `packages/mocks/**`, tokens, other builders' files. Need something shared? Build it locally in your own file and say so in your report; it gets promoted after the batch.
- **Never:** `TODO.md`, `docs/brain/**`, `HANDOFF.md`, `CLAUDE.md`, `apps/mobile/**`, `packages/ui-native/**`. No commits, no deploys, no `git` writes.

## Running it
- The Next dev server is already up at **http://localhost:3000** (the main tree; it hot-reloads). Use it. Do not stop it and do not start another `next dev` in `apps/web` (Next allows one per project). If it is down, start `pnpm -C apps/web exec next dev -p 3000` in the background once and leave it.
- The dashboard ships as a static export (`ARENA_EXPORT=1`). So a dynamic segment needs `generateStaticParams` (from the fixtures' ids), and `useSearchParams` needs a `Suspense` boundary. Do not run `scripts/build-dashboard-site.mjs` yourself (builders would clash on its output); the lead runs it once at the end.
- Checks for your files: `cd apps/web && npx tsc --noEmit -p .` (errors in other builders' half-written files are not yours; yours must be clean) and `npx eslint <your files>`.
- Shots with Playwright (`createRequire` from the repo's package.json, as in `scripts/shoot.mjs`): each screen and each state at 1440 × 900, plus 1024 × 768 and 390 wide to prove nothing breaks. Save to `studio/shots/phase8b/<area>/`. Look at every shot yourself and fix what you see before you report.
- Critique: `studio/critiques/batch5b-<area>.md` (what the refactoring-ui, apple-design and unslop passes found and what you changed).

## Report (your final message)
Files created and changed · routes · states covered · shots folder · checks run and their result · anything you needed from a shared file · what you left open and why. Keep it short.
