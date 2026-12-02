import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  createDailyChallenge,
  currentGameDate,
  GAME_VERSION,
  MAX_ATTEMPTS,
  publicChallenge,
  recordAttempt,
  validateAnswer,
} from '../../shared/game';

export const api = new Hono();

const STATE_RETENTION_SECONDS = 35 * 24 * 60 * 60;
type PlayerState = { attempts: number; solved: boolean };
type Session = { date: string; version: number; username: string; subreddit: string };

async function getSession(): Promise<Session | null> {
  const username = await reddit.getCurrentUsername();
  const subreddit = context.subredditName;
  const postData = context.postData as { gameDate?: unknown; gameVersion?: unknown } | undefined;
  const date = typeof postData?.gameDate === 'string' ? postData.gameDate : currentGameDate();
  const version = typeof postData?.gameVersion === 'number' ? postData.gameVersion : GAME_VERSION;
  if (!username || !subreddit || !context.postId) return null;
  return { date, version, username, subreddit };
}

function stateKey(session: Session): string {
  return `daily-mind:v1:${session.subreddit.toLowerCase()}:${session.date}:${session.username.toLowerCase()}`;
}

function parsePlayerState(raw: string | undefined): PlayerState {
  if (!raw) return { attempts: 0, solved: false };
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    const attempts = parsed.attempts;
    return {
      attempts: typeof attempts === 'number' && Number.isSafeInteger(attempts) && attempts >= 0 ? attempts : 0,
      solved: parsed.solved === true,
    };
  } catch {
    return { attempts: 0, solved: false };
  }
}

api.get('/challenge', async (c) => {
  try {
    const session = await getSession();
    if (!session) return c.json({ error: 'Не удалось определить участника, публикацию или сообщество Reddit.' }, 401);
    if (session.version !== GAME_VERSION) return c.json({ error: 'Эта публикация использует неподдерживаемую версию игры.' }, 409);

    const challenge = createDailyChallenge(session.date);
    const playerState = parsePlayerState(await redis.get(stateKey(session)));
    const attempts = Math.min(playerState.attempts, MAX_ATTEMPTS);

    return c.json({
      challenge: publicChallenge(challenge),
      attempts,
      maxAttempts: MAX_ATTEMPTS,
      attemptsRemaining: Math.max(0, MAX_ATTEMPTS - attempts),
      solved: playerState.solved,
      explanation: playerState.solved || attempts >= MAX_ATTEMPTS ? challenge.explanation : null,
    });
  } catch (error) {
    console.error('DAILY MIND challenge load failed:', error);
    return c.json({ error: 'Не удалось загрузить задачу. Попробуйте обновить публикацию.' }, 500);
  }
});

api.post('/submit', async (c) => {
  try {
    const session = await getSession();
    if (!session) return c.json({ error: 'Не удалось определить участника, публикацию или сообщество Reddit.' }, 401);
    if (session.version !== GAME_VERSION) return c.json({ error: 'Эта публикация использует неподдерживаемую версию игры.' }, 409);

    let payload: { answer?: unknown };
    try {
      payload = await c.req.json<{ answer?: unknown }>();
    } catch {
      payload = {};
    }

    const challenge = createDailyChallenge(session.date);
    const validation = validateAnswer(challenge, payload.answer);
    if (validation === null) {
      return c.json({ error: 'Введите целое число без дополнительных символов.' }, 400);
    }

    const key = stateKey(session);
    for (let retry = 0; retry < 3; retry += 1) {
      const transaction = await redis.watch(key);
      try {
        const current = parsePlayerState(await transaction.get(key));
        const decision = recordAttempt(current, validation);
        if (decision.kind === 'already-solved') {
          await transaction.unwatch();
          return c.json({ correct: true, solved: true, alreadySolved: true, explanation: challenge.explanation });
        }
        if (decision.kind === 'exhausted') {
          await transaction.unwatch();
          return c.json({ error: 'Попытки на сегодня закончились.', attempts: MAX_ATTEMPTS, attemptsRemaining: 0, solved: false, explanation: challenge.explanation }, 429);
        }

        const next: PlayerState = decision.progress;
        await transaction.multi();
        await transaction.set(key, JSON.stringify(next));
        await transaction.expire(key, STATE_RETENTION_SECONDS);
        const committed = await transaction.exec();
        if (committed === null) continue;

        return c.json({
          correct: decision.correct,
          solved: decision.progress.solved,
          attempts: next.attempts,
          attemptsRemaining: MAX_ATTEMPTS - next.attempts,
          message: decision.correct ? undefined : next.attempts >= MAX_ATTEMPTS ? 'Попытки на сегодня закончились.' : 'Пока неверно. Проверьте вычисления и попробуйте ещё раз.',
          explanation: decision.correct || next.attempts >= MAX_ATTEMPTS ? challenge.explanation : undefined,
        });
      } catch (error) {
        try { await transaction.unwatch(); } catch { /* Transaction may already be closed. */ }
        throw error;
      }
    }

    return c.json({ error: 'Состояние игры изменилось одновременно с вашим запросом. Отправьте ответ ещё раз.' }, 409);
  } catch (error) {
    console.error('DAILY MIND answer submission failed:', error);
    return c.json({ error: 'Не удалось сохранить ответ. Попробуйте ещё раз.' }, 500);
  }
});
