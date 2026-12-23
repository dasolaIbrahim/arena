# Onboarding research · ARENA (Phase 0)

UX Researcher #2 · 18 Dec 2026 · Brief: `docs/12_onboarding_research.md` · Proposes changes to `docs/06b_walkthrough.md` (that file is not edited here).

## Summary
1. No app called "Sweet" exists with a known onboarding. The client confirmed on 18 Dec 2026 that they meant **both Sweat** (Kayla Itsines) **and Sweatcoin**; both are covered below.
2. The strongest flows let people use the product before asking for anything. Duolingo, ChatGPT and Airbnb do this, and Apple's HIG says it plainly: "Delay sign-in for as long as possible."
3. The Kegel apps need 8 to 28 screens to earn their "your plan is ready" moment. ARENA can earn the same moment in 2 taps, because live games are real data, not a generated plan.
4. Recommended: keep the 4-scene story. Let the user tap the slot in scene 2. Add "What do you play?" → "Where do you play?", ending in a radar that finds real live games. Open Home already filtered, and ask for the phone number at the first booking. Today a new user fills 4 forms before Home. With these changes it takes 2 taps.
5. Build it all in Reanimated + react-native-svg, with no Rive, Lottie or video. That stays light on budget Android if no more than about 40 views animate at once and layers outside the current scene stop updating.

**How to read the marks:** ✓ = checked in a source during this research (linked) · † = from memory or my own inference, not verified this session. "Not documented" means the sources did not say.

**Not covered:** Arc Search (no usable source found) · Kegel Trainer (the other three Kegel apps cover the pattern) · Sorare (guides are from 2021 to 2024, and its free-card onboarding may no longer exist) · screen-level detail for OPay, Moniepoint and PiggyVest · any research on what makes Nigerians trust a payment screen.

---

## 1. Which "Sweet"?

