# DAILY MIND

A daily intellectual game for Reddit, built around mathematics, logic, and pattern recognition.

## Current product slice

- A real Devvit Web React application based on the official starter.
- A Reddit interactive post with a dedicated game screen.
- Six deterministic challenge families selected by UTC calendar date.
- Server-side answer validation.
- Up to six attempts per player, subreddit, and game day.
- Player attempts and completion state stored as one Redis record.
- Atomic attempt-limit enforcement using Redis WATCH/MULTI/EXEC.
- Idempotent answer submissions: retries reuse a request ID and replay the original result instead of consuming another attempt.
- Pending submissions are retained in session storage so a page reload can safely retry an uncertain request.
- Automatic expiration of player state and idempotency records after 35 days.
- Solution explanation revealed after a correct answer or after all attempts are used.
- An independent Rust reference core for the foundational game rules.

## Architecture

- `src/client/` — game interface rendered inside a Reddit post.
- `src/server/` — Devvit Web routes and Reddit/Redis integration.
- `src/shared/` — deterministic challenge generation and answer validation.
- `core/` — independent Rust reference implementation and tests.
- `docs/` — product and architecture documentation.
- `devvit.json` — Reddit application configuration.

The game client does not receive the correct answer or explanation until the player completes the challenge. When a post is created, the server stores its UTC game date and game version in `postData`. Reopening an older post after midnight therefore does not change its challenge.

## Language policy

English is the canonical language of the repository and the in-game interface. Source comments, documentation, moderator actions, challenge prompts, explanations, and player-facing messages must be written in English. Additional interface languages may be introduced later without changing challenge semantics or the canonical English content.

## Development requirements

- Node.js 24.18.0 or newer.
- npm.
- Stable Rust for the independent reference core.
- A Reddit Developer account and access to a test subreddit for `devvit login` and `devvit playtest`.

## Commands

```sh
npm install
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run dev
```

Rust reference core:

```sh
cargo test --manifest-path core/Cargo.toml --locked
cargo fmt --manifest-path core/Cargo.toml -- --check
```

`npm run dev` requires Devvit authentication and launches the Reddit playtest workflow. A local frontend build alone does not prove that the application has been published or installed in a subreddit.

## Current limitations

- No leaderboard.
- No retention analytics.
- Daily challenges are currently generated from six parameterized families; their quality and variety still require editorial review.
- The idempotency and retry path is implemented but still requires an end-to-end test against the real Devvit Redis service under concurrent requests.
- A real Reddit playtest is still required to verify installation, post creation, persistence, and moderator permissions.

## What this project is not

DAILY MIND is not the NEC research engine, a gambling game, a Wordle clone, or a general-purpose game platform. Its goal is one high-quality daily game loop inside Reddit.
