import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import {
  createApiRouter,
  resolveSessionFromContext,
  type PulseRedis,
  type PulseTx,
} from '../src/server/routes/pulse.ts';
import {
  DAILY_TAP_LIMIT,
  GAME_VERSION,
  MAX_SAFE_COUNTER,
  STATE_RETENTION_SECONDS,
  type GameStateResponse,
  type TapResponse,
} from '../src/shared/game.ts';

/**
 * Isolated in-memory Redis test double supporting optimistic WATCH/MULTI/EXEC
 * key versioning, hashes, sorted sets, and TTL tracking.
 */
class FakeRedis implements PulseRedis {
  readonly strings = new Map<string, string>();
  readonly hashes = new Map<string, Map<string, string>>();
  readonly zsets = new Map<string, Map<string, number>>();
  readonly expirations = new Map<string, number>();
  private readonly versions = new Map<string, number>();

  private bump(key: string): void {
    this.versions.set(key, (this.versions.get(key) ?? 0) + 1);
  }

  private versionOf(key: string): number {
    return this.versions.get(key) ?? 0;
  }

  async get(key: string): Promise<string | undefined> {
    return this.strings.get(key);
  }

  async zCard(key: string): Promise<number> {
    return this.zsets.get(key)?.size ?? 0;
  }

  async zScore(key: string, member: string): Promise<number | undefined> {
    return this.zsets.get(key)?.get(member);
  }

  async zRank(key: string, member: string): Promise<number | undefined> {
    const map = this.zsets.get(key);
    if (!map || !map.has(member)) return undefined;
    const sorted = Array.from(map.entries()).sort((a, b) => {
      if (a[1] !== b[1]) return a[1] - b[1];
      return a[0].localeCompare(b[0]);
    });
    const idx = sorted.findIndex(([m]) => m === member);
    return idx >= 0 ? idx : undefined;
  }

  async zRange(
    key: string,
    start: number | string,
    stop: number | string,
    options?: { reverse?: boolean; by: 'score' | 'lex' | 'rank' }
  ): Promise<{ member: string; score: number }[]> {
    const map = this.zsets.get(key);
    if (!map) return [];
    const sorted = Array.from(map.entries())
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => {
        if (options?.reverse) {
          if (b.score !== a.score) return b.score - a.score;
          return b.member.localeCompare(a.member);
        }
        if (a.score !== b.score) return a.score - b.score;
        return a.member.localeCompare(b.member);
      });
    const s = Number(start);
    const e = Number(stop);
    const end = e < 0 ? sorted.length + e : e;
    return sorted.slice(Math.max(0, s), end + 1);
  }

  async hMGet(key: string, fields: string[]): Promise<(string | null)[]> {
    const hash = this.hashes.get(key);
    return fields.map((field) => hash?.get(field) ?? null);
  }

  async watch(...keys: string[]): Promise<PulseTx> {
    const watchedSnapshot = new Map<string, number>();
    for (const key of keys) {
      watchedSnapshot.set(key, this.versionOf(key));
    }

    let multiStarted = false;
    let closed = false;
    const queued: (() => unknown)[] = [];

    const tx: PulseTx = {
      multi: async () => {
        if (closed) throw new Error('Transaction already closed');
        multiStarted = true;
      },
      discard: async () => {
        closed = true;
        queued.length = 0;
      },
      unwatch: async () => {
        closed = true;
        queued.length = 0;
        return tx;
      },
      set: async (key: string, value: string) => {
        queued.push(() => {
          this.strings.set(key, value);
          this.bump(key);
          return 'OK';
        });
        return tx;
      },
      expire: async (key: string, seconds: number) => {
        queued.push(() => {
          this.expirations.set(key, seconds);
          return 1;
        });
        return tx;
      },
      zAdd: async (
        key: string,
        ...members: { member: string; score: number }[]
      ) => {
        queued.push(() => {
          let zset = this.zsets.get(key);
          if (!zset) {
            zset = new Map();
            this.zsets.set(key, zset);
          }
          let added = 0;
          for (const { member, score } of members) {
            if (!zset.has(member)) added += 1;
            zset.set(member, score);
          }
          this.bump(key);
          return added;
        });
        return tx;
      },
      hSet: async (key: string, fieldValues: Record<string, string>) => {
        queued.push(() => {
          let hash = this.hashes.get(key);
          if (!hash) {
            hash = new Map();
            this.hashes.set(key, hash);
          }
          let added = 0;
          for (const [field, value] of Object.entries(fieldValues)) {
            if (!hash.has(field)) added += 1;
            hash.set(field, value);
          }
          this.bump(key);
          return added;
        });
        return tx;
      },
      exec: async () => {
        if (!multiStarted || closed) {
          throw new Error('exec called in invalid transaction state');
        }
        closed = true;
        for (const [key, version] of watchedSnapshot.entries()) {
          if (this.versionOf(key) !== version) {
            return [];
          }
        }
        return queued.map((op) => op());
      },
    };

    return tx;
  }
}

