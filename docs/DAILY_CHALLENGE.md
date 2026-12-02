# Daily Pulse Core Contract

## Overview

Each UTC calendar day (`YYYY-MM-DD`) maps deterministically to one `DailyCoreSpec` in `src/shared/game.ts`.

## Canonical daily core record

Every generated core defines:

1. Stable versioned ID (`cp-v1-YYYYMMDD`).
2. Pinned UTC date (`YYYY-MM-DD`) and `GAME_VERSION` (`1`).
3. Theme metadata (`themeId`, `themeName`, `glyph`, `accentColor`, `secondaryColor`, `glowColor`).
4. Short cooperative daily `mission`.
5. Community `targetCharge` (`90`, `100`, or `120`) and four milestones (`25%`, `50%`, `75%`, `100%`) computed via `Math.ceil((targetCharge * percentage) / 100)`.

## Rotation schedule

Six visual themes rotate cleanly by UTC day index (`utcDayIndex(date) % 6`):

1. **Solar Dynamo** (`90` target)
2. **Tidal Resonance** (`100` target)
3. **Verdant Canopy** (`120` target)
4. **Aurora Prism** (`90` target)
5. **Crimson Forge** (`100` target)
6. **Starlight Relay** (`120` target)

## Invariants

- The same UTC date and `GAME_VERSION` always produce the identical core specification on both client and server.
- Existing Reddit posts pin `gameDate` in `postData`, so crossing UTC midnight does not mutate an existing post's core or score.
- Each accepted tap adds exactly `1` community charge and `1` non-monetary Spark, up to `30` taps per player per `(subreddit, date)`.

## What this contract is not

This contract does not support random client-side rewards, variable paid multipliers, or transferable Spark balances.
