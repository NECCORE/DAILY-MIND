import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyTapDecision,
  buildPlayerSnapshot,
  computeCommunitySnapshot,
  computePersonalBadge,
  createDailyCore,
  currentGameDate,
  DAILY_TAP_LIMIT,
  isValidGameDate,
  isValidRequestId,
  MAX_SAFE_COUNTER,
  normalizeIdentifier,
} from '../src/shared/game.ts';

test('daily core is deterministic for a UTC date', () => {
  assert.deepEqual(
    createDailyCore('2026-12-03'),
    createDailyCore('2026-12-03')
  );
});

test('daily core rotates theme and stable versioned id across UTC days', () => {
  const first = createDailyCore('2026-12-02');
  const next = createDailyCore('2026-12-03');
  assert.notEqual(first.id, next.id);
  assert.notEqual(first.themeId, next.themeId);
  assert.match(first.id, /^cp-v1-20261202$/);
  assert.match(next.id, /^cp-v1-20261203$/);
});

test('date validation rejects malformed or impossible calendar dates', () => {
  assert.equal(isValidGameDate('2026-12-03'), true);
  assert.equal(isValidGameDate('2026-02-30'), false);
  assert.equal(isValidGameDate('not-a-date'), false);
  assert.throws(() => createDailyCore('2026-02-30'));
});

test('UTC game date rolls over strictly at midnight UTC', () => {
  assert.equal(
    currentGameDate(new Date('2026-12-02T23:59:59.999Z')),
    '2026-12-02'
  );
  assert.equal(
    currentGameDate(new Date('2026-12-03T00:00:00.000Z')),
    '2026-12-03'
  );
});

test('request IDs accept UUID v4 values only', () => {
  assert.equal(isValidRequestId('f47ac10b-58cc-4372-a567-0e02b2c3d479'), true);
  assert.equal(isValidRequestId('F47AC10B-58CC-4372-A567-0E02B2C3D479'), true);
  assert.equal(isValidRequestId('f47ac10b-58cc-1372-a567-0e02b2c3d479'), false);
  assert.equal(isValidRequestId('not-a-request-id'), false);
  assert.equal(isValidRequestId(null), false);
});

test('identifier normalization blocks Redis key injection characters', () => {
  assert.equal(normalizeIdentifier('  TapHero_99  '), 'TapHero_99');
  assert.equal(normalizeIdentifier('user:admin'), null);
  assert.equal(normalizeIdentifier('bad name'), null);
  assert.equal(normalizeIdentifier(''), null);
  assert.equal(normalizeIdentifier('a'.repeat(65)), null);
});

test('tap decision enforces 30-tap daily limit and awards 1 Spark + 1 charge per tap', () => {
  const core = createDailyCore('2026-12-03');
  let player = { tapsUsed: 0, spark: 0 };
  let charge = 0;

  for (let i = 1; i <= DAILY_TAP_LIMIT; i += 1) {
    const decision = applyTapDecision(player, charge, core);
    assert.equal(decision.kind, 'accepted');
    if (decision.kind === 'accepted') {
      player = decision.nextPlayer;
      charge = decision.nextCommunityCharge;
      assert.equal(decision.tapsRemaining, DAILY_TAP_LIMIT - i);
    }
  }

  assert.deepEqual(player, { tapsUsed: 30, spark: 30 });
  assert.equal(charge, 30);
  assert.equal(applyTapDecision(player, charge, core).kind, 'exhausted');
});

test('tap decision rejects negative counters and integer overflow', () => {
  const core = createDailyCore('2026-12-03');
  assert.equal(
    applyTapDecision({ tapsUsed: -1, spark: 0 }, 0, core).kind,
    'invalid-state'
  );
  assert.equal(
    applyTapDecision({ tapsUsed: 0, spark: -5 }, 0, core).kind,
    'invalid-state'
  );
  assert.equal(
    applyTapDecision({ tapsUsed: 0, spark: 0 }, -1, core).kind,
    'invalid-state'
  );
  assert.equal(
    applyTapDecision({ tapsUsed: 0, spark: 0 }, MAX_SAFE_COUNTER, core).kind,
    'overflow'
  );
  assert.equal(
    applyTapDecision({ tapsUsed: 0, spark: MAX_SAFE_COUNTER }, 0, core).kind,
    'overflow'
  );
});

test('shared milestones unlock at 25%, 50%, 75%, 100% and track overcharge', () => {
  const core = createDailyCore('2026-12-03');
  const firstMilestone = core.milestones[0]!;
  assert.equal(firstMilestone.percentage, 25);

  const before = applyTapDecision(
    { tapsUsed: 0, spark: 0 },
    firstMilestone.threshold - 2,
    core
  );
  assert.equal(before.kind, 'accepted');
  if (before.kind === 'accepted') {
    assert.equal(before.newlyUnlockedMilestones.length, 0);
  }

  const crossing = applyTapDecision(
    { tapsUsed: 1, spark: 1 },
    firstMilestone.threshold - 1,
    core
  );
  assert.equal(crossing.kind, 'accepted');
  if (crossing.kind === 'accepted') {
    assert.deepEqual(
      crossing.newlyUnlockedMilestones.map((m) => m.percentage),
      [25]
    );
  }

  const supercharged = computeCommunitySnapshot(
    core.targetCharge + 14,
    core,
    5
  );
  assert.equal(supercharged.percentage, 100);
  assert.equal(supercharged.unlockedMilestones.length, 4);
  assert.equal(supercharged.nextMilestone, null);
  assert.equal(supercharged.overcharged, true);
  assert.equal(supercharged.overchargeAmount, 14);
});

test('personal non-monetary badges and player snapshot reflect Spark progression', () => {
  assert.equal(computePersonalBadge(0).id, 'observer');
  assert.equal(computePersonalBadge(1).id, 'contributor');
  assert.equal(computePersonalBadge(10).id, 'pulse-weaver');
  assert.equal(computePersonalBadge(20).id, 'core-keeper');
  assert.equal(computePersonalBadge(30).id, 'full-charge');

  const snap = buildPlayerSnapshot('Alice', 30, 30);
  assert.equal(snap.tapsRemaining, 0);
  assert.equal(snap.exhausted, true);
  assert.equal(snap.badge.title, 'Full Charge');
});
