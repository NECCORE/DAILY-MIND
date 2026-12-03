# Rust Game Core

`core/` contains an independent `#![forbid(unsafe_code)]` Rust reference implementation for **COMMUNITY PULSE**.

## Responsibility boundary

The Rust crate receives a UTC day index, game version, current `PlayerProgress`, and `community_charge`. It intentionally has no clock, network, Redis, or Reddit dependency.

## Implemented rules

- Six rotating deterministic daily core themes (`SolarDynamo`, `TidalResonance`, `VerdantCanopy`, `AuroraPrism`, `CrimsonForge`, `StarlightRelay`) and target charges (`90`, `100`, `120`).
- Exact ceiling milestone threshold calculation at `25%`, `50%`, `75%`, and `100%`.
- `apply_tap` enforcing the `30` daily tap limit, `+1` Spark / `+1` charge per tap, milestone unlock bitmask, and `MAX_SAFE_COUNTER` overflow guard.
- Unit tests covering determinism, version rejection, theme rotation, 30-tap exhaustion, milestone thresholds, and overflow boundaries.

## Run

```sh
cargo test --manifest-path core/Cargo.toml --locked
```

## What this core is not

The Rust crate is a standalone reference core, not an executable dependency of the Devvit Web server runtime. Passing Rust unit tests does not verify Redis persistence or Reddit Interactive Post integration.
