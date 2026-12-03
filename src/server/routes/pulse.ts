import { Hono } from 'hono';
import {
  applyTapDecision,
  buildPlayerSnapshot,
  CHARGE_PER_TAP,
  computeCommunitySnapshot,
  computePersonalBadge,
  createDailyCore,
  currentGameDate,
  DAILY_TAP_LIMIT,
  GAME_VERSION,
  isValidGameDate,
  isValidRequestId,
  LEADERBOARD_LIMIT,
  MAX_SAFE_COUNTER,
  normalizeIdentifier,
  SPARK_PER_TAP,
  STATE_RETENTION_SECONDS,
  type DailyCoreSpec,
  type GameStateResponse,
  type LeaderboardEntry,
  type LeaderboardSnapshot,
  type PlayerProgress,
  type TapResponse,
} from '../../shared/game.ts';

export interface PulseTx {
  multi(): Promise<void>;
  exec(): Promise<unknown[]>;
  discard(): Promise<void>;
  unwatch(): Promise<unknown>;
  set(key: string, value: string): Promise<unknown>;
  expire(key: string, seconds: number): Promise<unknown>;
  zAdd(
    key: string,
    ...members: { member: string; score: number }[]
  ): Promise<unknown>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<unknown>;
}

export interface PulseRedis {
  get(key: string): Promise<string | undefined>;
  zCard(key: string): Promise<number>;
  zScore(key: string, member: string): Promise<number | undefined>;
  zRank(key: string, member: string): Promise<number | undefined>;
  zRange(
    key: string,
    start: number | string,
    stop: number | string,
    options?: { reverse?: boolean; by: 'score' | 'lex' | 'rank' }
  ): Promise<{ member: string; score: number }[]>;
  hMGet(key: string, fields: string[]): Promise<(string | null)[]>;
  watch(...keys: string[]): Promise<PulseTx>;
}

export type ContextLike = {
  subredditName?: string | undefined;
  postId?: string | undefined;
  postData?: unknown;
};

export type RedditLike = {
  getCurrentUsername(): Promise<string | undefined>;
};

export type PulseSession = {
  date: string;
  version: number;
  username: string;
  subreddit: string;
  postId: string;
  postPinned: boolean;
};

export type SessionResolution =
  | { ok: true; session: PulseSession }
  | { ok: false; status: 400 | 401 | 409; error: string };

export type ApiDependencies = {
  redis: PulseRedis;
  resolveSession: (now: () => Date) => Promise<SessionResolution>;
  now?: () => Date;
};

type IdempotencyRecord = {
  status: 200;
  requestId: string;
};

const MAX_TX_RETRIES = 64;

function transactionRetryDelayMs(requestId: string, retry: number): number {
  const seed = Number.parseInt(requestId.slice(0, 8), 16) || 0;
  const backoff = Math.min(40, 4 * 2 ** Math.min(retry, 4));
  const jitter = (seed + retry * 17) % 11;
  return backoff + jitter;
}

const FORBIDDEN_CLIENT_FIELDS = [
  'spark',
  'charge',
  'communityCharge',
  'taps',
  'tapsUsed',
  'tapsRemaining',
  'username',
  'subreddit',
  'date',
  'gameDate',
  'version',
  'gameVersion',
  'milestones',
] as const;

export async function resolveSessionFromContext(
  ctx: ContextLike,
  redditClient: RedditLike,
  now: () => Date = () => new Date()
): Promise<SessionResolution> {
  const rawUsername = await redditClient.getCurrentUsername();
  const username = normalizeIdentifier(rawUsername);
  const subreddit = normalizeIdentifier(ctx.subredditName);
  const postId =
    typeof ctx.postId === 'string' && ctx.postId.trim().length > 0
      ? ctx.postId.trim()
      : null;

  if (!username || !subreddit || !postId) {
    return {
      ok: false,
      status: 401,
      error: 'Unable to identify the Reddit participant, post, or subreddit.',
    };
  }

  const postData = ctx.postData as
    { gameDate?: unknown; gameVersion?: unknown } | undefined;

  let date: string;
  let postPinned = false;
  if (postData?.gameDate !== undefined) {
    if (!isValidGameDate(postData.gameDate)) {
      return {
        ok: false,
        status: 400,
        error: 'This post contains an invalid pinned game date.',
      };
    }
    date = postData.gameDate;
    postPinned = true;
  } else {
    date = currentGameDate(now());
  }

  const version =
    postData?.gameVersion !== undefined ? postData.gameVersion : GAME_VERSION;
  if (version !== GAME_VERSION) {
    return {
      ok: false,
      status: 409,
      error: 'This post uses an unsupported game version.',
    };
  }

  return {
    ok: true,
    session: {
      date,
      version: GAME_VERSION,
      username,
      subreddit,
      postId,
      postPinned,
    },
  };
}