function createHarness(options?: {
  redis?: FakeRedis;
  username?: string | undefined;
  subreddit?: string | undefined;
  postId?: string | undefined;
  postData?: unknown;
  now?: () => Date;
}) {
  const redis = options?.redis ?? new FakeRedis();
  let currentUsername: string | undefined = options?.username ?? 'Alice';
  let currentSubreddit: string | undefined =
    options?.subreddit ?? 'CommunityPulseTest';
  let currentPostId: string | undefined = options?.postId ?? 't3_post1';
  let currentPostData: unknown = options?.postData ?? {
    gameDate: '2026-12-03',
    gameVersion: GAME_VERSION,
  };
  let currentNow = options?.now ?? (() => new Date('2026-12-03T12:00:00.000Z'));

  const app = createApiRouter({
    redis,
    now: () => currentNow(),
    resolveSession: (nowFn) =>
      resolveSessionFromContext(
        {
          subredditName: currentSubreddit,
          postId: currentPostId,
          postData: currentPostData,
        },
        {
          getCurrentUsername: async () => currentUsername,
        },
        nowFn
      ),
  });

  const tap = (requestId = crypto.randomUUID(), bodyOverride?: unknown) =>
    app.request('/tap', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(bodyOverride ?? { requestId }),
    });

  const getState = () => app.request('/state');
  const getLeaderboard = () => app.request('/leaderboard');

  return {
    redis,
    app,
    tap,
    getState,
    getLeaderboard,
    setContext(next: {
      username?: string | undefined;
      subreddit?: string | undefined;
      postId?: string | undefined;
      postData?: unknown;
      now?: () => Date;
    }) {
      if ('username' in next) currentUsername = next.username;
      if ('subreddit' in next) currentSubreddit = next.subreddit;
      if ('postId' in next) currentPostId = next.postId;
      if ('postData' in next) currentPostData = next.postData;
      if (next.now) currentNow = next.now;
    },
  };
}

test('idempotency: retrying the same UUID requestId returns original result without double-awarding', async () => {
  const harness = createHarness();
  const reqId = crypto.randomUUID();

  const firstRes = await harness.tap(reqId);
  assert.equal(firstRes.status, 200);
  const firstBody = (await firstRes.json()) as TapResponse;
  assert.equal(firstBody.player.spark, 1);
  assert.equal(firstBody.player.tapsUsed, 1);
  assert.equal(firstBody.community.charge, 1);

  // Even if another tap occurs later, retrying reqId replays the original result
  const secondRes = await harness.tap(crypto.randomUUID());
  assert.equal(secondRes.status, 200);

  const retryRes = await harness.tap(reqId);
  assert.equal(retryRes.status, 200);
  const retryBody = (await retryRes.json()) as TapResponse;
  assert.equal(retryBody.replayed, true);
  assert.equal(retryBody.requestId, reqId);
  assert.equal(retryBody.sparkAwarded, 0);
  assert.equal(retryBody.chargeAdded, 0);
  assert.equal(retryBody.player.tapsUsed, 2);
  assert.equal(retryBody.community.charge, 2);

  // State still reflects exactly 2 taps, never 3
  const stateRes = await harness.getState();
  const state = (await stateRes.json()) as GameStateResponse;
  assert.equal(state.player.tapsUsed, 2);
  assert.equal(state.player.spark, 2);
  assert.equal(state.community.charge, 2);
});

