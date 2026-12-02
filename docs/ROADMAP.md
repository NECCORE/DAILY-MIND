# DAILY MIND Roadmap

## Stage 0. Foundation — complete

- [x] Product purpose and boundaries.
- [x] Architectural separation.
- [x] Daily challenge contract.
- [x] Independent Rust prototype.

## Stage 1. Vertical game slice — implemented in source

- [x] Official Devvit Web React structure.
- [x] `devvit.json` and moderator menu action for creating a game post.
- [x] Game interface inside the Reddit post entrypoint.
- [x] Six deterministic challenge families selected by UTC date.
- [x] Server-side answer validation.
- [x] Attempt and completion persistence in Redis.
- [x] Solution explanation after completion.
- [x] Unit tests for shared game logic.
- [ ] Install dependencies and complete a Devvit build on Node.js 24.18+.
- [ ] Playtest in a real test subreddit.

## Stage 2. Game-state reliability

- [ ] Idempotent answer submission after network timeouts.
- [x] Redis transaction protects attempt limits and completion state from race conditions.
- [x] Temporary state TTL: 35 days.
- [ ] Verify date rollover, page refresh, and post reopening.
- [ ] Verify data isolation between participants and subreddits.

## Stage 3. Product quality for competition

- [ ] Editorial review and expansion of the challenge catalog.
- [ ] Results leaderboard with anti-abuse protections.
- [ ] Completion and next-day return analytics.
- [ ] Accessibility and mobile-interface testing.
- [x] English-language repository and game interface.

## Stage 4. Post-validation development

- [ ] Additional languages and challenge categories.
- [ ] Team and collaborative modes.
- [ ] Editorial tools and a content calendar.

## Next release criterion

A user opens a real Reddit post, submits an answer, receives server-side validation, refreshes the post, and sees the persisted result. The game must not be declared ready before a successful playtest.

## What this roadmap is not

This roadmap does not promise platform approval or a cash prize. Passing local unit tests, producing a green build, or having a `devvit.json` file does not prove that the game works inside Reddit.

## Development environment constraints

The previous development host had Node.js 24.11.1, while the current Devvit quickstart requires Node.js 24.18.0 or newer. A local Devvit authentication token was also unavailable, and access to the npm registry timed out. A successful build and playtest must therefore not be claimed until they are actually completed.
