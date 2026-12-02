import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (_c) => {
  try {
    const post = await createPost();
    return c.json<UiResponse>({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    }, 200);
  } catch (error) {
    console.error('DAILY MIND post creation failed:', error);
    return c.json<UiResponse>({ showToast: 'Не удалось создать DAILY MIND. Проверьте права приложения.' }, 400);
  }
});
