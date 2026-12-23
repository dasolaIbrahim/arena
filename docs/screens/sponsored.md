# Sponsored listings: the motion template

From the team meeting of 20 Dec 2026. The summary says "Sponsored venues must be clearly labeled". The owner's action item is to "define a reusable motion-video format for sponsored businesses". In the meeting, paid placements get motion and unpaid listings stay as still photos. That is open about who paid, the way sponsored posts are on YouTube or X, and it keeps the load down on older, low-end phones. The owner: "Make the motion video into like a [template] where we can clone it for other businesses that are paid for the whole sponsored thing."

Built 22 Dec 2026. Component: `SponsoredCard` in `packages/ui-native/src/sponsored.tsx`. Timing: `motion.sponsored` in `tokens/tokens.json`. In the app: `apps/mobile/src/features/sponsored/Sponsored.tsx`. Phone kit: the Sponsored section (`apps/mobile/src/dev/kit/Sponsored.tsx`, `/kitchen-sink?section=sponsored`). Copy: `en.sponsored`. Fixture: `SPONSORED` in `packages/mocks/src/fixtures.sponsored.ts`.

## 1. What it is

It is one motion template, and every business that pays gets a copy. A copy needs four things from the business:

- **Photo:** a photo of its own court, or a short clip.
- **Name:** the business as players read it ("Yaba Sports Hub").
- **Offer:** one line in its own words, six words at most, with no full stop ("₦2,000 off your first hour").
- **Action:** one, chosen from a fixed list so the words stay in the app's voice: Book a slot, See the offer, or Visit their site (`en.sponsored.action`).

The motion is drawn in code over the photo (Reanimated: transform and opacity). A new business needs no new animation work and no video editing, only new props. A real clip is optional (§7).

## 2. Shapes

The card takes the size of the card it sits among, so a list keeps its rhythm and a paid card never takes more room than a plain one.

| Shape | Size | Where | Layout |
|---|---|---|---|
| `card` | Same as `ArenaCard`: quiet container (surface base, radius 24, 8 inset), stage 4 : 3.4 on radius 16 | Explore's list | Stage with the offer on it · name (title 20) with the action on the right, where an arena card has its rating · label line |
| `square` | Same as `SquareArenaCard`: stage 1 : 1 | Home's shelves | Stage with the offer (label 14, up to three lines) · name · label line · action |
| `social` | 4 : 5, words on an inset Night panel | Posts outside the app, the kit | Lockup top left · offer in display 24 capitals · name · label line · the action as one inverse Chalk pill |

The stage, from the bottom layer up:

1. The photo, which pushes in.
2. The kick-off in court lines: a centre circle and the halfway line near the right edge, the circle cut by it. Lines are Chalk 24 % (`line.strong`), 1.5 stroke. Court lines are the brand's only illustration, and this is the same kick-off as the hub and the merchant Today card.
3. The offer, under the photo on the stage's own raised surface (the card shape), or on an inset solid Night panel at radius 16 where the picture fills the frame (the square and the social shapes). No scrim: nothing graded anywhere (owner, 22 Dec 2026).

## 3. Timing and motion

`motion.sponsored` holds the timing, in ms. The loop is 7 s and starts and ends on its **poster**, so the first frame is the still.

| From → to | What moves |
|---|---|
| 0 → 1000 | Hold on the poster |
| 1000 → 1250 (`change`) | The lines and the offer fade out |
| 1250 → 5250 | The photo pushes in, 1 → 1.05 |
| 1500 → 2500 (`reveal`) | The lines draw on, top to bottom: a window slides down while the lines inside it hold still (transform only) |
| 2500 → 2900 (`enter`) | The offer rises 12 pt and fades in |
| 5250 → 7000 | The photo settles back to 1, which is the poster again |

- **The brand's one easing** is `cubic-bezier(0.22, 1, 0.36, 1)` on every part. The clock under the parts is linear. There is no bounce and no overshoot.
- **Transform and opacity only,** on the UI thread. No layout, colour, blur or shadow is animated.
- **Muted.** The template has no sound, and a real clip always plays muted.
- **Three loops at most** each time the card comes into view, about 21 s. Then it rests on the poster, so nothing moves while a player reads the rest of the list. Coming back into view plays it again.
- **Off screen, it stops.** The card counts as in view when at least half of it shows and the app is in front. The web asks the browser (IntersectionObserver). Native checks once a second (`measureInWindow`) and listens for the app going to the background. Out of view, the card jumps back to the poster, which nobody sees.
- **Budget:** one sponsored card per list, so there are never more than two ambient motions on screen (this card and the shared live pulse, docs/05 §6).

