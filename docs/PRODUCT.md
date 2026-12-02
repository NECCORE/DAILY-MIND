# COMMUNITY PULSE — Product Specification

## Purpose

COMMUNITY PULSE (_"Tap together. Charge the daily core."_) is a daily cooperative arcade game built for Reddit Interactive Posts. Each UTC day gives a subreddit one shared Pulse Core to charge together through up to 30 server-verified taps per participant.

## Core game loop

1. A moderator publishes a daily **COMMUNITY PULSE** post (or a user opens today's post).
2. The inline feed card (`splash.html`) displays the pinned UTC date's core theme, mission, and live charge preview when available.
3. Opening expanded mode (`game.html`) reveals the shared Pulse Core, remaining personal taps (`0–30`), personal Spark score and badge, community charge progress, next milestone, and top-10 daily Spark leaderboard.
4. Tapping the Pulse Core dispatches an idempotent `POST /api/tap` request with a UUID v4 `requestId`.
5. The server validates identity, subreddit, pinned date, version, and remaining daily taps, then atomically increments community charge by `1`, increments player taps/Spark by `1`, and updates the daily leaderboard.
6. Crossing `25%`, `50%`, `75%`, and `100%` unlocks shared non-monetary community badges (`First Spark`, `Halfway Surge`, `Critical Mass`, `Core Charged`) with celebration feedback.
7. Once a player uses all 30 taps, the button enters a calm completed state while the player can still refresh and follow community progress.

## Spark & fairness policy

- Spark is strictly a non-transferable, non-purchasable, non-redeemable in-game score and cosmetic progression value.
- Spark has zero monetary value and cannot be exchanged, withdrawn, bought, sold, or transferred between users.
- No monetization, paid boosts, ads, crypto, tokens, wallets, or external accounts exist anywhere in the product.
- Server authority and atomic Redis `WATCH/MULTI/EXEC` transactions ensure retries, refreshes, and concurrent taps cannot bypass the 30-tap limit or inflate Spark.

## Privacy

- Only the Devvit-authenticated Reddit username, subreddit context, and post ID are processed at runtime.
- No PII beyond Reddit usernames, no off-platform analytics, and no external APIs are used.
- Daily Redis records automatically expire after 35 days.

## What this project is not

COMMUNITY PULSE is not a cryptocurrency, meme coin, blockchain app, gambling product, cash-reward scheme, ad network, or payment/checkout application. It is a free daily cooperative game inside Reddit.
