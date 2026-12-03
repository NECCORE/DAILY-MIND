import { context, reddit } from '@devvit/web/server';
import {
  createDailyCore,
  currentGameDate,
  GAME_VERSION,
} from '../../shared/game';

export const createPost = async () => {
  const subredditName = context.subredditName;
  if (!subredditName) {
    throw new Error('Unable to identify the Reddit subreddit.');
  }

  const date = currentGameDate();
  const core = createDailyCore(date);
  return await reddit.submitCustomPost({
    subredditName,
    title: `COMMUNITY PULSE · ${date} · ${core.themeName}`,
    entry: 'game',
    postData: { gameDate: date, gameVersion: GAME_VERSION },
  });
};