## 4. The label

- The card always says **"Sponsored"**, in the same place in every shape: first on the line right under the business name, then " · " and the area and distance ("Sponsored · Yaba · 2.8 km"). The square has room for the word alone.
- It is quiet text, label 14/600 in the secondary grey (5.7 : 1 on the card), on a line that is otherwise caption 14/400. It is not a badge, not a pill, not Signal green and not a status. It never animates, fades or hides, and it shows on the poster, in the still and in every frame.
- Screen readers hear it first: "Sponsored, Yaba Sports Hub, ₦2,000 off your first hour, Book a slot" (`en.sponsored.a11y`).
- A tap anywhere on the card does the one action: it opens the arena (`/arena/:id`) the way a plain card would, or the business's own page. The whole card is one target, with no controls nested inside it.

## 5. Placement

- **At most one** sponsored card per shelf or list, endless lists included. (Home's Sponsored board, §10, is its own section: up to four paid arenas turning in one slot, never the one in "Near you".)
- **Never first.** It goes after the first real result at the earliest: **second in a shelf** (Home's "Near you", where two cards show at once) and **third in a list** (Explore's list).
- A list needs that many real results first. A short or empty list shows no sponsored card, and a sponsored card never stands alone.
- **It must fit what the player asked for.** A sport chip or filter that rules out the listing removes it (a padel listing leaves a football-only list). A text search shows no sponsored card. The map shows no sponsored card.
- **An arena shows once per list.** When an arena is sponsored, its plain card leaves that list.
- Unpaid listings never move. Arena cards stay still photos everywhere.

## 6. When it stays still

The card shows its poster, which is the first frame, and nothing moves when any of these is true:

- **Reduce motion** is on (the system setting; Reanimated `useReducedMotion`).
- **Low data:** the connection says save-data or 2G (`navigator.connection` on the web). A screen that knows the player is on low data can pass `still`.
- **A weak phone:** 2 GB of memory or less, or two cores or fewer, on the web; Android before 9 (API 28) on native, until the API sends a device class.

The app's **Data saver** switch ("Smaller photos, no video until you tap") stops a real clip from loading (§7). It does not stop the drawn motion, because that motion moves the photo already on screen and costs no data. If the owner wants Data saver to stop all motion, pass `still` from `useFeedLocal().dataSaver`. That is a one-line change. Data saver is on by default in the prototype, so this would make every sponsored card still by default.

The photo comes in the low-data order the feed uses: its thumbhash first, then the photo with a 250 ms fade (`expo-image` placeholder and transition). A smaller file for slow data waits for the API's image sizes (TODO(api)).

## 7. Production: a real clip

A real clip is optional. The drawn loop over a photo is the default, and it costs nothing beyond the photo.

- **Size:** 720p (1280 × 720, or 720 × 900 for 4 : 5), 6 to 8 s, looping, **muted** with the audio track removed, under about **1.5 MB**. Deliver H.264 MP4 (baseline or main profile, faststart) and WebM (VP9). The first frame is the poster, also sent as a JPEG with its thumbhash.
- **Content:** the business's own court, real players at night under floodlight (brand book §6). No text burned into the video, because the offer, name and label are set live by the app. No cuts faster than one a second, no flashes, and no full-frame brightness jumps.
- **Playback:** muted and looping. It plays only on Wi-Fi with Data saver off, while in view, and with motion allowed. Otherwise the drawn loop runs over the poster, or the poster holds.
- **TODO:** `expo-video` is not a dependency yet, so `SponsoredCard` takes a `video` URI but does not play it. Add `expo-video` when the first paid clip arrives, and play it inside the stage in place of the photo layer.

## 8. TODO(api)

**What a business fills in** (merchant dashboard, a later batch):

- **Business name**, up to 32 characters.
- **Offer line**, up to 6 words and about 32 characters, with no full stop and no exclamation mark (§7 voice). The team reviews it before it runs.
- **Action**, one of `book`, `offer` or `site`. If `site`, a link (https only).
- **What it opens**: one of their arenas, or the link.
- **Photo**: at least 1600 px on the short side, real and their own. **Clip** is optional and follows §7.
- **Where it shows** (`home.near`, `explore.list`), **sport**, **dates**, and **budget** (billed through Paystack).

**Data shape** (`SponsoredListing` in `packages/mocks/src/fixtures.sponsored.ts`):

```ts
{
  id: string;
  business: string;
  target: { kind: "arena"; arenaId: string } | { kind: "link"; url: string };
  area: string;
  sport?: Sport;
  photo: { url: string; alt: string; thumbhash?: string };
  video?: { url: string; bytes: number; seconds: number };
  offer: string;
  action: "book" | "offer" | "site";
  placements: ("home.near" | "explore.list" | "home.board")[];
  starts: string; // ISO, Lagos time
  ends: string;
}
```

**Endpoints:**

- `GET /sponsored?placement=…&near=lat,lng` returns the running listings for one place, already checked for dates and budget.
- `POST /sponsored/:id/seen` fires when half the card has been in view for a second.
- `POST /sponsored/:id/tap` fires on a tap.

The app still decides fit (filters, search) and position, as in §5.

## 9. Component

```tsx
<SponsoredCard
  shape="card" | "square" | "social"   // default "card"
  photo={{ url, alt?, thumbhash? }}     // the poster
  video?: string                        // a clip URI; not played until expo-video is in
  name="Yaba Sports Hub"
  offer="₦2,000 off your first hour"
  action={en.sponsored.action.book}
  where?: "Yaba · 2.8 km"               // follows the label
  onPress={() => router.push(`/arena/${id}`)}
  still?: boolean                       // hold the poster
  frame?: number                        // show one moment of the loop, in ms (the kit's filmstrip)
/>
```

Also exported:

- `SponsoredLine`: the label line on its own.
- `useSponsoredStill(forced?)`: true when a card should hold its poster.
- `SponsoredSlot` (in the app): builds the card from a `SponsoredListing` and sends the tap.

## 10. The board: Home's Sponsored section

Owner, 23 Dec 2026: "add a sponsored section just like the top rated section, the sponsored should have its own unique animation.. let it come after made for you". Built the same day. Component: `SponsoredBoard` in `apps/mobile/src/features/sponsored/SponsoredBoard.tsx`, on the Top rated card's own face (`FeatureArenaFace` in `features/home/gallery.tsx`). Timing: `motion.board` in `tokens/tokens.json` (the hold) and the 400 ms `enter` duration (the roll). Copy: `en.home.sponsored`, `en.sponsored.board`. Fixtures: three `home.board` listings in `fixtures.sponsored.ts`. Phone kit: the Sponsored section; it feeds Floodlight's Phone components → Sponsored.

- **What it is.** The Top rated card (4:3 photo with its status, the name in display capitals on the card's own surface), one full-width slot. Paid arenas take turns in it, the way stadium perimeter boards turn. Up to four. A paid arena shows the Top rated line with "Sponsored" first (`Sponsored · ★ 4.7 · Lekki Phase 1 · 15 km`), then the business's offer and its action on a line of their own. No scrim, no gradient.
- **Placement.** Right after "Made for you" (after "Live now" when there is no Made for you). Section title "Sponsored" in the shelf-title style. With no sponsored arena, or none that fits the sport picked, it is not there; while the arenas load it is a skeleton in the card's shape. One board, so one more paid place beside "Near you"'s one, and **an arena on the board is never the paid card in "Near you"** on the same screen.
- **The motion.** One linear clock runs through the cards once; the parts are drawn from it on the brand easing, on the UI thread, transform and opacity only.
  - Hold 4 s (`motion.board.dwell`). A hairline under the title fills over the hold (a translateX under a clip, never a width) and drains as the card rolls.
  - Roll 400 ms: the card in view rolls up out of the clipped window as the next rolls in from below, translateY plus opacity.
  - By hand: the cards follow the finger sideways; on release a critically damped spring carries the release velocity to the next card (pulled about a third of the way, or flicked) or back.
- **When it stops (WCAG 2.2.2).** It goes **once round** (about 13 s for three) and rests on the card it started on. It pauses while a finger is on it or the pointer is over it, while a control has keyboard focus, while it is off screen (half the card, as the sponsored card checks), while another screen is on top and while the app is in the background. A **Pause** button (Play after it) stops it, and a swipe or a dot takes it over for good; Play goes once round again from the card on show. Screen readers hear the card, "2 of 3", and the dots are buttons ("Show 2 of 3, Legends Court"); nothing is announced as it turns.
- **Reduce motion, save-data, a weak phone:** no auto-advance and no hairline or Pause. A swipe past a short way, or a dot, changes the card with a 150 ms cross-fade and no travel.
- **Tap:** the whole card opens the arena on show. A drag that ends on the card does not open it.