function scopePrefix(session: PulseSession): string {
  return `community-pulse:v1:${session.subreddit.toLowerCase()}:${session.date}`;
}

function chargeKey(session: PulseSession): string {
  return `${scopePrefix(session)}:charge`;
}

function leaderboardKey(session: PulseSession): string {
  return `${scopePrefix(session)}:leaderboard`;
}

function namesKey(session: PulseSession): string {
  return `${scopePrefix(session)}:names`;
}

function playerKey(session: PulseSession): string {
  return `${scopePrefix(session)}:player:${session.username.toLowerCase()}`;
}

function requestKey(session: PulseSession, requestId: string): string {
  return `${playerKey(session)}:req:${requestId}`;
}

function parseNonNegativeCounter(raw: string | undefined): number | null {
  if (raw === undefined) return 0;
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 0 ||
    parsed > MAX_SAFE_COUNTER
  ) {
    return null;
  }
  return parsed;
}

function parsePlayerProgress(raw: string | undefined): PlayerProgress | null {
  if (raw === undefined) return { tapsUsed: 0, spark: 0 };
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    const { tapsUsed, spark } = parsed;
    if (
      typeof tapsUsed !== 'number' ||
      !Number.isSafeInteger(tapsUsed) ||
      tapsUsed < 0 ||
      tapsUsed > DAILY_TAP_LIMIT
    ) {
      return null;
    }
    if (
      typeof spark !== 'number' ||
      !Number.isSafeInteger(spark) ||
      spark < 0 ||
      spark > MAX_SAFE_COUNTER
    ) {
      return null;
    }
    return { tapsUsed, spark };
  } catch {
    return null;
  }
}

function parseIdempotencyRecord(
  raw: string | undefined
): IdempotencyRecord | null {
  if (raw === undefined) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<IdempotencyRecord> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.status !== 200 ||
      !isValidRequestId(parsed.requestId)
    ) {
      return null;
    }
    return { status: 200, requestId: parsed.requestId.toLowerCase() };
  } catch {
    return null;
  }
}

async function readLeaderboard(
  redisClient: PulseRedis,
  session: PulseSession,
  overrideUser?: { username: string; spark: number }
): Promise<LeaderboardSnapshot> {
  const lbKey = leaderboardKey(session);
  const nKey = namesKey(session);
  const currentUserKey = session.username.toLowerCase();

  const fetchWindow = LEADERBOARD_LIMIT + 5;
  const [rawTop, totalContributors, currentScore, ascRank] = await Promise.all([
    redisClient.zRange(lbKey, 0, fetchWindow - 1, {
      by: 'rank',
      reverse: true,
    }),
    redisClient.zCard(lbKey),
    redisClient.zScore(lbKey, currentUserKey),
    redisClient.zRank(lbKey, currentUserKey),
  ]);

  const members = rawTop.map((item) => item.member);
  const displayNames =
    members.length > 0 ? await redisClient.hMGet(nKey, members) : [];

  const merged = new Map<
    string,
    { member: string; username: string; score: number }
  >();
  rawTop.forEach((item, index) => {
    const resolvedName = displayNames[index];
    const username =
      typeof resolvedName === 'string' && resolvedName.trim().length > 0
        ? resolvedName
        : item.member;
    merged.set(item.member, {
      member: item.member,
      username,
      score: Math.max(0, Math.floor(item.score)),
    });
  });

  let nextTotalContributors = totalContributors;
  if (overrideUser) {
    const overrideKey = overrideUser.username.toLowerCase();
    const hadUserBefore = currentScore !== undefined;
    if (!hadUserBefore) {
      nextTotalContributors += 1;
    }
    merged.set(overrideKey, {
      member: overrideKey,
      username: overrideUser.username,
      score: overrideUser.spark,
    });
  }

  const sorted = Array.from(merged.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.member.localeCompare(a.member);
  });

  const topEntries: LeaderboardEntry[] = sorted
    .slice(0, LEADERBOARD_LIMIT)
    .map((entry, idx) => ({
      rank: idx + 1,
      username: entry.username,
      spark: entry.score,
      badge: computePersonalBadge(entry.score),
      isCurrentUser: entry.member === currentUserKey,
    }));

  const topRank = topEntries.find((entry) => entry.isCurrentUser)?.rank ?? null;
  let playerRank: number | null = topRank;
  if (playerRank === null && !overrideUser && ascRank !== undefined) {
    playerRank = Math.max(1, nextTotalContributors - ascRank);
  } else if (
    playerRank === null &&
    overrideUser &&
    overrideUser.spark > 0 &&
    nextTotalContributors > 0
  ) {
    playerRank = Math.max(
      LEADERBOARD_LIMIT + 1,
      ascRank !== undefined
        ? Math.max(1, totalContributors - ascRank)
        : nextTotalContributors
    );
  }

  return {
    entries: topEntries,
    totalContributors: nextTotalContributors,
    playerRank,
  };
}

