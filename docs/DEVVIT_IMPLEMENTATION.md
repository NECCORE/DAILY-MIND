# Devvit Web Implementation

## Foundation

COMMUNITY PULSE is built on the official Devvit Web React starter (`devvit.json`, `src/client/`, `src/server/`, `src/shared/`).

## Game post creation

A subreddit moderator selects **Create COMMUNITY PULSE** from the subreddit menu (`/internal/menu/post-create`). The server calls `reddit.submitCustomPost` targeting the `game` entrypoint and pins `gameDate` (UTC `YYYY-MM-DD`) and `gameVersion` (`1`) in `postData`.

## API endpoints

- `GET /api/state` — returns today's (or post-pinned) `core` spec, authenticated player's `tapsUsed` / `tapsRemaining` / `spark` / `badge`, `community` charge and milestone progress, and top-10 `leaderboard` with `playerRank`.
- `POST /api/tap` — validates `{ requestId }` (UUID v4), rejects forged progress/identity fields, enforces the 30-tap daily limit atomically via Redis `WATCH/MULTI/EXEC`, stores a compact idempotency marker, and returns updated snapshots plus `newlyUnlockedMilestones`. A duplicate request returns the current snapshot with `replayed: true` and zero additional award.
- `GET /api/leaderboard` — returns the top-10 daily Spark contributors for the post's `(subreddit, date)` along with the current player's rank and Spark.

## Security & validation invariants

- Session resolution requires valid `reddit.getCurrentUsername()`, `context.subredditName`, and `context.postId`.
- Identifier normalization restricts subreddit and username Redis segments to `[A-Za-z0-9_-]{1,64}` to prevent key-delimiter injection.
- Request payloads containing client-supplied progress or identity keys (`spark`, `charge`, `taps`, `username`, `subreddit`, `date`, etc.) fail closed with HTTP `400`.
- Corrupted negative or out-of-bounds Redis counters fail closed with HTTP `500` rather than resetting or wrapping.
- All Redis records expire automatically after 35 days.

## Development & verification status

Node.js `24.18.0+` is required. Local unit, integration (via `FakeRedis`), type, lint, format, and Vite production builds can be run locally without Reddit credentials. Live Reddit installation, moderator menu invocation, and real Devvit Redis concurrency still require manual `devvit login` and `devvit playtest` against a test subreddit.

## What this implementation is not

A clean local build or mocked test suite does not prove the app is uploaded, published, or verified inside live Reddit until a real `devvit playtest` session is completed.