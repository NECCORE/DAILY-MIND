import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  createDailyChallenge,
  currentGameDate,
  GAME_VERSION,
  isValidRequestId,
  MAX_ATTEMPTS,
  publicChallenge,
  recordAttempt,
  validateAnswer,
} from '../../shared/game';

export const api = new Hono();

const STATE_RETENTION_SECONDS = 35 * 24 * 60 * 60;
type PlayerState = { attempts: number; solved: boolean };
type Session = {
  date: string;
  version: number;
  username: string;
  subreddit: string;
};
type SubmitBody = {
  correct?: boolean;
  solved?: boolean;
  alreadySolved?: boolean;
  attempts?: number;
  attemptsRemaining?: number;
  message?: string;
  explanation?: string;
  error?: string;
};
type IdempotencyRecord = { status: 200; body: SubmitBody };

async function getSession(): Promise<Session | null> {
  const username = await reddit.getCurrentUsername();
  const subreddit = context.subredditName;
  const postData = context.postData as
    { gameDate?: unknown; gameVersion?: unknown } | undefined;
  const date =
    typeof postData?.gameDate === 'string'
      ? postData.gameDate
      : currentGameDate();
  const version =
    typeof postData?.gameVersion === 'number'
      ? postData.gameVersion
      : GAME_VERSION;
  if (!username || !subreddit || !context.postId) return null;
  return { date, version, username, subreddit };
}

function stateKey(session: Session): string {
  return `daily-mind:v1:${session.subreddit.toLowerCase()}:${session.date}:${session.username.toLowerCase()}`;
}

function requestKey(session: Session, requestId: string): string {
  return `${stateKey(session)}:request:${requestId}`;
}

function parsePlayerState(raw: string | undefined): PlayerState {
  if (!raw) return { attempts: 0, solved: false };
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const attempts = parsed.attempts;
    return {
      attempts:
        typeof attempts === 'number' &&
        Number.isSafeInteger(attempts) &&
        attempts >= 0
          ? attempts
          : 0,
      solved: parsed.solved === true,
    };
  } catch {
    return { attempts: 0, solved: false };
  }
}

function parseIdempotencyRecord(
  raw: string | undefined
): IdempotencyRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<IdempotencyRecord>;
    if (
      parsed.status !== 200 ||
      !parsed.body ||
      typeof parsed.body !== 'object'
    )
      return null;
    return { status: 200, body: parsed.body as SubmitBody };
  } catch {
    return null;
  }
}

api.get('/challenge', async (c) => {
  try {
    const session = await getSession();
    if (!session)
      return c.json(
        {
          error:
            'Unable to identify the Reddit participant, post, or subreddit.',
        },
        401
      );
    if (session.version !== GAME_VERSION)
      return c.json(
        { error: 'This post uses an unsupported game version.' },
        409
      );

    const challenge = createDailyChallenge(session.date);
    const playerState = parsePlayerState(await redis.get(stateKey(session)));
    const attempts = Math.min(playerState.attempts, MAX_ATTEMPTS);

    return c.json({
      challenge: publicChallenge(challenge),
      attempts,
      maxAttempts: MAX_ATTEMPTS,
      attemptsRemaining: Math.max(0, MAX_ATTEMPTS - attempts),
      solved: playerState.solved,
      explanation:
        playerState.solved || attempts >= MAX_ATTEMPTS
          ? challenge.explanation
          : null,
    });
  } catch (error) {
    console.error('DAILY MIND challenge load failed:', error);
    return c.json(
      { error: 'Unable to load the challenge. Try refreshing the post.' },
      500
    );
  }
});

api.post('/submit', async (c) => {
  try {
    const session = await getSession();
    if (!session)
      return c.json(
        {
          error:
            'Unable to identify the Reddit participant, post, or subreddit.',
        },
        401
      );
    if (session.version !== GAME_VERSION)
      return c.json(
        { error: 'This post uses an unsupported game version.' },
        409
      );

    let payload: { answer?: unknown; requestId?: unknown };
    try {
      payload = await c.req.json<{ answer?: unknown; requestId?: unknown }>();
    } catch {
      payload = {};
    }

    if (!isValidRequestId(payload.requestId)) {
      return c.json(
        { error: 'A valid submission request ID is required.' },
        400
      );
    }

    const challenge = createDailyChallenge(session.date);
    const validation = validateAnswer(challenge, payload.answer);
    if (validation === null) {
      return c.json(
        { error: 'Enter an integer without any additional characters.' },
        400
      );
    }

    const key = stateKey(session);
    const deduplicationKey = requestKey(session, payload.requestId);

    for (let retry = 0; retry < 5; retry += 1) {
      // WATCH is established before the reads. Any concurrent change to either key
      // invalidates EXEC, so the state and idempotency record commit together.
      const transaction = await redis.watch(key, deduplicationKey);
      let multiStarted = false;
      try {
        const previous = parseIdempotencyRecord(
          await redis.get(deduplicationKey)
        );
        if (previous) {
          await transaction.multi();
          await transaction.discard();
          return c.json(previous.body, previous.status);
        }

        const current = parsePlayerState(await redis.get(key));
        const decision = recordAttempt(current, validation);
        if (decision.kind === 'already-solved') {
          await transaction.multi();
          await transaction.discard();
          return c.json({
            correct: true,
            solved: true,
            alreadySolved: true,
            attempts: current.attempts,
            attemptsRemaining: Math.max(0, MAX_ATTEMPTS - current.attempts),
            explanation: challenge.explanation,
          });
        }
        if (decision.kind === 'exhausted') {
          await transaction.multi();
          await transaction.discard();
          return c.json(
            {
              error: 'You have used all attempts for today.',
              attempts: MAX_ATTEMPTS,
              attemptsRemaining: 0,
              solved: false,
              explanation: challenge.explanation,
            },
            429
          );
        }

        const next: PlayerState = decision.progress;
        const body: SubmitBody = {
          correct: decision.correct,
          solved: decision.progress.solved,
          attempts: next.attempts,
          attemptsRemaining: MAX_ATTEMPTS - next.attempts,
          message: decision.correct
            ? undefined
            : next.attempts >= MAX_ATTEMPTS
              ? 'You have used all attempts for today.'
              : 'Not quite. Check your calculations and try again.',
          explanation:
            decision.correct || next.attempts >= MAX_ATTEMPTS
              ? challenge.explanation
              : undefined,
        };

        await transaction.multi();
        multiStarted = true;
        await transaction.set(key, JSON.stringify(next));
        await transaction.expire(key, STATE_RETENTION_SECONDS);
        await transaction.set(
          deduplicationKey,
          JSON.stringify({ status: 200, body } satisfies IdempotencyRecord)
        );
        await transaction.expire(deduplicationKey, STATE_RETENTION_SECONDS);
        const committed = await transaction.exec();
        if (committed.length !== 4) continue;

        return c.json(body);
      } catch (error) {
        try {
          if (!multiStarted) await transaction.multi();
          await transaction.discard();
        } catch {
          try {
            await transaction.unwatch();
          } catch {
            /* The transaction may already be closed. */
          }
        }
        throw error;
      }
    }

    return c.json(
      {
        error:
          'The game state changed during your request. Retry the same submission.',
      },
      409
    );
  } catch (error) {
    console.error('DAILY MIND answer submission failed:', error);
    return c.json(
      { error: 'Unable to save your answer. Retry the same submission.' },
      500
    );
  }
});