async function loadState(
  redisClient: PulseRedis,
  session: PulseSession,
  core: DailyCoreSpec,
  now: () => Date
): Promise<GameStateResponse | null> {
  const [rawPlayer, rawCharge, leaderboard] = await Promise.all([
    redisClient.get(playerKey(session)),
    redisClient.get(chargeKey(session)),
    readLeaderboard(redisClient, session),
  ]);

  const progress = parsePlayerProgress(rawPlayer);
  const charge = parseNonNegativeCounter(rawCharge);
  if (!progress || charge === null) {
    return null;
  }

  const player = buildPlayerSnapshot(
    session.username,
    progress.tapsUsed,
    progress.spark
  );
  const community = computeCommunitySnapshot(
    charge,
    core,
    leaderboard.totalContributors
  );

  return {
    core,
    player,
    community,
    leaderboard,
    serverTimeUtc: now().toISOString(),
    postPinned: session.postPinned,
  };
}

async function safelyDiscard(
  transaction: PulseTx,
  multiStarted: boolean
): Promise<void> {
  try {
    if (!multiStarted) await transaction.multi();
    await transaction.discard();
  } catch {
    try {
      await transaction.unwatch();
    } catch {
      /* Transaction may already be closed. */
    }
  }
}

export function createApiRouter(deps: ApiDependencies): Hono {
  const router = new Hono();
  const now = deps.now ?? (() => new Date());
  const redisClient = deps.redis;
  const resolveSession = deps.resolveSession;

  router.get('/state', async (c) => {
    try {
      const resolution = await resolveSession(now);
      if (!resolution.ok) {
        return c.json({ error: resolution.error }, resolution.status);
      }
      const { session } = resolution;
      const core = createDailyCore(session.date);
      const state = await loadState(redisClient, session, core, now);
      if (!state) {
        return c.json({ error: 'Corrupted game state detected.' }, 500);
      }
      return c.json(state, 200);
    } catch (error) {
      console.error('COMMUNITY PULSE state load failed:', error);
      return c.json(
        { error: 'Unable to load the daily core. Try refreshing the post.' },
        500
      );
    }
  });

  router.get('/leaderboard', async (c) => {
    try {
      const resolution = await resolveSession(now);
      if (!resolution.ok) {
        return c.json({ error: resolution.error }, resolution.status);
      }
      const { session } = resolution;
      const [leaderboard, rawPlayer] = await Promise.all([
        readLeaderboard(redisClient, session),
        redisClient.get(playerKey(session)),
      ]);
      const progress = parsePlayerProgress(rawPlayer);
      if (!progress) {
        return c.json({ error: 'Corrupted player state detected.' }, 500);
      }
      return c.json(
        {
          date: session.date,
          subreddit: session.subreddit,
          entries: leaderboard.entries,
          totalContributors: leaderboard.totalContributors,
          playerRank: leaderboard.playerRank,
          playerSpark: progress.spark,
        },
        200
      );
    } catch (error) {
      console.error('COMMUNITY PULSE leaderboard load failed:', error);
      return c.json(
        { error: 'Unable to load the community leaderboard.' },
        500
      );
    }
  });

  router.post('/tap', async (c) => {
    try {
      const resolution = await resolveSession(now);
      if (!resolution.ok) {
        return c.json({ error: resolution.error }, resolution.status);
      }
      const { session } = resolution;

      let rawBody: unknown;
      try {
        rawBody = await c.req.json();
      } catch {
        return c.json({ error: 'Invalid JSON request body.' }, 400);
      }

      if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
        return c.json({ error: 'Tap payload must be a JSON object.' }, 400);
      }

      const payload = rawBody as Record<string, unknown>;
      for (const forbidden of FORBIDDEN_CLIENT_FIELDS) {
        if (forbidden in payload) {
          return c.json(
            {
              error:
                'Client-supplied progress or identity fields are not allowed.',
            },
            400
          );
        }
      }

      if (!isValidRequestId(payload.requestId)) {
        return c.json({ error: 'A valid UUID v4 requestId is required.' }, 400);
      }

      const requestId = payload.requestId.toLowerCase();
      const core = createDailyCore(session.date);
      const pKey = playerKey(session);
      const cKey = chargeKey(session);
      const lbKey = leaderboardKey(session);
      const nKey = namesKey(session);
      const dedupKey = requestKey(session, requestId);

      for (let retry = 0; retry < MAX_TX_RETRIES; retry += 1) {
        const transaction = await redisClient.watch(cKey, pKey, dedupKey);
        let multiStarted = false;
        try {
          const rawPrevious = await redisClient.get(dedupKey);
          if (rawPrevious !== undefined) {
            const previous = parseIdempotencyRecord(rawPrevious);
            await safelyDiscard(transaction, multiStarted);
            if (!previous || previous.requestId !== requestId) {
              return c.json(
                { error: 'Corrupted idempotency record detected.' },
                500
              );
            }

            const state = await loadState(redisClient, session, core, now);
            if (!state) {
              return c.json({ error: 'Corrupted game state detected.' }, 500);
            }

            const replayBody: TapResponse = {
              accepted: true,
              replayed: true,
              requestId: previous.requestId,
              sparkAwarded: 0,
              chargeAdded: 0,
              core: state.core,
              player: state.player,
              community: state.community,
              leaderboard: state.leaderboard,
              newlyUnlockedMilestones: [],
            };
            return c.json(replayBody, 200);
          }

          const [rawPlayer, rawCharge] = await Promise.all([
            redisClient.get(pKey),
            redisClient.get(cKey),
          ]);
          const currentPlayer = parsePlayerProgress(rawPlayer);
          const currentCharge = parseNonNegativeCounter(rawCharge);
          if (!currentPlayer || currentCharge === null) {
            await safelyDiscard(transaction, multiStarted);
            return c.json({ error: 'Corrupted game state detected.' }, 500);
          }

          const decision = applyTapDecision(currentPlayer, currentCharge, core);
          if (decision.kind === 'invalid-state') {
            await safelyDiscard(transaction, multiStarted);
            return c.json({ error: 'Corrupted game state detected.' }, 500);
          }

          if (decision.kind === 'exhausted') {
            await safelyDiscard(transaction, multiStarted);
            const leaderboard = await readLeaderboard(redisClient, session);
            const player = buildPlayerSnapshot(
              session.username,
              currentPlayer.tapsUsed,
              currentPlayer.spark
            );
            const community = computeCommunitySnapshot(
              currentCharge,
              core,
              leaderboard.totalContributors
            );
            return c.json(
              {
                error:
                  'You have used all 30 taps for this UTC game day. Come back tomorrow!',
                player,
                community,
                leaderboard,
              },
              429
            );
          }

          if (decision.kind === 'overflow') {
            await safelyDiscard(transaction, multiStarted);
            return c.json(
              { error: 'Maximum daily counter limit reached.' },
              409
            );
          }

          const leaderboard = await readLeaderboard(redisClient, session, {
            username: session.username,
            spark: decision.nextPlayer.spark,
          });
          const playerSnapshot = buildPlayerSnapshot(
            session.username,
            decision.nextPlayer.tapsUsed,
            decision.nextPlayer.spark
          );
          const communitySnapshot = computeCommunitySnapshot(
            decision.nextCommunityCharge,
            core,
            leaderboard.totalContributors
          );

          const body: TapResponse = {
            accepted: true,
            requestId,
            sparkAwarded: SPARK_PER_TAP,
            chargeAdded: CHARGE_PER_TAP,
            core,
            player: playerSnapshot,
            community: communitySnapshot,
            leaderboard,
            newlyUnlockedMilestones: decision.newlyUnlockedMilestones,
          };

          const userKey = session.username.toLowerCase();
          await transaction.multi();
          multiStarted = true;
          await transaction.set(pKey, JSON.stringify(decision.nextPlayer));
          await transaction.expire(pKey, STATE_RETENTION_SECONDS);
          await transaction.set(cKey, String(decision.nextCommunityCharge));
          await transaction.expire(cKey, STATE_RETENTION_SECONDS);
          await transaction.zAdd(lbKey, {
            member: userKey,
            score: decision.nextPlayer.spark,
          });
          await transaction.expire(lbKey, STATE_RETENTION_SECONDS);
          await transaction.hSet(nKey, { [userKey]: session.username });
          await transaction.expire(nKey, STATE_RETENTION_SECONDS);
          await transaction.set(
            dedupKey,
            JSON.stringify({
              status: 200,
              requestId,
            } satisfies IdempotencyRecord)
          );
          await transaction.expire(dedupKey, STATE_RETENTION_SECONDS);

          const committed = await transaction.exec();
          if (committed.length !== 10) {
            if (retry + 1 < MAX_TX_RETRIES) {
              await new Promise<void>((resolve) =>
                setTimeout(resolve, transactionRetryDelayMs(requestId, retry))
              );
            }
            continue;
          }

          return c.json(body, 200);
        } catch (error) {
          await safelyDiscard(transaction, multiStarted);
          throw error;
        }
      }

      return c.json(
        {
          error:
            'The shared core updated concurrently. Retry the same tap safely.',
        },
        409
      );
    } catch (error) {
      console.error('COMMUNITY PULSE tap failed:', error);
      return c.json(
        { error: 'Unable to record your tap. Retry the same tap safely.' },
        500
      );
    }
  });

  return router;
}