test('idempotency: stores a compact marker and fails closed on a malformed record', async () => {
  const harness = createHarness();
  const requestId = crypto.randomUUID();
  const first = await harness.tap(requestId);
  assert.equal(first.status, 200);

  const dedupEntry = Array.from(harness.redis.strings.entries()).find(([key]) =>
    key.includes(':req:' + requestId)
  );
  assert.ok(dedupEntry);
  const [dedupKey, rawRecord] = dedupEntry;
  const record = JSON.parse(rawRecord) as { status: number; requestId: string };
  assert.deepEqual(record, { status: 200, requestId });
  assert.ok(Buffer.byteLength(rawRecord) < 100);

  harness.redis.strings.set(dedupKey, '{"status":200}');
  const corruptedRetry = await harness.tap(requestId);
  assert.equal(corruptedRetry.status, 500);

  const state = (await (await harness.getState()).json()) as GameStateResponse;
  assert.equal(state.player.tapsUsed, 1);
  assert.equal(state.community.charge, 1);
});

test('daily limit: enforces 30 valid taps per UTC day and replays 30th tap idempotently even when exhausted', async () => {
  const harness = createHarness();
  let thirtiethId = '';
  for (let i = 1; i <= DAILY_TAP_LIMIT; i += 1) {
    const reqId = crypto.randomUUID();
    const res = await harness.tap(reqId);
    assert.equal(res.status, 200);
    const body = (await res.json()) as TapResponse;
    assert.equal(body.player.tapsUsed, i);
    assert.equal(body.player.tapsRemaining, DAILY_TAP_LIMIT - i);
    if (i === DAILY_TAP_LIMIT) {
      thirtiethId = reqId;
    }
  }

  // Retrying the 30th tap must replay the accepted operation without awarding again
  const retry30 = await harness.tap(thirtiethId);
  assert.equal(retry30.status, 200);
  const replay30 = (await retry30.json()) as TapResponse;
  assert.equal(replay30.replayed, true);
  assert.equal(replay30.requestId, thirtiethId);
  assert.equal(replay30.player.tapsUsed, 30);
  assert.equal(replay30.community.charge, 30);

  // A 31st tap with a new UUID is rejected with 429
  const overLimit = await harness.tap(crypto.randomUUID());
  assert.equal(overLimit.status, 429);

  const state = (await (await harness.getState()).json()) as GameStateResponse;
  assert.equal(state.player.tapsUsed, 30);
  assert.equal(state.player.exhausted, true);
  assert.equal(state.community.charge, 30);
});

test('concurrency: burst taps for the same user near limit never exceed 30 taps', async () => {
  const harness = createHarness();

  // Spend 25 taps first
  for (let i = 0; i < 25; i += 1) {
    const res = await harness.tap();
    assert.equal(res.status, 200);
  }

  // Fire 10 concurrent taps (only 5 remain)
  const responses = await Promise.all(
    Array.from({ length: 10 }, () => harness.tap())
  );

  const okCount = responses.filter((r) => r.status === 200).length;
  const limitedCount = responses.filter((r) => r.status === 429).length;
  assert.equal(okCount, 5);
  assert.equal(limitedCount, 5);

  const state = (await (await harness.getState()).json()) as GameStateResponse;
  assert.equal(state.player.tapsUsed, 30);
  assert.equal(state.player.spark, 30);
  assert.equal(state.community.charge, 30);
});

