import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createDailyCore,
  currentGameDate,
  isValidGameDate,
  type GameStateResponse,
} from '../shared/game';

function resolvePinnedDate(): string {
  const postData = context.postData as { gameDate?: unknown } | undefined;
  if (isValidGameDate(postData?.gameDate)) {
    return postData.gameDate;
  }
  return currentGameDate();
}

export const Splash = () => {
  const [liveState, setLiveState] = useState<GameStateResponse | null>(null);
  const fallbackCore = createDailyCore(resolvePinnedDate());
  const core = liveState?.core ?? fallbackCore;

  useEffect(() => {
    let active = true;
    fetch('/api/state')
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as GameStateResponse;
      })
      .then((data) => {
        if (active && data) {
          setLiveState(data);
        }
      })
      .catch(() => {
        /* Inline card gracefully falls back to deterministic daily preview. */
      });
    return () => {
      active = false;
    };
  }, []);

  const themeStyle = {
    '--pulse-accent': core.accentColor,
    '--pulse-secondary': core.secondaryColor,
    '--pulse-glow': core.glowColor,
  } as CSSProperties;

  const pct = liveState?.community.percentage ?? 0;

  return (
    <main className="shell splash-shell" style={themeStyle}>
      <section className="panel core-arena">
        <div className="core-copy">
          <div className="theme-pill">
            <span>{core.glyph}</span>
            <span>{core.themeName}</span>
            <span>·</span>
            <span>UTC {core.date}</span>
          </div>
          <h2>COMMUNITY PULSE</h2>
          <p className="lead">
            <strong>{core.tagline}</strong> {core.mission}
          </p>
          {liveState ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
              <div className="stat-sub">
                Community charge:{' '}
                <strong>
                  {liveState.community.charge}/
                  {liveState.community.targetCharge}
                </strong>{' '}
                ({pct}%) · {liveState.player.tapsRemaining} of{' '}
                {liveState.player.maxTaps} taps left today
              </div>
            </div>
          ) : (
            <div className="stat-sub">
              30 daily taps per member · Shared subreddit milestones at 25%,
              50%, 75%, and 100%
            </div>
          )}
          <div style={{ marginTop: 4 }}>
            <button
              className="primary-btn"
              onClick={(event) =>
                void requestExpandedMode(event.nativeEvent, 'game')
              }
            >
              Tap into today’s core
            </button>
          </div>
        </div>
        <div
          className="core-widget"
          aria-hidden="true"
          style={{ width: 148, height: 148 }}
        >
          <div
            className="core-tap-btn"
            style={{ width: 120, height: 120, pointerEvents: 'none' }}
          >
            <span className="core-glyph">{core.glyph}</span>
            <span className="core-btn-label">{core.targetCharge} Goal</span>
          </div>
        </div>
      </section>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