**Finding.** I searched the App Store, Google Play, Mobbin, ScreensDesign and the web for an app called "Sweet" that is known for its onboarding. Nothing matched. The only near hits were small, unrelated apps: SWET (a Paris fitness-access app with no ratings yet ✓), Sweet Serenity (a yoga studio's booking portal ✓) and Sweetgreen (a US salad chain, praised for delaying login ✓).

**What they meant:** the client confirmed on 18 Dec 2026 that "Sweet" means **both Sweat** (Kayla Itsines's fitness app) **and Sweatcoin** (the step counter that pays in coins). Both are studied here. On Sweatcoin in Nigeria, I could not verify that it is widely used there. What checks out: its Play listing loads on the Nigerian storefront with no "not available" notice ✓ ([Play, NG](https://play.google.com/store/apps/details?id=in.sweatco.app&gl=NG)), and Sweat Economy was granted a patent in Nigeria for its step-verification method in Dec 2023 ✓ ([Technext](https://technext24.com/dj34)). Its 2023 expansion named Ghana, Uganda, Botswana and Zimbabwe, not Nigeria ✓ ([TechEconomy](https://techeconomy.ng/sweat-economy-to-usher-140m-users-to-web3-launches-in-usa/)). No Nigerian user numbers were found.

**What Sweat's onboarding does** ✓ ([ScreensDesign](https://screensdesign.com/showcase/sweat-fitness-app-for-women), [Reteno](https://gallery.reteno.com/flows/app-screens-sweat)):
- 12 steps. Email sign-up comes first, then a hard paywall at 00:59, then a long welcome video you can't skip (01:19), then the quiz (02:03).
- The quiz covers goals (strength, cardio, recovery), experience level ("Starting Out" for beginners) and home or gym. It then assigns a program with weekly goals.
- Signature move: you **drag your goals into order** (02:10). ScreensDesign's main criticism is the unskippable video.
- For ARENA: take the idea that one tactile gesture can make personalisation feel personal. Leave the video, the early paywall and the early account wall. A video would also cost Lagos users data.

**What Sweatcoin's onboarding does** ✓ ([ScreensDesign](https://screensdesign.com/showcase/sweatcoin-walking-step-counter), [Page Flows, Dec 2021 recording](https://pageflows.com/post/ios/onboarding/sweatcoin/), [Adapty](https://adapty.io/case-studies/sweatcoin/), [DollarSprout](https://dollarsprout.com/sweatcoin-review/)):
- 5 steps today. In Dec 2021 it was 13 screens: Start → Sign up → Enable motion detection → Get health data permissions → Enable notifications → Welcome → Dashboard. Three permission asks in the first 45 seconds. They cut it.
- An account wall comes first: "Sign up with Apple", with login and legal links. Sign-up also takes email, phone or Google ([help centre](https://help.sweatco.in/hc/en-us/articles/14488035587729-Why-are-my-invites-not-counting)), and older guides describe a four-digit code "to verify the device you'll be using when you walk".
- Signature move 1: the permission is the product. At 00:12 one full screen says what your steps earn, with one button, **"Share step data"**, written as the user's action. The OS dialog comes after.
- Signature move 2: a goal sheet over the dashboard at 00:44 suggests 3,300 steps a day and answers as you adjust: "Easier goal" / "Challenging goal".
- The reasons to return are ads. A Daily Rewards card sits at the top of Home: 3 a day, each a ~30 s ad, then "Spin and Win" for a multiplier (one more ad). Referral: 5 coins per friend who signs up and walks. Streaks: "walk every day without missing a beat" ([influencer kit](https://promote.sweatco.in/blog/sweatcoin-influencer-kit)).
- The paywall comes straight after onboarding, with a second offer if you close it. The free trial won on iOS and the discount on Android (Adapty's own numbers, no baseline given).
- Motion: 3D renders made in Blender, After Effects for the wheel ([Dribbble](https://dribbble.com/sweatcoin) tags ✓). What runs inside the app is not documented †. ScreensDesign's verdict: "generally smooth, but the sheer number of features can feel slightly overwhelming".
- For ARENA: take the permission screen that names the trade and a button in the user's voice (our **Use my location** chip could read "Show games near me"). Take a default with live feedback. Leave the account wall, three prompts in a row, ad-gated bonuses, the wheel and the paywall.

**Question for the client (Phase 0 gate):**
> "When you mentioned the 'Sweet app', did you mean **Sweat** (Kayla Itsines's fitness app), **Sweatcoin** (the step counter that pays in coins), or another app? A store link or a screenshot settles it. We have studied Sweat in the meantime."

---

## 2. Flows studied (26)

| # | App | Screens (approx) | Pattern | Signature interaction | Motion | Steal | Avoid | Link |
|---|---|---|---|---|---|---|---|---|
| 1 | **Sweat** (Kayla Itsines) | 12 steps ✓ | Quiz-personalisation + video | Drag goals into priority order ✓ | Video: a long welcome film you can't skip ✓ | Ranking by drag as a tactile way to say what matters | A video you can't skip · a hard paywall right after email (00:59) ✓ · a heavy download on Lagos data | [ScreensDesign](https://screensdesign.com/showcase/sweat-fitness-app-for-women) |
| 2 | **Kegel Men** | 19 steps ("step 2 of 19") ✓ | Quiz-personalisation | A "Building your plan" circle runs to 100% beside a checklist that ticks ✓ | Not documented † | A loader that names each step · a 2-second "Get Ready" before each rep ✓ · one big central timer ✓ | 19 steps · notification and ATT prompts in the middle of health questions ✓ · countdown discount paywalls ✓ | [ScreensDesign](https://screensdesign.com/apps/kegel-men-mens-health/) |
| 3 | **Dr. Kegel** | 8 steps + a ~3-minute mandatory tutorial ✓ | Quiz + tutorial | "Did you manage to do it?" after each tutorial step ✓ · press and hold to measure strength ✓ | Video + animation (type not stated) ✓ | A big countdown with two states in two colours (contract red · relax grey) ✓ | Paywall at 00:57, before any value ✓ · a tutorial you can't skip ✓ · a reminder picker that rejects valid times ✓ | [ScreensDesign](https://screensdesign.com/showcase/dr-kegel-for-mens-health) |
| 4 | **The Coach: Kegel** | 28 onboarding chapters ✓ | Quiz-personalisation | A plan loader (progress list + testimonial), then "your 8-week program" ✓ | Not documented † | Account creation comes **last**, after the plan is shown ✓ · the plan has a concrete length | Notification and ATT prompts in the first 15 seconds ✓ · 28 screens | [ScreensDesign](https://screensdesign.com/apps/the-coach-mens-health-kegel/?vs=335653) |
| 5 | **Duolingo** | "Just 7 quick questions", then a first lesson ✓ | Interactive try-it + short quiz | You finish a lesson before you have an account; sign-up arrives as "save your progress" ✓ | Rive for characters ✓ | State the cost up front ("7 quick questions") ✓ · value before account (moving sign-up later gave about 20% more daily users, reported secondhand ✓) | Copying the mascot, streaks or guilt without the lessons behind them ✓ | [ScreensDesign](https://screensdesign.com/articles/duolingo-onboarding-design/) · [Taplytics](https://taplytics.com/blog/duolingo-ab-test-onboarding) |
| 6 | **Headspace** | 9 to 11 steps ✓ | Quiz + try-it | Breathe along with an expanding circle ✓ (where it sits in the flow is unclear) | Code or Lottie † | A first action that takes 10 seconds and feels like the product | An account wall at 00:15, before any value. ScreensDesign calls it significant friction ✓ | [ScreensDesign](https://screensdesign.com/showcase/headspace-meditation-sleep) |
| 7 | **Calm** | About 5 to 7: breath → goals → email → paywall (order ✓, count †) | Story stage (mood) + quiz | The first screen only says "Take a deep breath" ✓ | Gradient + text fade † | One quiet sentence as the opening beat · multi-select goals ✓ | Low contrast passed off as calm ✓ · email and paywall before the first session ✓ | [Appcues](https://goodux.appcues.com/blog/calm-app-new-user-experience) · [ScreensDesign](https://screensdesign.com/articles/calm-onboarding-design/) |
| 8 | **Strava** | 22 steps ✓ | Quiz-personalisation | A sport-type tile grid ✓ | System transitions † | Sport tiles that set defaults ✓ · each permission asked at its own moment ✓ | Bundling permissions into one growth sequence ✓ · 22 steps | [ScreensDesign](https://screensdesign.com/articles/strava-onboarding-design/) · [Lazyweb](https://lazyweb.com/canvas/flows/strava/onboarding) |
| 9 | **Apple Fitness** | About 3 to 5 † | Short set-up → product | Asks for basic health details on first open ✓; rings are the hero | Native code † | Restraint · numbers as heroes · progress as a ring | Little to avoid. Without a Watch it shows only the Move ring ✓ | [Apple Support](https://support.apple.com/en-asia/guide/iphone/iph9a08e004e/16.0/ios) |
| 10 | **Revolut** | Phone first ✓ · total † | Account set-up | Phone number with a searchable country code, then SMS autofill ✓ | Code † | Phone as the first field · fill the code automatically | Dead-end errors like "something went wrong" with no next step ✓ | [Craft Innovations (PDF)](https://craftinnovations.global/wp-content/uploads/2025/04/ux-ebook-revolut-oboarding-analysis.pdf) |
| 11 | **Monzo** (US sign-up) | 39 → 17 screens · 210 → 74 taps ✓ | Account set-up | Terms as one line on the phone-number screen, which removed 4 screens ✓ · one-tap device autofill ✓ | Code † | Conversion went from 9% to 40% by cutting typing and screens ✓ · a terms line instead of a checkbox screen | Asking for what the phone already knows ✓ | [Monzo blog](https://monzo.com/blog/how-we-cut-time-to-sign-up-for-monzo-us-from-17-minutes-to-4-minutes) |
| 12 | **Opal** | Long; the "Focus Report" lands at 01:13 ✓ | Quiz-personalisation | Your answers become one huge personal number (years of life on your phone) ✓ | Number count-up † | One big personal number as the payoff | Fear framing · paywall before the core feature ✓ | [ScreensDesign](https://screensdesign.com/showcase/opal-screen-time-control) · [Lazyweb](https://lazyweb.com/canvas/flows/opal/onboarding) |
| 13 | **Finch** | 40 to 46 steps ✓ | Story stage + quiz | Pick an egg, hatch it, name your bird ✓ | Illustration; technique not documented † | A tiny act of ownership early on | 40+ screens · attachment used as purchase pressure ✓ | [ScreensDesign](https://screensdesign.com/articles/finch-app-onboarding-design/) |
| 14 | **Welltory** (Rive funnel) | 26 screens ✓ | Story stage (one metaphor) | One visual metaphor carries the whole funnel instead of standard UI transitions ✓ | Rive ✓ | One continuous world, like our stage · measure every screen as a funnel step | Taking "practically zero drop-offs" at face value: it is the designer's own claim, with no numbers ✓ · the Rive runtime adds megabytes on Android ✓ | [Contra (designer's portfolio)](https://contra.com/p/c6ZeRUlr-rive-onboarding-funnel-for-a-mobile-app) |
| 15 | **Noom** (cautionary) | Up to 113 screens · 10 to 15 min ✓ | Quiz-personalisation | Explains why each sensitive question is asked ✓ | Code + illustration † | Say why you are asking | The length. Its effect on conversion is unproven ✓ | [RevenueCat](https://www.revenuecat.com/blog/growth/web-to-app-onboarding-funnel) |
| 16 | **Playtomic** | Sport → level quiz → "Start playing" ✓ · count † | Quiz-personalisation | Pick your main sport, answer a few questions, get a level from 0 to 7 ✓ | System † | Sport first | A level quiz that doesn't change what you see on day one · App Store reviewers say there is too much going on for someone who just wants to book a court ✓ | [Playtomic help](https://playerhelp.playtomic.com/hc/en-gb/articles/19831938095633-How-to-create-your-account-in-Playtomic) |
| 17 | **FotMob** | An optional Quick Setup ✓ · count † | Quiz-personalisation (optional) | Local clubs first, then popular clubs, then players ✓ · works with no account ✓ | System † | Local first · set-up is optional | Unclear whether leagues are picked in set-up or later ✓ | [SourceForge](https://sourceforge.net/app/fotmob/) · [Lazyweb](https://lazyweb.com/canvas/flows/fotmob/onboarding) |
| 18 | **OneFootball** | 4 steps ✓ | Quiz-personalisation | A team grid: multi-select, then Next ✓ · sign-up with a Skip ✓ | Not documented † | 4 steps is enough · Skip on sign-up | Nothing noted | [ScreensDesign](https://screensdesign.com/showcase/onefootball-all-soccer-scores) |
| 19 | **Nike Run Club** | Account creation only ✓ | Account set-up | None. The product starts after the form | None | Nothing for onboarding | An onboarding that is only an account form. It misses Guided Runs and Plans ✓ | [ScreensDesign](https://screensdesign.com/apps/nike-run-club-running-coach/) |
| 20 | **Whoop** | 20 screens ✓ | Device set-up | Bluetooth permission → "Do you already have a strap?" → pair → "Connected" ✓ | Not documented † | Name each state plainly ("Connected") | Digital Trends found the process poorly explained: you can't tell whether you finished ✓ | [Digital Trends](https://www.digitaltrends.com/wearables/whoop-4-review/) · [Lazyweb](https://lazyweb.com/company/whoop) |
| 21 | **Airbnb** | Browse with no account ✓ | Value first | First-time guests create their account inside their first booking (since 2021) ✓ | Code † | Exactly our "phone at first booking" | A login wall before browsing | [Airbnb 2021](https://airbnb.com/2021) · [NerdWallet](https://www.nerdwallet.com/travel/learn/how-to-book-an-airbnb) |
| 22 | **ChatGPT** | 0 screens before first use (since 1 Apr 2024) ✓ | Interactive try-it | Type and get an answer with no account ✓ | None | The product is the onboarding | Nothing noted | [OpenAI](https://openai.com/index/start-using-chatgpt-instantly/) |
| 23 | **Panora · Anything** (client refs 13-06-21, 13-06-27, 13-05-42) | 4 to 5 cards, then a paywall (seen in the refs) ✓ | Benefit carousel | Product UI floats as the hero on black, with one white Continue and Skip ✓ | Code or video † | Product fragments as heroes · one CTA · Skip top right | Dots-only progress · a paywall at the end · glow halos (against our no-neon rule) | `references/inbox/REF-13-05-42.png` · `REF-13-06-21.png` · `REF-13-06-27.png` |
| 24 | **Nigerian money apps** (Kuda · OPay · Moniepoint · PiggyVest) | Phone + OTP + BVN and selfie for the full tier (Kuda ✓, others †) | Account set-up | Tiered KYC: start with the minimum, unlock more later. Kuda lets you start without a BVN, with a ₦20,000 cap ✓ | Code † | Phone + OTP is what people expect † · ask for the minimum now and the rest later | SMS codes that never arrive. Vendors put it at 10 to 15%, unverified ✓ | [TechCabal](https://techcabal.com/2025/09/19/comparing-online-banking-apps-in-nigeria/) · [Message Central](https://www.messagecentral.com/blog/otp-sms-for-fintech-nigeria) |
| 25 | **Paystack Checkout** | 1 to 3 steps per payment † | Payment | Card · bank · USSD · transfer; suggests another method when one fails ✓ | Code † | Offer the next method in place when a payment fails | Sending people out of the app with no way back † | [Paystack docs](https://paystack.com/docs/payments/payment-channels/) |
| 26 | **Sweatcoin** | 5 steps today ✓ · 13 screens in Dec 2021 ✓ | Account wall → permission → product | A "Share step data" screen that names the trade before the OS dialog ✓ · a goal sheet that answers as you adjust ("Easier goal" / "Challenging goal") ✓ | 3D renders (Blender) and After Effects for the wheel ✓ · what runs in the app is not documented † | A permission button in the user's voice · a default with live feedback · they cut 13 screens to 5 | "Sign up with Apple" before any value ✓ · 3 permission prompts in 45 s (2021) ✓ · an ad-gated daily bonus and a spin wheel ✓ · a paywall right after onboarding, then a second offer ✓ · a busy Home with competing CTAs ✓ | [ScreensDesign](https://screensdesign.com/showcase/sweatcoin-walking-step-counter) · [Page Flows](https://pageflows.com/post/ios/onboarding/sweatcoin/) · [Adapty](https://adapty.io/case-studies/sweatcoin/) |

### What the evidence says
- **Apple HIG, Onboarding** ✓ ([page](https://developer.apple.com/design/human-interface-guidelines/onboarding)): design a flow that's "fast, fun, and optional". "Teach through interactivity." "Postpone nonessential setup flows." Show a splash "just long enough for people to absorb the information at a glance". Don't show a skipped tutorial again, but keep it easy to find (we already have Profile → Help → "How ARENA works").
- **Apple HIG, Managing accounts** ✓ ([page](https://developer.apple.com/design/human-interface-guidelines/managing-accounts)): "Delay sign-in for as long as possible." "Ask people to create an account only if your core functionality requires it." Its example is a shopping app that asks for sign-in only at purchase. That is our case.
- **Length** ✓ ([Mobbin, 986 apps](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows)): the average onboarding is 25 screens. Sports apps average 21.6, and only 18.8% of sports apps personalise. Our proposal reaches Home in about 7 stops, including the story.
- **The quiz rule** ✓ ([ScreensDesign](https://screensdesign.com/articles/quiz-onboarding-examples/)): sketch two answers. If both lead to the same first screen, the question isn't personalisation. "What do you play?" and "Where do you play?" both pass. "What's your level?" fails for v1, because nothing in ARENA filters by level yet.
- **Loaders** ✓ ([ScreensDesign](https://screensdesign.com/articles/building-your-plan-loading-screen-examples/)): never invent a delay. Use 100% only when the result can open. If the result is already ready, show it.
- **Location on Android** ✓ ([Android docs](https://developer.android.com/develop/sensors-and-location/location/permissions/runtime)): ask in context. On Android 12+ people can grant only Approximate, and Google recommends coarse location when it is enough. "Near you" works with approximate. The 200 m check-in ring needs precise, and Android supports asking to upgrade later.
- **OTP on Android** ✓ ([Google](https://developers.google.com/identity/sms-retriever/choose-an-api)): the SMS Retriever API reads the code with no permission and no prompt, if the SMS carries the app's hash.
- **Performance** ✓: Reanimated's [guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance) says to animate no more than 100 components on low-end Android. Expo's [benchmark](https://expo.dev/blog/the-real-cost-of-react-native-animations-benchmarking-every-approach) on a Moto G8 Plus (release build, flags on) measured Reanimated shared values at 7.25 ms per frame for 10 views, 11.98 ms for 100 and 39.94 ms for 500. The budget is 16.67 ms. In one old test Rive beat Lottie, about 60 fps against 17 fps on a Sony Xperia Z3 ([Callstack](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation)). But Rive adds about 12.3 MB of native libraries across four CPU types ([Wikimedia](https://phabricator.wikimedia.org/T433250)), which is roughly 3 MB per device † by my estimate. Code-driven SVG, as 06b already says, stays the right call.

---

## 3. Top 10 interaction ideas, ranked for ARENA

Ranked by how much each one helps a first-time player in Lagos, how well it fits Floodlight, and what it costs on a Tecno or Moto-class phone. "W1" and "W2" are the two new screens proposed in §4.

### 1. The radar finds your games ("3 games live near you right now")
- **Improves:** the end of W2 "Where do you play?" → P05 Home. This is ARENA's version of "your plan is ready", and it is real.
- **What happens:**
  - After an area chip or location, the chalk map pans to that area.
  - One radar sweep turns around the centre (1.2 s). Pins for the chosen sports drop in as the sweep passes them. The live ones start the floodlight pulse.
  - The line rolls up: **"3 games live near you right now."** Button: **Show me** → Home.
  - If the fetch is slower than the sweep, the sweep keeps turning, and one status line names the real step ("Checking who's live in Surulere"). If the data is already there, the sweep plays once and stops.
  - Never a made-up number. With 0 live: "No games live right now · 12 courts free tonight."
- **Build:** a `sweep` shared value, `withTiming` 0 → 1 over 1200 ms (linear), drives a wedge's `rotate`. Each pin has a precomputed angle. Its `useAnimatedStyle` reads `interpolate(sweep, [angle − ε, angle], [0, 1], Extrapolation.CLAMP)` for opacity and translateY. At most 12 pins. The count uses the digit roll (docs/05 §10), and the pulse uses the one shared floodlight value. Reuse the stage's SVG chalk map as a static layer, with no animated props.
- **Cost on budget Android: low.** About 14 animated views, transform and opacity only, for 1.2 s. The real cost is the native map on Home. Keep the SVG map on screen until the native map fires `onMapLoaded`, then cross-fade (200 ms).

### 2. Tap the slot yourself (scene 2)
- **Improves:** scene 2, "Book a court in seconds". This is the HIG's "teach through interactivity" ✓, done in one tap.
- **What happens:**
  - The lanes open. Court 2 · 7pm glows once at 600 ms. Drop the ghost finger.
  - The person taps it. The chip fills from its centre (`snappy`), a selection haptic plays, the price rolls ₦0 → ₦12,500 and the policy chip fades in.
  - No tap within 3 s? It fills itself and the story moves on, so nobody gets stuck.
  - The hit area is at least 48 dp, even if the chip is drawn smaller inside the stage.
- **Build:** `Gesture.Tap()` on the slot. On end: `slotFill.value = withSpring(1, snappy)`, plus `runOnJS(haptic)`. Scene 2's autoplay timer starts when `slotFill` reaches 1 (`useAnimatedReaction`). Price: one clipped column per digit, each a translateY over a 0–9 strip. On Android, call `performAndroidHapticsAsync`, which uses the haptic engine; Expo's docs advise against the Vibrator path that `impactAsync` and `notificationAsync` use on Android ✓.
- **Cost: low.** About 8 views animate for about 400 ms.

### 3. Sport tiles that draw their own court (W1 "What do you play?")
- **Improves:** new screen W1.
- **What happens:**
  - A 2-column grid of 8 tiles: Football · Basketball · Padel · Tennis · Volleyball · Track · Swimming · Anything. Each tile shows its court from above in chalk lines at 20%.
  - Tap a tile: its lines draw on at full chalk (420 ms), a small go-green tick appears in the corner, and a selection haptic plays. Multi-select.
  - Under the grid, a line changes with each tap, using a bundled venue index: **"41 courts · 6 live now."** Every answer visibly changes something, which is the quiz rule ✓.
  - **Next** is always enabled. Picking nothing means Anything.
- **Build:** each tile is an `Svg` with at most 6 `AnimatedPath`s, animated with `useAnimatedProps` on `strokeDashoffset`. Path lengths are precomputed at build time, not measured at runtime. Tile press: scale 0.97 → 1 (docs/05). Count: digit roll.
- **Cost: low.** Only the tapped tile animates, with up to 6 paths for 420 ms. Resting tiles are static SVG. Check that the 2×4 grid fits 360×640 dp at 1.3× font scale.

### 4. Your area lights up (W2 "Where do you play?")
- **Improves:** new screen W2. It also takes over from P04 Location permission in the first run.
- **What happens:**
  - The top half shows the chalk map of Lagos with about 10 district outlines.
  - Chips below: **Use my location** first, then Ikeja · Surulere · Yaba · Lekki · VI · Ilupeju · Ikoyi · Ajah.
  - Tap a district chip: its outline draws on and fills at 12%, and the map pans to it.
  - Tap **Use my location**: the system dialog opens here, in context. Android 12+ offers Approximate, and Approximate works fully on this screen. When granted, the "You are here" dot drops in and the nearest district lights up. When denied, nothing breaks and the chips stay.
- **Build:** districts are simplified SVG paths (at most 10, with at most 40 points each). The selected district animates `strokeDashoffset` and `fillOpacity` through `useAnimatedProps`. The map pan is one translate and scale on the SVG group. Check whether expo-location can ask for coarse only, or whether it always asks for both †. Either way, the design must work with Approximate.
- **Cost: low.** One group transform and one path's props.

### 5. Your picks land in Home's filter row
- **Improves:** the W2 → P05 Home hand-off. It shows people why Home looks the way it does, and lets them change it (the quiz rule: show the reason, keep it editable ✓).
- **What happens:**
  - On **Show me**, the chosen sports shrink into Home's sport chips, and the district name flies into the "Surulere ▾" area chip.
  - Home opens with **Live near you** first, because a new user has no next game yet.
  - Tapping the chips reopens W1 or W2 as a sheet.
- **Build:** this doesn't need shared-element transitions, whose state on the New Architecture I haven't verified †. Measure the source rects with `measure()` on the UI thread and draw an overlay of clones. Animate the clones' translate and scale to the target rects, measured on Home's first layout (420 ms, `smooth`). Then swap them for the real chips in one frame.
- **Cost: low to medium.** At most 9 clones move for 420 ms. The risk is Home mounting its list and map during the same frames. Mount Home first, behind the overlay, and start the flight after its first layout.

### 6. Phone number at the first booking, in a sheet over the slot
- **Improves:** P10 picker → P02/P03. Sign-up moves from the start of the app to the moment it's needed, like Airbnb ✓ and as the HIG says ✓.
- **What happens:**
  - A guest taps **Continue** on a slot. A sheet rises over the dimmed picker, and the chosen slot and price stay visible above it.
  - The phone field has +234 and accepts 080… numbers. One line under the button: "By continuing you agree to the Terms and Privacy Policy." Monzo removed 4 screens this way ✓.
  - OTP: on Android the SMS Retriever fills all 6 boxes with no tap ✓; iOS one-time-code autofill does the same †. At 30 s, offer **Send on WhatsApp** and **Call me instead**. WhatsApp fallback is a vendor recommendation ✓, and P03 already has the call option.
  - On success the tick morphs, the sheet asks one thing ("What should we call you?"), and checkout opens with the 10:00 hold starting. Nothing restarts.
- **Build:** a sheet driven by Gesture Handler with `spring.sheet`. The OTP boxes are 6 views. Autofilled digits drop in with a 30 ms stagger, and a wrong code shakes the boxes (a translateX sequence). The SMS Retriever needs a native module and the app hash in the backend's SMS template †.
- **Cost: low.**

### 7. The first touch takes control
- **Improves:** the walkthrough's interaction model (06b, "Interaction model").
- **What happens:**
  - Autoplay runs only until the person touches anything: a swipe, the slot or Continue. After that they drive, with swipe scrubbing and Continue advancing.
  - Remove tap-left/right-third and long-press-to-pause. They collide with tapping the slot in scene 2 and with any press on the stage, and the first touch already gives the pause.
  - With a screen reader on, there's no autoplay (as already specified).
- **Build:** one `autoplay` shared boolean. Any gesture's `onBegin` sets it to false and calls `cancelAnimation` on the autoplay timing.
- **Cost: none.** It removes code.

### 8. Scene 4 as one motion: the bracket ends in one post
- **Improves:** scene 4, "Join tournaments. Share the moment." Today it holds two ideas, a bracket and three feed cards, against 06b's own "one idea per scene" rule.
- **What happens:** the bracket draws and the winner's path lights up segment by segment. At the final, a single trophy photo card rises out of the final node: "post from the pitch". One story (play → win → share), with one image instead of three.
- **Build:** `strokeDashoffset` on at most 7 bracket segments, plus one card's translateY and rotate.
- **Cost: low.** It saves 2 bundled images (about 80 KB) and 2 animated views.

### 9. Timer clarity, borrowed from the Kegel apps
- **Improves:** P11 hold clock · P15 check-in window · the scene 3 distance counter · the HoldButton.
- **What happens:**
  - One big number in scoreboard numerals.
  - The state shows as colour **and** a word. Dr. Kegel uses two colours for contract and relax ✓, and ARENA's rule adds the label.
  - Before a timed hold, show how long it lasts. Kegel Men gives a 2-second "Get Ready" ✓. For us, the HoldButton draws its empty track first (120 ms), then fills over 900 ms with haptic ticks.
- **Build:** one SVG circle animating `strokeDashoffset`, plus the digit roll.
- **Cost: low.**

### 10. Hold to check in, as an optional try-it in scene 3 (parked)
- **Improves:** scene 3, "Check in and the court lights up".
- **What happens:** the ring around Check in invites a press and hold. Holding fills it with haptic ticks, and letting go early drains it. With no touch in 1.5 s, it plays by itself.
- **Why it's parked:** one try-it is enough for a 4-scene walkthrough. Build it only if usability rounds show people don't understand hold-to-check-in at P15.
- **Build:** `Gesture.LongPress().minDuration(0)`. `onBegin` starts a `withTiming` fill to 1 over 900 ms. `onFinalize` drains back to 0 if the fill hasn't reached 1. A `useAnimatedReaction` fires a haptic each time the fill crosses a 1/6 step.
- **Cost: low.**

### 11. Day 2: "Tonight near you", a reason to come back that is real (from Sweatcoin)
- **Improves:** the first return visit (days 2 to 7), where the first-run path stops. Sweatcoin's return hook is an ad-gated Daily Rewards card at the top of Home ✓, backed by a "Your first 24 hours on Sweatcoin" email ✓ ([Page Flows](https://pageflows.com/emails/product/sweatcoin/)). Ours can be real data instead of a lottery.
- **What happens:**
  - On the first open of each day, the top of Home is one card: **"Tonight in Surulere · 3 games live · 7 arenas free."** It uses the sports and area saved from W1 and W2.
  - The digits roll in once and the live pin pulses once. One tap → Home's list, filtered to tonight.
  - Nothing to claim, no ad, no wheel, no streak. With nothing on: "Quiet night in Surulere · 12 arenas free this week."
  - Guests get it too. It never asks for the phone number.
- **Build:** Home's existing Live-near-you header, with a once-a-day entrance keyed on the date (a persisted `lastSeenDay`). Entrance: the digit roll (docs/05 §10) plus one pulse on the shared floodlight value, 600 ms in total. Same guest endpoint as the radar payoff (idea 1), fetched on app start.
- **Cost: low.** About 6 animated views for 600 ms, once a day. The risk is a stale count: show the fetch time when it is older than 10 minutes.

---

## 4. Recommended changes to `docs/06b_walkthrough.md`

### The three candidates, tested
| Candidate | Verdict | Why · conditions |
|---|---|---|
| **2-tap personalisation** ("What do you play?" → "Where do you play?", Home opens filtered, "3 games live near you right now") | **Keep.** | Both questions change what the person sees (sport → pins, chips and count · area → map centre and sorting), so they pass the quiz rule ✓. Strava, Playtomic, FotMob and OneFootball all start from sport or locality ✓. Conditions: no third question · multi-select with an "Anything" default · a "Not now" that still lands on a useful Home · W2 replaces the separate location screen · the payoff number is always real. |
| **The user taps the slot in scene 2** | **Keep.** | The HIG says "Teach through interactivity" ✓. Duolingo and ChatGPT teach by doing ✓. Conditions: a 3 s fallback so autoplay never stalls · a 48 dp hit area · remove the stage's tap-thirds navigation, which would fight the slot tap. |
| **Browse before sign-up; phone at the first booking** | **Keep. This is the strongest of the three.** | HIG ✓ · Airbnb ✓ · Duolingo (about +20% daily users, secondhand) ✓ · ChatGPT ✓ · FotMob ✓. Headspace is criticised for doing the opposite ✓. Conditions: the API must serve arenas, availability and live counts to guests · sign-up must return to the same slot, never to the start ✓ · plan for SMS that never arrives. |

### Changes, in order
1. **Welcome end state:** replace **Continue with phone** with **Find a game** (go). Keep **I have an account** (ghost). The brand line and the live ticker stay.
2. **Add W1 "What do you play?"** after Welcome (idea 3). It has 8 court-line tiles, multi-select, a live count line, **Next**, and "Not now" at top right. Headline in Sora ExtraBold capitals, no body line.
3. **Add W2 "Where do you play?"** (idea 4). It has district chips and **Use my location**. This screen replaces P04 in the first run. Ask for location here and design for Approximate. Ask for precise location at the first check-in (P15), which is the only place the 200 m ring needs it.
4. **End W2 with the radar payoff** (idea 1), then **Show me** → P05 Home, already filtered (idea 5). Prefetch the venue index and live counts while the splash plays. Never show an invented count, on the ticker or anywhere else. If the data isn't back, hide the number, as the O state already does.
5. **Scene 2:** the person taps Court 2 · 7pm (idea 2). Delete the ghost finger. Add the 3 s fallback.
6. **Interaction model:** delete tap-right/left-third and long-press-to-pause. The first touch ends autoplay (idea 7). Swipe-to-scrub, Continue, Skip and Android back stay as written.
7. **Scene 4:** bracket → one trophy post card, instead of three fanned feed cards (idea 8). Keep the headline. The line could become "Find tournaments near you, follow every round, post from the pitch."
8. **Sign-up moves to the first account action.** Booking, check-in, joining a tournament, posting and saving an arena each open the same phone sheet in context (idea 6). Use a terms line, not a checkbox screen. Offer WhatsApp and call fallback at 30 s. Ask only for the first name. **Knock-on for P02 (orchestrator to decide):** drop the password and the up-front email. With phone + OTP, a password adds a screen and something to forget †.
9. **No notification prompt in onboarding.** Ask on the Matchday Ticket after the first booking ("Remind me 2 hours before"), where the reason is obvious. This follows the HIG and Android's in-context permission rule ✓.
10. **Returning people:** **I have an account** → phone → OTP → Home, with their saved sports and area. Skip W1 and W2, as Opal now skips questions it already knows ✓. Guests' picks are saved on the device and attached to the account at sign-up.
11. **Architecture (performance):** one `progress` value from 0 to 4 still drives everything. But layers outside the current scene and its neighbours should stop updating: toggle a per-layer `active` flag with `useAnimatedReaction`, and hide inactive layers. Keep at most about 40 views animating at any moment. Expo's Moto G8 Plus numbers show the cost climbing with view count ✓. Run the 60 fps check in a release build, which is the build that counts ✓.
12. **Haptics:** on Android, use `performAndroidHapticsAsync` for selection and success ✓. Skip haptics on devices without a haptic engine, rather than buzzing the vibration motor.
13. **Time budget:** someone who watches everything should reach Home in **25 to 30 s** †: splash 1.1 s · 4 scenes × 3.2 s · up to 3 s for the slot tap · W1 and W2 (2 to 4 s each) · the sweep 1.2 s. Someone who taps Skip should reach Home in **about 10 s** †. Measure it, don't trust these estimates.
14. **Definition of done, add:** one analytics event per scene, per Skip and per W1/W2 answer, plus time-to-Home and time-to-first-booking. Welltory's "zero drop-off" claim had no numbers behind it, so we measure our own. Also add one usability round with 5 Lagos players on budget Android phones before the critique.

**New first-run path:**
```
P00 Splash (1.1 s)
 → P01 scenes 1–4 (≈ 13 s · scene 2 waits up to 3 s for the slot tap)
 → Welcome  [Find a game]                [I have an account → phone → OTP → Home]
 → W1 What do you play?   (Not now → Home, all of Lagos)
 → W2 Where do you play?  (chips or Use my location)
 → radar payoff (≈ 1.2 s): "3 games live near you right now"  [Show me]
 → P05 Home, filtered
First booking → phone sheet → OTP → first name → checkout (the 10:00 hold starts)
Skip (any scene) → Welcome
```

**Not recommended:**
- A third question. Skill level, play times and group size all fail the "changes what you see" test for v1.
- A "building your plan" loader with invented steps or delay ✓.
- Rive, Lottie or video in the walkthrough. They add runtime or data cost on budget Android for nothing our SVG stage can't do ✓.
- Countdown urgency of any kind (the Kegel and Sweat paywalls).
- Name, email or terms screens before Home.

### Open questions this raises
| # | Question | Default proposed | Owner |
|---|---|---|---|
| 1 | Which "Sweet" app did the client mean? | Answered 18 Dec 2026: both Sweat and Sweatcoin | Client |
| 2 | Can the API serve arenas, availability and live counts to guests (no token)? | Yes, rate-limited per device | Backend |
| 3 | Does the 10:00 hold start after OTP (proposed) or at the slot tap? | After OTP, so verifying doesn't eat the hold | Backend / Product |
| 4 | Does a player account need a password at all? | No: phone + OTP, plus "Get a call" and WhatsApp fallback | Product |
| 5 | District outlines for Lagos: source and licence? | Simplified OpenStreetMap boundaries with attribution † | Design / Tech lead |
| 6 | Can the SMS template carry the Android app hash (for zero-tap OTP)? | Yes | Backend |

---

## Sources
- Apple HIG: [Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding) · [Managing accounts](https://developer.apple.com/design/human-interface-guidelines/managing-accounts)
- Android: [Location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions/runtime) · [SMS Retriever vs User Consent](https://developers.google.com/identity/sms-retriever/choose-an-api)
- Expo: [Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) · [Animation benchmark](https://expo.dev/blog/the-real-cost-of-react-native-animations-benchmarking-every-approach)
- Reanimated: [Performance guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance)
- Rive vs Lottie: [Callstack](https://callstack.com/blog/lottie-vs-rive-optimizing-mobile-app-animation) · [Wikimedia Phabricator (Rive Android size)](https://phabricator.wikimedia.org/T433250)
- Studies: [Mobbin, 1,460 flows](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows) · [ScreensDesign: quiz onboarding](https://screensdesign.com/articles/quiz-onboarding-examples/) · [ScreensDesign: plan loaders](https://screensdesign.com/articles/building-your-plan-loading-screen-examples/)
- Per-app links are in the table in §2.
