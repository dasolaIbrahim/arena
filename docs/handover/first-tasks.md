Once the project runs in Claude Code (Part 3), these are good first pieces of work for the front-end engineers, while the backend work runs alongside (Part 6). Each comes with a prompt to paste. Claude Code already follows the rules in `CLAUDE.md`, so a prompt only needs the goal, the files and how to check the result. Let it plan first, read the plan, then let it build. Each piece ends with a publish to the team's link (Part 4).

## Light mode, everywhere

The owner chose light mode as the first new work (22 Dec 2026). ARENA was built dark only, and `CLAUDE.md` still lists "Dark-mode product" as a locked decision, so the first commit updates that line and records the decision in `docs/brain/decisions.md`.

What already exists:

- **The tokens.** Chalk, the light theme, mirrors Floodlight group for group in `tokens/tokens.json` (surface, text, line, action, status, feedback and merchant), and the glass material has a Chalk set. The web CSS already defines `[data-theme="chalk"]` and `[data-theme="system"]`.
- **The owner's chrome.** Chalk keeps the Dugout header and tab bar in Night green with Chalk text, as Floodlight does, so owner mode stays distinct in both themes.
- **The controls.** Profile has Appearance tiles (Dark, Light, System) that store the choice in `apps/mobile/src/features/account/data.ts`. The Menu has a Dark mode switch, disabled for now (`apps/mobile/src/features/home/Menu.tsx:106`).

What doesn't exist yet:

- The phone app reads one fixed palette. `packages/ui-native/src/theme.ts` exports `c = themes.floodlight` and `g = glass.floodlight`, and 92 files read `c` 641 times. About 184 of those reads, in about 39 files, sit in constants built once when the file loads, so they won't follow a change of theme.
- `apps/mobile/app.json` forces `userInterfaceStyle: "dark"` and dark splash colours.
- The web pins `data-theme="floodlight"` in `apps/web/app/layout.tsx`.
- Some art is drawn in fixed colours: the night map on Explore, the 3D awards (`apps/mobile/src/features/game/medal-art.ts`) and the player card.

Ask the owner one question before starting: do share cards follow the sharer's theme, or stay in Floodlight like the brand's posters? The studio suggests Floodlight.

### 1. The theme switch

> Light mode is approved (owner, 22 Dec 2026). Update the "Dark-mode product" line in CLAUDE.md and log the decision in docs/brain/decisions.md. Add a ThemeProvider at the root of the phone app and a useTheme() hook in packages/ui-native/src/theme.ts that returns { c, g } for Dark, Light or System (System follows useColorScheme). Drive it from the appearance stored in features/account/data.ts, and enable the Menu's Dark mode switch and Profile's Appearance tiles. In app.json set userInterfaceStyle to automatic and add light splash colours; make the status bar follow the theme. Convert packages/ui-native first, so the phone kit (apps/mobile/src/dev/KitchenSink.tsx) shows every component in both themes. Tokens only, no raw colours.

### 2. Light mode for players

> Convert the player screens in apps/mobile/src/features to useTheme(): move every style constant that reads c into the component or a makeStyles(c) helper. Give the night map, the 3D awards and the player card a Chalk look. Check AA contrast for every text role on Chalk: Signal green (#22E27A) works as a fill under dark text, never as text on Chalk (about 1.5:1). Shoot every player tab and its states in both themes into studio/shots/light-mode/.

### 3. Light mode for owners on the phone

> Convert owner mode (apps/mobile/src/features/merchant) the same way. Keep the Dugout chrome (the Night header and tab bar, the mode pill and the owner's own tabs) as the Chalk tokens define it, and check that owner mode still reads as distinct from the player app in Light. Shoot every owner tab in both themes.

### 4. Light mode on the web: the owner's dashboard and the admin console

> Add a theme choice (Dark, Light, System) to the owner's dashboard and the admin console. Store it in localStorage and set data-theme on <html> from a small inline script in apps/web/app/layout.tsx, so a page never flashes dark before turning light. Find colours that bypass the CSS variables (raw hex, SVG fills, and the design system's foundations page, which reads themes.floodlight directly) and move them onto tokens. Check contrast on Chalk, and shoot /m and /admin in both themes.

### 5. Floodlight shows both themes

> Add a theme toggle to the Floodlight design-system site (apps/web/app/design-system) and show the Chalk palette beside Floodlight on the foundations page. Then rebuild and publish (Part 4).

## Then the known gaps

Each fits in one session. Paste the prompt and add what your team has decided.

- **Storage on the phone.** On a device the app keeps its state in memory (`apps/mobile/src/lib/store.ts`); the web build uses localStorage.
  > Persist the phone app's store on the device with expo-sqlite/kv-store (or MMKV), keep the store's API, and prove the state survives a restart.
- **Maps.** Explore draws its night map in SVG from the arenas' coordinates.
  > Replace Explore's SVG map with Mapbox (or Google Maps) behind the same MapPin markers, with a dark map style for Floodlight and a light one for Chalk. Read the keys from .env.
- **Payments.** Paystack is mocked; Part 6, step 7, has the real flow.
- **Copying links on a phone.** The app copies through the browser's clipboard, which only the web build has (`apps/mobile/src/features/shared/actions.tsx` and three other files).
  > Add expo-clipboard and route every copy in the app through one helper in features/shared/actions.tsx.
- **Share cards for real items.** The prototype draws its cards at build time for the demo items (`scripts/build-share-images.mjs`). Your server renders them on request from the same components, as the "Sharing" section of Part 7 describes.
- **Push notifications.** Designed, not wired. The prototype at `/push` shows every alert for players and owners, its words and the screen it opens (`apps/web/features/push/alerts.ts`), and Profile already lets players switch each type on and off (`features/account/data.ts`).
  > Add push notifications with expo-notifications for the alerts in apps/web/features/push/alerts.ts: the same words, deep links and quiet hours, honouring the switches in features/account/data.ts. Ask for permission from a screen in the app's own style, and test each alert on a real phone.
- **Store builds.** There is no `eas.json` yet.
  > Set up EAS Build and EAS Submit for iOS and Android, with development, preview and production profiles.
- **Instagram sign-in.** The sign-up screen offers Instagram, but Meta retired the Instagram Basic Display API in December 2024, and the Instagram login it still offers serves business and creator accounts. Confirm there is a route for players before wiring it. If there isn't, ask the owner about removing the button.
- **The public website.** Built in `apps/web/features/site` and served at the root of the site: the home (sherbet's structure and motion, okayish's ring of glass tiles, bungee's menu), the four group pages in `features/site/pages` (Players, Arena owners, Tournaments, About, each with the janeb hero and its live switch), the help centre, privacy and terms, the loader with its count and bar, and every product screen as a `LiveScreen` (two or three stills of the flow, played the way the app moves). The owner approved it for the live link on 23 Dec 2026 at 13:19, and at 13:49 made it the front door, so it is live at the root of the link (the hub moved to `/hub/`, and the old `/website/…` addresses redirect); part 4 says how a publish works. `docs/website/direction.md` holds the section-by-section design (the six parts of every section, the reference behind every effect). PW1 and PW2 of `docs/screens/admin_and_public.md` (the arena and tournament pages) are still the share pages under `/s/`.
- **Open questions.** `docs/11_open_questions.md` lists product questions the owner still has to answer, such as who pays the service fee on a team booking (#16).
