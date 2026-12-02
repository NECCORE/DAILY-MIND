# Rust Game Core

The first independent `core` module has been implemented.

## Responsibility boundary

The core receives a game-day number, catalog version, and answer text. It does not read the system clock, store user sessions, access Reddit, or calculate rankings.

## Implemented

- Static versioned starter catalog.
- Deterministic challenge selection by day number.
- Strict integer-answer parsing.
- Answer validation independent of the UI.
- Tests for determinism, input formats, and integer boundaries.

## Current prototype limitation

The three-challenge Rust catalog repeats cyclically and is not used by the Devvit runtime. The executable daily-game logic currently lives in `src/shared/game.ts`, while server integration lives in `src/server/`. The Rust module remains an independent prototype/reference implementation. Shared test vectors between TypeScript and Rust still need to be added.

## Run

```sh
cargo test --manifest-path core/Cargo.toml
```

## What this core is not

The core is not a finished game, a Devvit application, or an infinite challenge generator. Passing unit tests does not prove that the Reddit integration works.

## CI verification

Required verification commands:

- `cargo fmt --manifest-path core/Cargo.toml -- --check`
- `cargo test --manifest-path core/Cargo.toml --locked`

An automated workflow is not enabled yet: the connected GitHub OAuth integration does not have the `workflow` permission required to create files under `.github/workflows`. This is an authorization limitation, not a successful CI configuration. The commands can be moved into GitHub Actions once the required permission is granted.
