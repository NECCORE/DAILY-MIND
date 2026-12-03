# COMMUNITY PULSE

**Tap together. Charge the daily core.**

COMMUNITY PULSE is a free daily cooperative tap game built for Reddit Devvit Web Interactive Posts. Each UTC day gives a subreddit one shared Pulse Core to charge together—up to 30 server-verified taps per member per day—with shared community milestones, non-monetary badges, and a daily Spark leaderboard.

## Gameplay & rules

1. **One shared Pulse Core per subreddit and UTC date**: Each post pins its UTC game date (`YYYY-MM-DD`) and game version (`v1`) in `postData` at creation time. Reopening an older post preserves that day's core and history.
2. **Daily allowance (30 taps)**: Every Reddit participant gets 30 valid taps per subreddit and UTC game day.
3. **1 Tap = +1 Community Charge & +1 Spark**: Each server-accepted tap increments the subreddit's shared core charge by `1` and awards the player `1` Spark.
4. **Shared milestones & badges**: Reaching `25%`, `50%`, `75%`, and `100%` of the daily core target triggers visual celebrations and non-monetary community badges (`First Spark`, `Halfway Surge`, `Critical Mass`, `Core Charged`). Tapping past `100%` enters Supercharged mode so later members can still participate.
5. **Deterministic daily rotation**: Six distinct core themes (`Solar Dynamo`, `Tidal Resonance`, `Verdant Canopy`, `Aurora Prism`, `Crimson Forge`, and `Starlight Relay`) and daily targets rotate deterministically by UTC calendar date.
6. **Daily Spark leaderboard**: Highlights the top 10 daily contributors per subreddit and pinned date alongside the current player's rank and personal badge (`Ready to Pulse`, `Contributor`, `Pulse Weaver`, `Core Keeper`, `Full Charge`).

## Spark & privacy policy

- **Non-monetary score only**: Spark is a non-transferable, non-purchasable, non-redeemable in-game score and cosmetic progression value. It has no cash or external value.
- **Zero external services**: All game state is stored strictly inside Reddit's Devvit Redis instance, scoped by subreddit, pinned UTC game date, and canonicalized Reddit username.
- **Data retention**: Per-day player records, community charge counters, leaderboard sets, and idempotency records automatically expire after 35 days (`3,024,000` seconds).
- **Minimal identity**: Only the authenticated Reddit username provided by Devvit's `reddit.getCurrentUsername()` is used to enforce daily limits and render the subreddit's daily leaderboard. No emails, passwords, wallets, or off-platform tracking are collected.

## Architecture

- [`src/shared/game.ts`](src/shared/game.ts) — Deterministic daily core catalog, UTC date validation, milestone evaluation, personal Spark badges, and tap state-transition rules.
- [`src/server/routes/pulse.ts`](src/server/routes/pulse.ts) — Pure Hono API router (`/api/state`, `/api/tap`, `/api/leaderboard`) with server-authoritative Redis `WATCH/MULTI/EXEC` transactions, UUID v4 idempotency deduplication, forged-field rejection, and fail-closed counter checks.
- [`src/server/routes/api.ts`](src/server/routes/api.ts) — Devvit Web adapter binding `@devvit/web/server` `context`, `redis`, and `reddit` to the API router.
- [`src/server/core/post.ts`](src/server/core/post.ts) & [`src/server/routes/menu.ts`](src/server/routes/menu.ts) — Moderator subreddit menu action (`Create COMMUNITY PULSE`) that creates a custom post pinned to the current UTC date.
- [`src/client/splash.tsx`](src/client/splash.tsx) — Inline Reddit post preview card launching expanded mode.
- [`src/client/game.tsx`](src/client/game.tsx) — Tactile React UI with dynamic theme tokens, live community progress ring, offline/error/retry/exhausted states, reduced-motion accessibility support, milestones, and leaderboard.
- [`core/`](core/src/lib.rs) — Independent Rust reference implementation of the deterministic daily core and tap rules (`#![forbid(unsafe_code)]`).
- [`tests/`](tests/) — Automated unit and integration tests using an isolated in-memory Redis test double (`FakeRedis` with optimistic `WATCH/MULTI/EXEC` key versioning).

## Development & test instructions

Requirements:

- Node.js `24.18.0` or newer
- npm
- Stable Rust toolchain (optional, for the `core/` reference crate)
- A Reddit Developer account and test subreddit for `devvit login` and `devvit playtest`

Run checks locally:

```sh
npm ci
npm run test:types
npm run lint
npm run test:unit
npm run format:check
npm run build
```

Rust reference core checks:

```sh
cargo test --manifest-path core/Cargo.toml --locked
```

Manual Reddit playtest (requires interactive Devvit authentication by the developer):

```sh
npx devvit login
npm run dev
```

## Current verification boundary

- Local unit/integration tests use an isolated in-memory `FakeRedis` test double rather than a live Reddit Devvit Redis instance.
- Passing local checks and `vite build` does not verify live Reddit deployment, moderator menu execution, or real Devvit playtest behavior until `devvit login` and `devvit playtest` are run against a real test subreddit.

## What this project is NOT

COMMUNITY PULSE is **not** a cryptocurrency, token, meme coin, blockchain application, wallet, investment product, gambling product, cash-reward scheme, ad network, or payment/checkout app. It includes zero monetization, zero paid boosts, and zero transferable assets. It is a free daily cooperative game inside Reddit.
