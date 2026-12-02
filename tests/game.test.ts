import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDailyChallenge,
  currentGameDate,
  isValidRequestId,
  parseAnswer,
  publicChallenge,
  recordAttempt,
  validateAnswer,
} from '../src/shared/game.ts';

test('daily challenge is deterministic for a date', () => {
  assert.deepEqual(
    createDailyChallenge('2026-12-02'),
    createDailyChallenge('2026-12-02')
  );
});

test('daily challenge changes by date and keeps a stable versioned id', () => {
  const first = createDailyChallenge('2026-12-02');
  const next = createDailyChallenge('2026-12-03');
  assert.notEqual(first.id, next.id);
  assert.match(first.id, /^dm-v1-20261202$/);
});

test('public challenge never exposes the answer or explanation', () => {
  const challenge = createDailyChallenge('2026-12-02');
  const visible = publicChallenge(challenge);
  assert.equal('answer' in visible, false);
  assert.equal('explanation' in visible, false);
});

test('submission request IDs accept UUID v4 values only', () => {
  assert.equal(isValidRequestId('f47ac10b-58cc-4372-a567-0e02b2c3d479'), true);
  assert.equal(isValidRequestId('not-a-request-id'), false);
  assert.equal(isValidRequestId('f47ac10b-58cc-1372-a567-0e02b2c3d479'), false);
  assert.equal(isValidRequestId(null), false);
});

test('answer parser accepts exact signed integers only', () => {
  assert.equal(parseAnswer(' 42 '), 42);
  assert.equal(parseAnswer('-7'), -7);
  for (const invalid of [
    '',
    '+42',
    '42.0',
    '4,2',
    '42 points',
    '9007199254740992',
  ]) {
    assert.equal(parseAnswer(invalid), null, invalid);
  }
});

test('validator distinguishes incorrect from malformed answers', () => {
  const challenge = createDailyChallenge('2026-12-02');
  assert.equal(validateAnswer(challenge, String(challenge.answer)), true);
  assert.equal(validateAnswer(challenge, String(challenge.answer + 1)), false);
  assert.equal(validateAnswer(challenge, 'not a number'), null);
});

test('date validation rejects impossible dates', () => {
  assert.throws(() => createDailyChallenge('2026-02-30'));
  assert.throws(() => createDailyChallenge('not-a-date'));
});

test('game date is always derived from UTC', () => {
  assert.equal(
    currentGameDate(new Date('2026-12-02T23:59:59.000Z')),
    '2026-12-02'
  );
  assert.equal(
    currentGameDate(new Date('2026-12-03T00:00:00.000Z')),
    '2026-12-03'
  );
});

test('the first 365 daily prompts are distinct and have exact integer answers', () => {
  const start = Date.parse('2026-01-01T00:00:00.000Z');
  const prompts = new Set<string>();
  for (let offset = 0; offset < 365; offset += 1) {
    const date = new Date(start + offset * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const challenge = createDailyChallenge(date);
    assert.equal(Number.isSafeInteger(challenge.answer), true, date);
    assert.equal(
      validateAnswer(challenge, String(challenge.answer)),
      true,
      date
    );
    assert.equal(
      prompts.has(challenge.prompt),
      false,
      `Repeated prompt: ${date}`
    );
    prompts.add(challenge.prompt);
  }
});

test('attempt state is bounded and a solved player cannot spend more attempts', () => {
  let progress = { attempts: 0, solved: false };
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const decision = recordAttempt(progress, false);
    assert.equal(decision.kind, 'recorded');
    if (decision.kind === 'recorded') progress = decision.progress;
  }
  assert.deepEqual(progress, { attempts: 5, solved: false });
  const last = recordAttempt(progress, false);
  assert.equal(last.kind, 'recorded');
  if (last.kind === 'recorded') progress = last.progress;
  assert.deepEqual(progress, { attempts: 6, solved: false });
  assert.equal(recordAttempt(progress, true).kind, 'exhausted');
  const solved = recordAttempt({ attempts: 2, solved: false }, true);
  assert.equal(solved.kind, 'recorded');
  if (solved.kind === 'recorded') {
    assert.deepEqual(solved.progress, { attempts: 3, solved: true });
    assert.equal(recordAttempt(solved.progress, false).kind, 'already-solved');
  }
});
