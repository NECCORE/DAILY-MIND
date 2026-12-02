# Devvit Web Implementation

## Foundation

The application is based on the official Devvit Web React starter. Configuration is in `devvit.json`, the client is in `src/client/`, and the server is in `src/server/`.

## Game post creation

A moderator selects **Create DAILY MIND** from the subreddit menu. The server calls `reddit.submitCustomPost` with the `game` entrypoint and stores the UTC date and game version in `postData`. Reopening an older post therefore does not switch it to a new daily challenge.

## API

- `GET /api/challenge` — public challenge, player progress, and the explanation if the game is complete.
- `POST /api/submit` — validates a submitted answer and records the attempt.

Both routes use the Devvit context and Redis. The state key includes the subreddit, date, and participant name. One JSON record stores the attempt count and solved flag. Updates use WATCH/MULTI/EXEC so concurrent requests cannot bypass the limit or overwrite state. Records expire automatically after 35 days.

## Answer protection

The initial API response contains only the public challenge projection. The correct answer and explanation remain on the server and are returned only after the player solves the challenge or uses all six attempts.

## Development

Node.js 24.18.0+ is required by the current Devvit quickstart. Before playtesting, run `npm install`, `npm run test:unit`, `npm run test:types`, `npm run lint`, and `npm run build`, then authenticate with `devvit login` and run `npm run dev`.

## What this implementation is not

The presence of source code does not mean the application has been authenticated, uploaded to Reddit, installed in a subreddit, or approved by the platform.