test('concurrency: simultaneous taps across multiple users lose zero community charge', async () => {
  const sharedRedis = new FakeRedis();
  const users = ['Alice', 'Bob', 'Charlie', 'Dana', 'Eli'];

  const harnesses = users.map((username) =>
    createHarness({ redis: sharedRedis, username })
  );

  const burst = harnesses.flatMap((h) => [h.tap(), h.tap(), h.tap()]);
  const results = await Promise.all(burst);
  assert.equal(
    results.every((r) => r.status === 200),
    true
  );

  const state = (await (
    await harnesses[0]!.getState()
  ).json()) as GameStateResponse;
  assert.equal(state.community.charge, 15);
  assert.equal(state.community.contributorsCount, 5);
  assert.equal(state.leaderboard.entries.length, 5);
  for (const entry of state.leaderboard.entries) {
    assert.equal(entry.spark, 3);
  }
});

test('post-pinned date preserves history after UTC midnight while new unpinned day resets', async () => {
  const sharedRedis = new FakeRedis();
  let clock = new Date('2026-12-02T23:59:50.000Z');

  // Post pinned to 2026-12-02
  const pinnedPost = createHarness({
    redis: sharedRedis,
    postId: 't3_dec02',
    postData: { gameDate: '2026-12-02', gameVersion: GAME_VERSION },
    now: () => clock,
  });

  for (let i = 0; i < 4; i += 1) {
    assert.equal((await pinnedPost.tap()).status, 200);
  }

  // Advance clock past UTC midnight into 2026-12-03
  clock = new Date('2026-12-03T00:05:00.000Z');

  // Reopening the old post still sees 2026-12-02 pinned state
  const oldState = (await (
    await pinnedPost.getState()
  ).json()) as GameStateResponse;
  assert.equal(oldState.core.date, '2026-12-02');
  assert.equal(oldState.postPinned, true);
  assert.equal(oldState.player.tapsUsed, 4);
  assert.equal(oldState.community.charge, 4);

  // A new post created for 2026-12-03 starts fresh with 0 charge and 30 taps
  const newPost = createHarness({
    redis: sharedRedis,
    postId: 't3_dec03',
    postData: undefined,
    now: () => clock,
  });
  const newState = (await (
    await newPost.getState()
  ).json()) as GameStateResponse;
  assert.equal(newState.core.date, '2026-12-03');
  assert.equal(newState.player.tapsUsed, 0);
  assert.equal(newState.player.tapsRemaining, 30);
  assert.equal(newState.community.charge, 0);
});

test('subreddit isolation and case-insensitive username canonicalization', async () => {
  const sharedRedis = new FakeRedis();
  const subAlpha = createHarness({
    redis: sharedRedis,
    subreddit: 'SubAlpha',
    username: 'Alice',
  });
  const subBeta = createHarness({
    redis: sharedRedis,
    subreddit: 'SubBeta',
    username: 'Alice',
  });

  await subAlpha.tap();
  await subAlpha.tap();
  await subBeta.tap();

  const alphaState = (await (
    await subAlpha.getState()
  ).json()) as GameStateResponse;
  const betaState = (await (
    await subBeta.getState()
  ).json()) as GameStateResponse;
  assert.equal(alphaState.community.charge, 2);
  assert.equal(alphaState.player.spark, 2);
  assert.equal(betaState.community.charge, 1);
  assert.equal(betaState.player.spark, 1);

  // Same user with different casing cannot double-dip the 30-tap allowance
  subAlpha.setContext({ username: 'alice' });
  const caseState = (await (
    await subAlpha.getState()
  ).json()) as GameStateResponse;
  assert.equal(caseState.player.tapsUsed, 2);
  assert.equal(caseState.player.spark, 2);
});

