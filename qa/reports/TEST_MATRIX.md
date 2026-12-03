# COMMUNITY PULSE — Independent Audit Test Matrix

**Baseline:** `eae47fa2356e99f572a42d5ca5a76c1551eada1f`  
**Fix commit:** `11c3dadfb667b97869284dedf5f3177ef9ef7323`

| ID       | Area                   | Test / evidence                                                    | Baseline                             | Fix branch                                   |
| -------- | ---------------------- | ------------------------------------------------------------------ | ------------------------------------ | -------------------------------------------- |
| CP-T-001 | Idempotency            | Sequential replay of the same UUID                                 | PASS; one award only                 | PASS; one award only, replay marker returned |
| CP-T-002 | Idempotency            | 25 simultaneous requests with one UUID                             | PASS; exactly one award              | PASS; exactly one award                      |
| CP-T-003 | Idempotency            | Stored record size                                                 | 3,949-byte representative response   | 65-byte marker; 98.35% smaller               |
| CP-T-004 | Idempotency integrity  | Existing malformed marker                                          | Not rejected as corruption           | PASS; HTTP 500, no additional award          |
| CP-T-005 | Daily limit            | 30 accepted taps and 31st request                                  | PASS                                 | PASS                                         |
| CP-T-006 | Same-user contention   | 60 simultaneous unique tap requests                                | 20 accepted, 40 retry-exhaustion 409 | 30 accepted, 30 genuine daily-limit 429      |
| CP-T-007 | Shared-core contention | 30 users, one simultaneous tap each                                | 20 accepted, 10 retry-exhaustion 409 | 30 accepted                                  |
| CP-T-008 | Shared-core contention | 100 users, one simultaneous tap each                               | Not run on baseline                  | 100 accepted in local fake Redis only        |
| CP-T-009 | Community accounting   | Concurrent multi-user taps lose no charge                          | PASS at 15 concurrent taps           | PASS                                         |
| CP-T-010 | Date handling          | Pinned post across UTC midnight                                    | PASS                                 | PASS                                         |
| CP-T-011 | Isolation              | Subreddit isolation and username case normalization                | PASS                                 | PASS                                         |
| CP-T-012 | Input validation       | Forged progress, missing identity, invalid date/version/request ID | PASS                                 | PASS                                         |
| CP-T-013 | Corrupt state          | Negative and overflowed counters fail closed                       | PASS                                 | PASS                                         |
| CP-T-014 | Leaderboard            | Ranking and current-player rank                                    | PASS                                 | PASS                                         |
| CP-T-015 | Domain rules           | Daily core, milestones, badges, tap arithmetic                     | PASS                                 | PASS                                         |
| CP-T-016 | Type/lint/format/build | TypeScript, ESLint, Prettier, Vite build                           | Baseline checks previously PASS      | PASS                                         |
| CP-T-017 | Dependencies           | npm audit, high severity threshold                                 | 0 vulnerabilities                    | 0 vulnerabilities                            |
| CP-T-018 | Rust reference         | Unit tests and formatting                                          | 5 tests PASS                         | 5 tests PASS                                 |
| CP-T-019 | Devvit live Redis      | Platform transaction admission and WATCH conflict behavior         | NOT RUN                              | NOT RUN                                      |
| CP-T-020 | Reddit UI              | Upload, moderator menu, real interactive post                      | NOT RUN                              | NOT RUN                                      |
| CP-T-021 | Mobile                 | Real iOS/Android device behavior                                   | NOT RUN                              | NOT RUN                                      |

## Interpretation

- PASS means the local source or test-double behavior was exercised.
- NOT RUN means no production claim can be made.
- The 100-contributor result is a local optimistic-lock simulation. It does not certify Devvit's platform-wide transaction admission limit.
- Rust is an independent reference implementation and is not the Devvit runtime.