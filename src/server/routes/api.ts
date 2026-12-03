import { context, redis, reddit } from '@devvit/web/server';
import {
  createApiRouter,
  resolveSessionFromContext,
  type PulseRedis,
} from './pulse.ts';

export const api = createApiRouter({
  redis: redis as unknown as PulseRedis,
  resolveSession: (now) => resolveSessionFromContext(context, reddit, now),
});
