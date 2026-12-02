# COMMUNITY PULSE — Product Direction

## Product purpose

Build an original daily cooperative tap game for Reddit's Devvit Interactive Posts. The goal is to create a delightful, repeatable community ritual that brings subreddit members together around one shared daily challenge.

## Core loop

1. Each subreddit has one shared Pulse Core for the current UTC game day.
2. Each player receives a fixed daily allowance of taps (initial target: 30).
3. A valid tap is accepted by the server, adds one unit to the shared community charge, and earns one Spark point for the player.
4. The interface immediately reflects the player's remaining taps, personal contribution, and the community's shared progress.
5. Community milestones unlock non-monetary visual celebrations and community badges.
6. A daily leaderboard highlights helpful participation without creating any cash or financial value.
7. The shared core and daily allowance reset on the next UTC game day. Existing posts retain their original pinned game date/version.

## Product identity

- Working title: COMMUNITY PULSE.
- Tagline: Tap together. Charge the daily core.
- Genre: daily cooperative arcade / incremental challenge.
- Primary action: one large, satisfying tap control.
- Community hook: every player's contribution advances the same subreddit-wide objective.
- Daily novelty: the core's visual theme, target, milestone effects, and short daily mission rotate deterministically by date.

## Internal points policy

Spark is a non-transferable, non-purchasable, non-redeemable in-game score only.

- It has no monetary value.
- It cannot be bought, sold, withdrawn, transferred, exchanged, or sent to an external wallet.
- No blockchain, cryptocurrency, token, payment, tipping, paid boost, advertising, or monetization integration is to be implemented.
- Spark may only unlock cosmetic game customization or appear in game progress/rankings, subject to the final Devvit rules review.
- The game must remain fully playable without spending Spark.

## Hackathon constraints

- Build with Reddit Devvit Web and Interactive Posts.
- Keep all app UI, documentation, and submission materials in English.
- The app must be free and available for judging/testing.
- Upload and playtest only; do not submit the app for public publishing during the hackathon.
- Prepare a public test subreddit with fewer than 200 members and a working demo post.
- Prepare a concise project description and a demo video under one minute.
- Retain ownership of project intellectual property. Do not grant Reddit exclusive rights or promise an assignment of IP. Any future commercial arrangement is a separate decision after the contest.

## Technical requirements

- Server-authoritative tap accounting. The client must never mint Spark or community charge locally.
- Isolate state by subreddit and UTC game date.
- Use atomic Redis operations for shared progress and per-player tap limits.
- Make tap requests idempotent so network retries cannot award duplicate points.
- Validate all request fields and enforce daily limits on the server.
- Prevent negative counters, overflow, forged player identity, replay abuse, and cross-subreddit state leakage.
- Keep the app functional on mobile and desktop Reddit clients.
- Provide clear loading, success, exhausted-taps, error, and offline/retry states.
- Include automated tests for date boundaries, concurrency, idempotency, limits, and subreddit isolation.

## Scope control

The first release is a polished hackathon MVP. Do not add payments, blockchain, external accounts, tokenomics, cash prizes, transferable assets, or monetization. Do not overbuild generic game-platform abstractions.

## What this project is not

COMMUNITY PULSE is not a cryptocurrency, meme coin, investment product, gambling product, cash-reward scheme, generic click-farm, or payment application. It is a free daily cooperative game inside Reddit.
