# Explainer videos (owner, 18 Dec 2026, "WATCH THE FOLLOWING VIDEOS")

Six files in `~/Downloads`, made 18 Dec 21:10-21:12, all 1080 × 1920, 30 fps, with a voice-over. Watched 19 Dec at one frame a second (`*.sheet.jpg` here) and transcribed locally with Whisper small (`transcripts.txt`).

## What we watched
| File | Length | The one idea |
| --- | --- | --- |
| 01_game_tonight | 26 s | Join a game that's on right now: live pins, spots left, "Tap Join, you're in", play, post the score, friends tap in for next time |
| 02_book_a_court | 25.5 s | Book a court in 3 taps as a team: sport, time, pay your share (₦30,000 split 10 ways = ₦3,000 each), pay links to the other 9, "Kickoff in 1 hour" |
| 03_tournament | 26 s | Run your own tournament: 4 teams from 4 areas, one invite pings everyone, 20 players in, Saturday 4 pm, the bracket draws itself, Ikeja champions, share the final |
| 04_venues | 27 s | For owners: list your court (photos · sports · price), go live on the map, fill your evenings (₦100,000 · all booked), get verified, players find you |
| livepin | 26 s | The Find · Book · Play · Share story on mint and chalk: map and peek card, slots and "Book 7 pm · ₦3,000", live score, result card |
| livepin_15s | 15 s | The same, cut to 15 s |

## What it tells the product team
- **Two ways to book, both real** (owner, 19 Dec 00:01: "you can book a slot both as an individual and as a team"). As one person you take a spot in a game at a slot: "8 going · 2 slots left at 7 pm", "Book 7 pm · ₦3,000", "You're in". As a team you take the whole court for the slot and split it: "Court, 1 hour ₦30,000 · Split 10 ways · You pay ₦3,000 · The other 9 pay their share by link · All 10 players paid". The contract now records who a booking is for (`Booking.bookedFor`); the split-pay and "join a spot" flows are the open design question (docs/11 #16).
- **The livepin film is the walkthrough storyboard.** Find (map + peek card) → Book (slot chips + spots + one green button) → Play (live score card) → Share (result card). Each scene's motion shows its line, exactly what the owner asked of the splash (docs/06b).
- **A push notification opens every story**: "Yaba Court is live · 8 playing, 2 slots left at 7 pm". The notification card and the five templates in docs/15 §6 are the same thing.
- **Owners' story** (04): list → live on the map → evenings fill → verified sign on the gate → players find you. This is the merchant onboarding order.
- **Look.** The films use chalk, mint and full Signal backgrounds. The app stays dark (Floodlight), Signal only on the one main button and the live signals. The stories and components carry over; the light backgrounds do not.

## Components the films use that the library lacks
Notification card (push style, app icon + status badge) · spots meter (10 segments, "2 spots left") · avatar stack with +N · split-pay row (initials, "You pay", "pay links sent to 9 players") · live score card ("Bibs v Skins · first to 11 · 9–8") · result share card ("Final 7–5 · Bibs win at Yaba Court · Saved to your games") · "14 games on near you right now" tile · players-in rows (5 circles per team ticking to checks) · week strip with one day ringed · Verified Arena badge and gate sign · owner's Tonight list with avatars, totals and "All booked" · "Kickoff in 1 hour" lock-screen notification.

## Lines to keep
Game tonight? · There's one near you · Tap Join, you're in · Winner stays on · first to 11 · 3 taps to book a court · Split it 10 ways · ₦3,000 each · Kickoff in 1 hour · All 10 players paid · Run your own tournament · The bracket draws itself · Still empty at 8 pm? · Fill your evenings · Players find you · Find a game tonight · Find a game near you · Get the app · Launching in Lagos

## Where things are
Videos: `~/Downloads/ARENA_explainer_*.mp4` (not copied into the repo; 97 MB). Contact sheets and transcripts: this folder. Frame grabber: AVFoundation (`sheet.swift`, scratch), since ffmpeg isn't installed.
