# COMMUNITY PULSE — Hackathon Submission & Demo Plan

## Concise submission description

**COMMUNITY PULSE** (_"Tap together. Charge the daily core."_) is a free, cooperative daily game built for Reddit Devvit Interactive Posts. Every UTC day, each subreddit gets one shared Pulse Core with a rotating visual theme, daily mission, and community charge goal. Each Redditor receives 30 server-verified taps per day; every tap adds `+1` to the shared subreddit charge and awards `+1` non-monetary Spark score toward personal cosmetic badges and the daily subreddit leaderboard. Reaching `25%`, `50%`, `75%`, and `100%` unlocks shared community badges and celebrations—bringing members together around a fast, tactile, accessible daily ritual right inside the Reddit feed.

### Highlights

- **Server-authoritative & race-safe**: Atomic Redis `WATCH/MULTI/EXEC` transactions enforce the 30-tap daily allowance and increment shared community charge without race conditions.
- **Idempotent retries**: Every tap sends a client-generated UUID v4 `requestId` persisted in session storage; retries never award twice; duplicate requests receive the current server snapshot with an explicit replay marker.
- **Pinned UTC posts**: Older posts retain their pinned `gameDate` and `gameVersion` in `postData`, while new daily posts reset cleanly at `00:00 UTC`.
- **Accessible & mobile-ready**: Built for thumb-friendly mobile and desktop viewports with keyboard support and a dedicated Reduced Motion toggle alongside `prefers-reduced-motion`.
- **Strictly non-monetary**: No tokens, wallets, payments, purchases, ads, or cash value—Spark exists purely as an in-game cooperative score.

---

## Demo video shot list (under 60 seconds)

Target runtime: **52–58 seconds** (16:9 desktop or split desktop/mobile frame, clean English captions).

1. **0:00–0:07 — Hook & Inline Post Card**
   - _Visual_: Test subreddit feed showing a pinned **COMMUNITY PULSE** Interactive Post (`splash.tsx`) with today's theme pill, mission, and live charge bar.
   - _Voiceover / Caption_: "Every day, your subreddit shares one Pulse Core. Tap together to charge it."
2. **0:07–0:15 — Opening the Core & Tactile Tapping**
   - _Visual_: Click **"Tap into today’s core"** to enter expanded mode (`game.tsx`). Show the glowing SVG progress ring, 30-tap allowance, and tap the central core 4–5 times rapidly; highlight `+1 Spark` feedback and real-time counter updates.
   - _Voiceover / Caption_: "Each member gets 30 server-verified taps per UTC day. Every tap adds 1 community charge and 1 non-monetary Spark."
3. **0:15–0:27 — Milestone Celebration & Cooperation**
   - _Visual_: Switch to a second Redditor account (or show multi-user session) tapping across the `25%` threshold (`First Spark` badge). Capture the celebratory milestone banner and the Daily Spark Leaderboard updating live.
   - _Voiceover / Caption_: "Reach 25%, 50%, 75%, and 100% together to unlock community badges and climb the daily Spark board."
4. **0:27–0:37 — Reliability, Refresh Persistence & Exhausted State**
   - _Visual_: Complete the 30th tap (`0 / 30 left`, `Maxed Today` state), refresh the post to prove server persistence, and briefly show the **Motion: Reduced** toggle + mobile viewport layout.
   - _Voiceover / Caption_: "Atomic Redis transactions and UUID idempotency keep every tap fair—even across refreshes and flaky connections."
5. **0:37–0:47 — Daily Theme Rotation & Pinned UTC Dates**
   - _Visual_: Quick split view showing two different daily cores (e.g., `Solar Dynamo` vs `Tidal Resonance`) and an older pinned UTC post retaining its original score.
   - _Voiceover / Caption_: "Six deterministic themes rotate every UTC midnight, while older posts stay pinned to their day."
6. **0:47–0:56 — Closing Card**
   - _Visual_: End card with **COMMUNITY PULSE** logo/glyph, tagline _"Tap together. Charge the daily core."_, and note: _"Free Reddit Devvit Web Interactive Post · Non-monetary in-game Spark only."_