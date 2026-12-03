# COMMUNITY PULSE — Architecture

## Components

### Devvit Web client (`src/client/`)

- `splash.tsx` (`splash.html`) renders the inline post preview card inside Reddit feeds and opens expanded mode via `requestExpandedMode`.
- `game.tsx` (`game.html`) renders the interactive Pulse Core, tactile tap control, SVG progress ring, remaining taps, Spark/badge card, community milestones, daily leaderboard, offline/error/retry/exhausted states, and reduced-motion accessibility toggle.
- The client never mints Spark or community charge locally; all updates come strictly from server responses.
- Pending tap `requestId`s (UUID v4) are persisted in `sessionStorage` keyed by `core.id` so network retries or page reloads replay the exact same request ID safely.

### Devvit Web server (`src/server/`)

- `src/server/index.ts` mounts `/api` and `/internal/menu` on Hono.
- `src/server/routes/pulse.ts` implements the pure, injectable API router (`GET /api/state`, `GET /api/leaderboard`, `POST /api/tap`) and `resolveSessionFromContext`.
- `src/server/routes/api.ts` binds Devvit's `context`, `redis`, and `reddit` to the router.
- `src/server/core/post.ts` and `src/server/routes/menu.ts` create custom Reddit posts with `{ gameDate, gameVersion }` stored in `postData`.

### Shared domain logic (`src/shared/game.ts`)

Pure, deterministic TypeScript functions for:

- UTC `YYYY-MM-DD` validation and calendar day calculation.
- Deterministic daily core theme, glyph, colors, mission, target charge, and milestone threshold generation.
- UUID v4 request ID validation and identifier sanitization (preventing Redis key injection).
- Non-monetary personal badge tiers and community snapshot projection.
- `applyTapDecision` enforcing the 30-tap daily cap, non-negative bounds, and `MAX_SAFE_COUNTER` overflow guard.

### Rust reference core (`core/src/lib.rs`)

An independent `#![forbid(unsafe_code)]` Rust crate mirroring the deterministic daily theme rotation, target charges, milestone thresholds, and 30-tap / overflow decision rules with unit tests. It is a standalone reference implementation and is not called by the Node/Devvit runtime.

## Game day & pinned posts

A UTC game day runs from `00:00:00` to `23:59:59 UTC`. When a post is created via the moderator menu, `postData.gameDate` and `postData.gameVersion` are pinned on the post. Reopening an earlier post after UTC midnight continues reading and updating that post's pinned UTC date, while new posts created after midnight start a fresh daily core.

## Redis key layout & atomicity

All keys are scoped by subreddit (lowercased), pinned UTC date, and canonicalized username (lowercased):

- `community-pulse:v1:<subreddit>:<date>:charge` — integer string storing shared community charge.
- `community-pulse:v1:<subreddit>:<date>:leaderboard` — Redis Sorted Set of `usernameLower -> spark`.
- `community-pulse:v1:<subreddit>:<date>:names` — Redis Hash of `usernameLower -> displayUsername`.
- `community-pulse:v1:<subreddit>:<date>:player:<user>` — JSON `{ tapsUsed, spark }`.
- `community-pulse:v1:<subreddit>:<date>:player:<user>:req:<uuid>` — compact idempotency marker storing only `{ status: 200, requestId }`; full response snapshots are not duplicated into every request key.

`POST /api/tap` watches the charge key, player key, and request deduplication key together via `redis.watch(...)`, verifies idempotency and invariants, and commits all updates (player state, community charge, leaderboard sorted set, display-name hash, idempotency record, and 35-day TTLs) inside one `MULTI/EXEC` transaction with up to 64 conflict retries using bounded exponential backoff and request-specific jitter. A replay returns the current server snapshot with `replayed: true`; it never awards Spark or charge again. Malformed existing markers fail closed instead of being treated as new requests. The compact marker is retained for the same 35-day window as the related state.

## Platform capacity boundary

Devvit documents a finite per-installation limit for concurrently active Redis transactions and a five-second transaction execution timeout. The local adversarial harness verifies optimistic-lock conflict handling, but it does not emulate the platform-wide transaction admission limit. This must be verified in a real Devvit playtest before a public rollout.

## What this architecture is not

This is not a microservice backend, does not use external databases or external APIs, and contains no payment, wallet, or token infrastructure.