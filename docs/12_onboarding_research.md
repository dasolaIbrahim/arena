# 12 · Onboarding research brief (run in Phase 0, before the walkthrough is built)

**Client request:** research interesting onboarding flows, including the **Sweet app** and **Kegel apps**, plus other notable onboarding interactions, and use the findings to make ARENA's walkthrough and first-run experience world-class.

## What to research (run these in parallel; see `docs/13_agents_and_local_models.md`)

### A. Named by the client
| App | Notes for the researcher |
|---|---|
| **"Sweet" app** | The exact app is unclear. Search for it first. If no clear match turns up, check **Sweat** (the Kayla Itsines fitness app) as the likely intended one, and ask the client to confirm in the Phase 0 gate. Capture its onboarding screens and motion. |
| **Kegel apps** | e.g. **Kegel Men**, **Dr. Kegel**, **The Coach: Kegel**, Kegel Trainer. Known for long, personalised quiz onboarding (goal selection → profile → a "building your plan" loader → a personal plan → paywall), strong timers and clear visual feedback. ScreensDesign has full screen-by-screen videos of these flows. **Take:** progressive personalisation, the "your plan is ready" payoff, timer clarity. **Don't take:** the length (we have no paywall), or a sensitive-health tone. |

### B. Benchmarks to include
- **Interactive "try it" onboarding:** Duolingo (value before sign-up), ChatGPT ("Try it first"), Apple Fitness, Headspace, Calm, Strava, Airbnb, Revolut, Monzo, Opal, Finch, Arc Search.
- **Motion-led funnels:** the Welltory onboarding built in Rive (reported near-zero drop-off across its animated screens), Panora (in our references), Anything (in our references), Noom (long funnel; study it as a cautionary tale).
- **Sports:** Playtomic, Fotmob, OneFootball, Strava, Nike Run Club, Whoop, Sorare.
- **Local trust & payments:** Paystack, Moniepoint, OPay, Kuda, PiggyVest (Nigerian user expectations for phone + OTP and money screens).

### C. Where to look
App Store / Play Store screenshots and previews, ScreensDesign, Mobbin, Page Flows, UXCam / Appcues / Userpilot teardowns, Rive and LottieFiles community files, Dribbble or Behance motion shots, and Apple's HIG Onboarding page. (Use web search and fetch. Respect copyright: take notes and capture small reference frames, and don't republish them.)

## Principles to test our flow against
- Apple's HIG says onboarding should be **fast, fun and optional**, and recommends making it interactive, so people can safely try an action or discover a feature.
- Give value before asking for much (Duolingo and ChatGPT both do this).
- Keep personalisation short and useful: each question must change what the user sees next.

## Output: `docs/research/onboarding.md`
1. A table of **15–25 flows**: app · screen count · pattern (benefit carousel / interactive try-it / quiz-personalisation / story stage) · signature interaction · motion technique (Rive, Lottie, code, video) · what to steal · what to avoid · link.
2. **Top 10 interaction ideas** ranked for ARENA. Each one names the scene or screen it improves, how it would be built in Reanimated, and its performance cost on budget Android.
3. **Recommendation: changes to `06b_walkthrough.md`**. Candidates the studio expects (validate them, don't assume):
   - A **2-tap interactive personalisation** after the story: "What do you play?" (sport court tiles, multi-select, each tile animates its court lines drawing on) → "Where do you play?" (area chips + location permission with the radar). The Home screen then **opens already filtered to those sports and that area**, the "your plan is ready" payoff, in ARENA terms "**3 games live near you right now**".
   - **Try-it moment:** in scene 2, the user taps a slot themselves (instead of a ghost finger) and gets the haptic + price roll.
   - Value before sign-up: let users browse the live map and arena details **before** creating an account; ask for the phone number at the first booking.
4. Present at the Phase 0 gate together with the reference synthesis.
