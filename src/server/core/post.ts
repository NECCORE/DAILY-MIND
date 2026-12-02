import { context, reddit } from '@devvit/web/server';
import { currentGameDate, GAME_VERSION } from '../../shared/game';

export const createPost = async () => {
  const subredditName = context.subredditName;
  if (!subredditName)
    throw new Error('Unable to identify the Reddit subreddit.');

  const date = currentGameDate();
  return await reddit.submitCustomPost({
    subredditName,
    title: `DAILY MIND · ${date} · Daily challenge`,
    entry: 'game',
    postData: { gameDate: date, gameVersion: GAME_VERSION },
  });
};