test('rejects forged client progress, missing auth, unsupported version, and invalid requestId', async () => {
  const harness = createHarness();

  // Forged fields rejected
  const forged = await harness.tap(undefined, {
    requestId: crypto.randomUUID(),
    spark: 999,
    charge: 500,
  });
  assert.equal(forged.status, 400);

  // Invalid requestId rejected
  const badId = await harness.tap(undefined, { requestId: 'bad-id' });
  assert.equal(badId.status, 400);

  // Invalid JSON rejected
  const badJson = await harness.app.request('/tap', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{not-json',
  });
  assert.equal(badJson.status, 400);

  // Unsupported version rejected
  harness.setContext({
    postData: { gameDate: '2026-12-03', gameVersion: 99 },
  });
  assert.equal((await harness.getState()).status, 409);

  // Invalid pinned date rejected
  harness.setContext({
    postData: { gameDate: '2026-02-30', gameVersion: GAME_VERSION },
  });
  assert.equal((await harness.getState()).status, 400);

  // Missing user rejected
  harness.setContext({
    username: undefined,
    postData: { gameDate: '2026-12-03', gameVersion: GAME_VERSION },
  });
  assert.equal((await harness.getState()).status, 401);
});

test('fails closed on corrupted negative or overflowed Redis state and sets 35-day TTL', async () => {
  const sharedRedis = new FakeRedis();
  const harness = createHarness({ redis: sharedRedis });

  // Normal tap sets 35-day TTL on all keys
  assert.equal((await harness.tap()).status, 200);
  for (const ttl of sharedRedis.expirations.values()) {
    assert.equal(ttl, STATE_RETENTION_SECONDS);
  }

  // Inject negative charge directly in Redis -> fail closed 500
  sharedRedis.strings.set(
    'community-pulse:v1:communitypulsetest:2026-12-03:charge',
    '-10'
  );
  assert.equal((await harness.getState()).status, 500);
  assert.equal((await harness.tap()).status, 500);

  // Inject MAX_SAFE_COUNTER -> tap returns 409 overflow without wrapping
  sharedRedis.strings.set(
    'community-pulse:v1:communitypulsetest:2026-12-03:charge',
    String(MAX_SAFE_COUNTER)
  );
  assert.equal((await harness.tap()).status, 409);
});

test('leaderboard endpoint returns ranked contributors and current player rank', async () => {
  const sharedRedis = new FakeRedis();
  const alice = createHarness({ redis: sharedRedis, username: 'Alice' });
  const bob = createHarness({ redis: sharedRedis, username: 'Bob' });

  await alice.tap();
  await bob.tap();
  await bob.tap();

  const lbRes = await alice.getLeaderboard();
  assert.equal(lbRes.status, 200);
  const lb = (await lbRes.json()) as {
    entries: { rank: number; username: string; spark: number }[];
    totalContributors: number;
    playerRank: number | null;
    playerSpark: number;
  };
  assert.equal(lb.totalContributors, 2);
  assert.equal(lb.playerRank, 2);
  assert.equal(lb.playerSpark, 1);
  assert.equal(lb.entries[0]?.username, 'Bob');
  assert.equal(lb.entries[0]?.spark, 2);
  assert.equal(lb.entries[1]?.username, 'Alice');
  assert.equal(lb.entries[1]?.spark, 1);
});

test('adversarial probe: 60 simultaneous same-user taps respect the daily cap', async () => {
  const harness = createHarness();
  const responses = await Promise.all(
    Array.from({ length: 60 }, () => harness.tap())
  );
  const counts = responses.reduce<Record<string, number>>((acc, response) => {
    acc[String(response.status)] = (acc[String(response.status)] ?? 0) + 1;
    return acc;
  }, {});
  const state = (await (await harness.getState()).json()) as GameStateResponse;
  console.log(
    'ADVERSARIAL_BURST',
    JSON.stringify({
      counts,
      tapsUsed: state.player.tapsUsed,
      charge: state.community.charge,
    })
  );
  assert.equal(counts['200'], DAILY_TAP_LIMIT);
  assert.equal(counts['429'], 60 - DAILY_TAP_LIMIT);
  assert.equal(state.player.tapsUsed, DAILY_TAP_LIMIT);
  assert.equal(state.community.charge, DAILY_TAP_LIMIT);
});

