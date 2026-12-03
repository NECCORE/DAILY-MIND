# COMMUNITY PULSE Roadmap

## Stage 0. Product definition & boundaries — complete

- [x] Binding product direction and non-monetary Spark policy (`docs/PRODUCT_DIRECTION.md`).
- [x] Strictly cooperative, zero-monetization, zero-crypto scope.

## Stage 1. Hackathon MVP vertical slice — implemented locally

- [x] Devvit Web React client (`splash.tsx`, `game.tsx`, `index.css`) with mobile/desktop responsive layout and reduced-motion support.
- [x] Deterministic daily Pulse Core rotation (`src/shared/game.ts` and Rust reference `core/src/lib.rs`).
- [x] Server-authoritative Hono API (`/api/state`, `/api/tap`, `/api/leaderboard`) with Redis `WATCH/MULTI/EXEC` atomicity and UUID v4 idempotency.
- [x] Subreddit + pinned UTC date + user state isolation with 35-day TTL.
- [x] Shared `25%`, `50%`, `75%`, `100%` milestones, non-monetary badges, and daily Spark leaderboard.
- [x] Automated unit and integration-style tests using an isolated `FakeRedis` test double.
- [x] Hackathon submission description and under-60s demo video shot list (`docs/HACKATHON_SUBMISSION.md`).

## Stage 2. Live Reddit Devvit verification — awaiting user login

- [ ] Interactive `devvit login` by project maintainer.
- [ ] `devvit upload` and `devvit playtest` in a public test subreddit (<200 members).
- [ ] End-to-end verification of moderator post creation, refresh persistence, multi-user taps, and UTC post pinning inside live Reddit clients (desktop + mobile).
- [ ] Record sub-60s hackathon demo video and submit before contest deadline.

## What this roadmap is not

Passing local unit tests, integration mocks, linting, type-checking, and `vite build` does not prove live Reddit behavior until a real `devvit playtest` is executed.
