# COMMUNITY PULSE — Independent Technical Audit

**Audit date:** 2026-12-03  
**Audited baseline:** `eae47fa2356e99f572a42d5ca5a76c1551eada1f`  
**Audit branch:** `qa/community-pulse-independent-audit`  
**Fix branch:** `fix/community-pulse-concurrency`  
**Fix commit:** `11c3dadfb667b97869284dedf5f3177ef9ef7323`

## 1. Scope and limits

This review independently inspected the COMMUNITY PULSE TypeScript server, shared game rules, client request/retry flow, Rust reference core, Devvit configuration, tests, and documentation. It added adversarial probes to the isolated Redis test double.

The review did **not** upload or publish the app, connect to a live Reddit subreddit, or execute against a real Devvit Redis installation. The local fake Redis models optimistic WATCH conflicts, but does not emulate Devvit's installation-wide transaction admission limit or every production Redis failure mode. Therefore this is a source-and-harness audit, not a production certification.

## 2. Executive result

The baseline protected the daily tap limit and prevented duplicate awards in the tested concurrency model. However, the audit found two material scalability/robustness problems and one confirmed high-contention failure mode:

1. The fixed 20-attempt conflict loop caused synchronized tap bursts to return avoidable HTTP 409 responses.
2. Every idempotency key stored a complete response snapshot. A representative serialized record measured 3,949 bytes. At 30 taps per user per day and 35-day retention, that is approximately 4.15 MB per active user, before Redis overhead and the other game records.
3. A malformed existing idempotency value was treated like a missing value. A retry could therefore be processed as a new tap if the record had been corrupted.

These were addressed in the separate fix branch. The fix has passed the expanded local test suite, but the Devvit live-runtime boundary remains unverified.

## 3. Findings

### CP-AUD-001 — Conflict retry starvation under simultaneous contributors

**Severity:** Medium  
**Status:** Fixed in `11c3dad`; live Devvit verification pending

The baseline used `MAX_TX_RETRIES = 20` and immediately retried WATCH conflicts. Since all contributors update the same community charge key, synchronized requests repeatedly invalidated one another.

Observed baseline results in the optimistic-lock test double:

- 30 different users tapping once at the same time: 20 HTTP 200, 10 HTTP 409; only 20 charge points were committed.
- 60 simultaneous taps from one user: 20 HTTP 200, 40 HTTP 409; the player's state stopped at 20 even though the daily cap was 30.
- Burst sweep: at 21, 25, 30, and 40 simultaneous requests, the accepted count remained 20.

The state was not over-awarded or corrupted. The defect was avoidable rejection under contention, requiring manual retries.

**Change:** the fix branch raises the bounded conflict budget to 64 attempts and applies bounded exponential backoff with request-specific jitter.

**Post-fix results in the same test double:**

- 30 different contributors: 30 HTTP 200, charge 30.
- 100 different contributors: 100 HTTP 200, charge 100.
- 60 same-user requests: 30 HTTP 200 and 30 HTTP 429; exactly 30 taps and 30 charge points. The 429 responses represent the actual daily cap, not retry exhaustion.

### CP-AUD-002 — Excessive idempotency storage

**Severity:** High for scale, especially before publication  
**Status:** Fixed in `11c3dad`

The baseline stored `{ status, body }` for every accepted tap. The body repeated the daily core, player snapshot, community snapshot, and leaderboard.

A representative serialized response record measured **3,949 bytes**. At the maximum 30 taps per user per day and 35-day retention:

- Full record model: approximately **4.15 MB per user**.
- At the documented 100 MB unpublished-app storage limit, the idempotency records alone could approach that limit at roughly **25 daily active users**.
- This estimate excludes player records, leaderboard structures, names, Redis metadata, and allocator overhead.

The fix stores only `{ status: 200, requestId }` in each idempotency key. The measured marker is **65 bytes**, a 98.35% reduction for this record model. A replay reconstructs the current server snapshot and sets `replayed: true`; it returns zero additional Spark or charge. This deliberately preserves exactly-once effects rather than byte-for-byte replay of an old snapshot.

### CP-AUD-003 — Malformed idempotency marker could be treated as absent

**Severity:** Medium  
**Status:** Fixed in `11c3dad`

The baseline parser returned `null` for both a missing record and a malformed existing record. The tap handler interpreted both cases as a new request. If an existing deduplication key were corrupted, the same request ID could be awarded again.

The fix distinguishes absence from corruption. A present but invalid marker now fails closed with HTTP 500 and does not change player progress or community charge. A regression test covers this case.

### CP-AUD-004 — Devvit transaction admission limit

**Severity:** Integration risk  
**Status:** Not verified against live Devvit

Reddit's current Redis documentation describes a finite per-installation limit for concurrent transaction blocks and a five-second transaction execution timeout. The local fake Redis does not model the installation-wide admission limit. Increasing the retry budget fixes the simulated WATCH-conflict starvation, but does not prove that a burst larger than the platform's concurrent-transaction allowance will be admitted or queued safely.

A real Devvit playtest must verify the actual behavior under simultaneous submissions, including the error returned when the transaction admission limit is reached. Do not treat the 100-user local test as proof of 100-user production capacity.

### CP-AUD-005 — Rust reference core is not the runtime core

**Severity:** Informational / architecture boundary  
**Status:** Documented, not a defect by itself

The Rust crate mirrors deterministic game rules and has its own tests, but the Devvit server executes the TypeScript implementation. There is no WASM build or TypeScript-to-Rust runtime bridge. The Rust crate must be described as an independent reference implementation, not as the code that processes live taps.

### CP-AUD-006 — Live Reddit and mobile validation remain outstanding

**Severity:** Release gate  
**Status:** Not run

No live Devvit upload, moderator menu action, interactive post, Redis persistence, real browser/mobile layout, or iOS input/device test was performed in this audit. The app has not been certified for Reddit operation. This audit did not run `devvit upload` or `devvit publish`.

## 4. Verified local checks on the fix branch

- TypeScript project checks: PASS
- ESLint: PASS
- Prettier format check: PASS
- TypeScript unit/adversarial tests: **25/25 PASS**
- Vite production build: PASS
- npm audit (high severity threshold): **0 vulnerabilities**
- Rust tests: **5/5 PASS**
- Rust formatting check: PASS
- Git whitespace/diff check: PASS

The exact test matrix is in [TEST_MATRIX.md](./TEST_MATRIX.md).

## 5. Release decision

**Do not publish publicly yet.** The fix branch is ready for review as a code change, not as a production release.

Required next gate:

1. Review and merge the fix branch into `feature/reddit-tap-arena` only after approval.
2. Complete the user's interactive Devvit CLI authorization.
3. Upload to the private Devvit playtest environment and verify the actual Reddit post, moderator action, Redis persistence, retries, and concurrent submissions.
4. Record the live test results before any public publishing decision.

The existing `main` branch and the original DAILY MIND product were not modified by this audit or fix work.

## 6. External platform references

- [Reddit Devvit Redis documentation](https://developers.reddit.com/docs/capabilities/server/redis) — transaction limits, storage limits, and transaction behavior.
- [Devvit TxClientLike API](https://developers.reddit.com/docs/api/public-api/interfaces/TxClientLike) — transaction client interface.
- [Redis transaction semantics](https://redis.io/docs/latest/develop/using-commands/transactions/) — WATCH/EXEC optimistic locking.