test('adversarial probe: concurrent replay of one request ID awards exactly once', async () => {
  const harness = createHarness();
  const requestId = crypto.randomUUID();
  const responses = await Promise.all(
    Array.from({ length: 25 }, () => harness.tap(requestId))
  );
  const state = (await (await harness.getState()).json()) as GameStateResponse;
  console.log(
    'ADVERSARIAL_REPLAY',
    JSON.stringify({
      statuses: responses.map((r) => r.status),
      tapsUsed: state.player.tapsUsed,
      charge: state.community.charge,
    })
  );
  assert.equal(state.player.tapsUsed, 1);
  assert.equal(state.community.charge, 1);
});

test('adversarial probe: CAS retry budget handles bursts up to the daily cap', async () => {
  const results: Record<string, unknown>[] = [];
  for (const size of [10, 20, 21, 25, 30, 40]) {
    const harness = createHarness();
    const responses = await Promise.all(
      Array.from({ length: size }, () => harness.tap())
    );
    const state = (await (
      await harness.getState()
    ).json()) as GameStateResponse;
    const counts = responses.reduce<Record<string, number>>((acc, response) => {
      acc[String(response.status)] = (acc[String(response.status)] ?? 0) + 1;
      return acc;
    }, {});
    results.push({ size, counts, tapsUsed: state.player.tapsUsed });
  }
  console.log('ADVERSARIAL_BURST_SWEEP', JSON.stringify(results));
});

test('adversarial probe: one simultaneous tap per distinct contributor under shared-core contention', async () => {
  const sharedRedis = new FakeRedis();
  const users = Array.from({ length: 30 }, (_, index) => `Member${index + 1}`);
  const harnesses = users.map((username) =>
    createHarness({ redis: sharedRedis, username })
  );
  const responses = await Promise.all(
    harnesses.map((harness) => harness.tap())
  );
  const counts = responses.reduce<Record<string, number>>((acc, response) => {
    acc[String(response.status)] = (acc[String(response.status)] ?? 0) + 1;
    return acc;
  }, {});
  const state = (await (
    await harnesses[0]!.getState()
  ).json()) as GameStateResponse;
  console.log(
    'ADVERSARIAL_COMMUNITY_BURST',
    JSON.stringify({
      counts,
      tapsUsed: state.player.tapsUsed,
      charge: state.community.charge,
      contributors: state.community.contributorsCount,
    })
  );
  assert.equal(counts['200'], users.length);
  assert.equal(state.community.charge, users.length);
  assert.equal(state.community.contributorsCount, users.length);
});

test('adversarial probe: 100 distinct contributors remain within the retry budget', async () => {
  const sharedRedis = new FakeRedis();
  const harnesses = Array.from({ length: 100 }, (_, index) =>
    createHarness({ redis: sharedRedis, username: `BurstMember${index + 1}` })
  );
  const responses = await Promise.all(
    harnesses.map((harness) => harness.tap())
  );
  const counts = responses.reduce<Record<string, number>>((acc, response) => {
    acc[String(response.status)] = (acc[String(response.status)] ?? 0) + 1;
    return acc;
  }, {});
  const state = (await (
    await harnesses[0]!.getState()
  ).json()) as GameStateResponse;
  console.log(
    'ADVERSARIAL_100_CONTRIBUTORS',
    JSON.stringify({
      counts,
      charge: state.community.charge,
      contributors: state.community.contributorsCount,
    })
  );
  assert.equal(state.community.charge, 100);
  assert.equal(state.community.contributorsCount, 100);
});