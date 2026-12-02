# DAILY MIND Architecture

## Components

### Devvit Web client

The React interface lives in `src/client/`. The client loads the public challenge through `/api/challenge` and submits answers through `/api/submit`. The client is not authoritative and does not receive the correct answer before the game is completed.

### Devvit Web server

Hono routes live in `src/server/`. The server obtains the current participant and subreddit from the Devvit context, determines the UTC game date, regenerates the challenge, and validates the answer. Redis stores the attempt count and solved flag.

### Shared game logic

`src/shared/game.ts` contains pure functions for:

- Calendar-date validation and parsing.
- Deterministic challenge generation for a date and game version.
- Building a public challenge projection without the answer or explanation.
- Strict integer parsing.
- Answer validation.

### Rust reference core

`core/` contains an independent Rust prototype for answer validation and deterministic challenge selection. It is not called by the Devvit runtime in the current implementation. It is a separate reference implementation, not a hidden web-app dependency. Aligning the TypeScript and Rust test vectors remains future work.

## Game day

The game date is fixed in UTC when the Reddit post is created. A game day runs from 00:00:00 through 23:59:59 UTC. The server stores the date and game version in `postData`; subsequent visits to that post continue to use the original date, even after midnight. This makes the post independent of the viewer's time zone and reopening time.

## State storage

Redis keys are scoped by subreddit, date, and participant name. One JSON record per player and game date stores the attempt count and solved flag. Answer submissions include a UUID v4 request ID. A separate idempotency record stores the original successful response for that request. The state record and idempotency record are watched together and committed in one Redis transaction, so a retry after a lost response replays the original result rather than consuming another attempt. Both records expire after 35 days. The client keeps an uncertain pending request in session storage and reuses its ID after a page reload. The initial API response never exposes the answer or explanation. The explanation becomes available after a correct answer or after all attempts have been used.

## Invariants

- The same date and game version always produce the same challenge.
- The correct answer is not sent to the client before the game is completed.
- The server independently generates the challenge and validates the answer.
- Malformed input does not consume an attempt.
- Each attempt is accounted for by the server-side Redis counter.
- The game-day boundary is explicitly defined in UTC.
- The UI does not contain rules that determine whether an answer is correct.

## Known limitations

- Idempotent retry behavior has unit-level request-ID validation and a successful production build, but real Redis concurrency and lost-response behavior still require an end-to-end playtest.
- There is no leaderboard.
- Full behavior still needs to be tested in a real Reddit test subreddit.

## What this architecture is not

This is not a microservice platform and does not port NEC/NECMAX into the game. The Rust reference core is not yet an executable part of the Devvit application.
