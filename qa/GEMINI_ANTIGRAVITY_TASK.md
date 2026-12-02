# DAILY MIND — Independent Antigravity QA Assignment

## Mission

Act as an independent, adversarial QA engineer. Test DAILY MIND locally using Google Antigravity and its browser agent. The purpose is to discover reproducible defects in the current application, not to confirm the developer's assumptions.

This is a private, isolated test. Reddit publication, Devvit upload, and access to any production service are explicitly out of scope.

## Repository and baseline

- Repository: NECCORE/DAILY-MIND
- Baseline branch: main
- Baseline commit: 55cf59ac08de57833bddf74e48e8d86ecbd32837
- Your work branch: qa/gemini-antigravity-sandbox
- Keep all work on this branch. Never push to main and never merge this branch.

First verify the checked-out branch and baseline commit. Record any mismatch before proceeding.

## Hard safety boundaries

1. Do NOT run `devvit upload`, `devvit publish`, `npm run deploy`, `npm run launch`, or any command that publishes or installs the app on Reddit.
2. Do NOT log in to Reddit or Devvit for this assignment.
3. Do NOT open, read, print, copy, or modify `.env`, credentials, tokens, browser cookies, SSH keys, or other secrets.
4. Do NOT connect to production Redis, Reddit APIs, or any external production service.
5. Do NOT modify the production implementation under `src/` or `core/` to make tests pass. Do not fix discovered defects. Report them.
6. Use only local test data and isolated local services. If an external service or credential appears necessary, stop that test and document the blocker.
7. Do not install global packages or alter machine-wide configuration. Prefer existing dependencies and project-local tooling.
8. Do not claim that a mocked test proves real Reddit/Devvit/Redis behavior.

## Required approach

### Phase A — Baseline and environment

- Inspect README, architecture documentation, package scripts, application entrypoints, server routes, client state handling, and existing tests.
- Confirm Node and Rust toolchain requirements.
- Run the existing safe checks:
  - `npm ci`
  - `npm run test:types`
  - `npm run lint`
  - `npm run format:check`
  - `npm run test:unit`
  - `npm run build`
  - `cargo test --manifest-path core/Cargo.toml --locked`
  - `cargo fmt --manifest-path core/Cargo.toml -- --check`
- Record exact command, exit code, and relevant output. Do not hide failures.

### Phase B — Local isolated browser environment

- Start the application locally without Devvit upload or Reddit authentication.
- Build a test-only adapter/harness outside `src/` and `core/` if needed. Prefer a local mock API that reproduces the documented response contract.
- If testing server routes, isolate Devvit context and Redis behind test doubles or a disposable local Redis instance. Never reuse any non-test Redis endpoint.
- Run the UI in the Antigravity-controlled browser and exercise it as a real user would.
- Clearly label UI-only/mock-backed results separately from server integration results.

### Phase C — Adversarial test scenarios

At minimum, investigate and record evidence for:

1. Initial challenge loading and empty/error states.
2. Correct answer submission.
3. Incorrect answer submission.
4. Malformed, blank, decimal, oversized, negative, and non-numeric answers.
5. Six-attempt limit, including attempts remaining and behavior after exhaustion.
6. Explanation visibility: it must not be exposed before a correct answer or exhaustion.
7. Reload and reopening: pending request and progress behavior.
8. Lost-response retry: same request ID must replay the original result without consuming another attempt.
9. Reusing one request ID with a different answer: check whether behavior is safe and consistent.
10. Two concurrent submissions with the same request ID.
11. Two concurrent submissions with different request IDs near the attempt limit.
12. Already-solved state and further submissions.
13. UTC date boundary and post-pinned game date/version behavior.
14. Client-side tampering: modified request body, forged fields, repeated requests, and direct API calls.
15. Browser console errors, failed network requests, accessibility/usability problems, and responsive layout.

Do not invent expected behavior where the contract is unclear. Mark it as an open question.

### Phase D — Defect evidence

For every finding, include:

- Unique ID (DM-QA-001, etc.).
- Severity: Critical / High / Medium / Low / Informational.
- Exact preconditions.
- Reproduction steps.
- Expected result.
- Actual result.
- Evidence: browser screenshot, console/network excerpt, test output, or minimal reproduction.
- Whether the finding is confirmed, suspected, or blocked by the mock environment.
- Affected files/areas, without changing production code.

Avoid duplicate findings. Distinguish root causes from symptoms.

### Phase E — Report and handoff

Create:

- `qa/reports/ANTIGRAVITY_TEST_REPORT.md` — full report in English.
- `qa/reports/ANTIGRAVITY_TEST_MATRIX.md` — scenario matrix with PASS / FAIL / BLOCKED / NOT TESTED and evidence references.
- Any test-only harness files under `qa/` only.

The report must contain:
- Baseline commit and branch.
- Host/runtime versions.
- Commands executed and results.
- Test environment architecture and what was mocked.
- Findings ordered by severity.
- Explicit limitations and untested cases.
- A final verdict: PASS, PASS WITH FINDINGS, FAIL, or INCONCLUSIVE.

Commit only QA harness, evidence references, and reports to `qa/gemini-antigravity-sandbox`. Do not modify production source. Do not merge. Do not push anywhere except this named QA branch.

## Completion criteria

The assignment is complete only when the report and matrix exist, all safe baseline checks have been attempted, browser scenarios have been exercised where technically possible, and every blocked scenario is explained. A green build alone is not a successful independent test.
