import './index.css';

import {
  StrictMode,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  isValidRequestId,
  type GameStateResponse,
  type MilestoneDefinition,
  type TapResponse,
} from '../shared/game';

type TapErrorResponse = {
  error?: string;
  player?: GameStateResponse['player'];
  community?: GameStateResponse['community'];
  leaderboard?: GameStateResponse['leaderboard'];
};

function readInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function pendingStorageKey(coreId: string): string {
  return `community-pulse:pending:${coreId}`;
}

export const App = () => {
  const [state, setState] = useState<GameStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tapping, setTapping] = useState(false);
  const [retryPending, setRetryPending] = useState(false);
  const [error, setError] = useState('');
  const [celebration, setCelebration] = useState<MilestoneDefinition[] | null>(
    null
  );
  const [pulseBurstKey, setPulseBurstKey] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(readInitialReducedMotion);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  const pendingTapRef = useRef<{ requestId: string } | null>(null);

  const applyLoadedState = useCallback((data: GameStateResponse) => {
    const key = pendingStorageKey(data.core.id);
    if (data.player.exhausted) {
      pendingTapRef.current = null;
      setRetryPending(false);
      try {
        sessionStorage.removeItem(key);
      } catch {
        /* Session storage is optional. */
      }
    } else {
      try {
        const saved = sessionStorage.getItem(key);
        if (saved) {
          const parsed = JSON.parse(saved) as { requestId?: unknown };
          if (isValidRequestId(parsed.requestId)) {
            pendingTapRef.current = { requestId: parsed.requestId };
            setRetryPending(true);
          } else {
            sessionStorage.removeItem(key);
          }
        }
      } catch {
        /* In-memory retry protection remains active. */
      }
    }

    setState(data);
  }, []);

  const loadState = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const response = await fetch('/api/state');
        const data = (await response.json()) as GameStateResponse & {
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load the daily core.');
        }
        applyLoadedState(data);
      } catch (cause: unknown) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'Unable to connect to the server.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [applyLoadedState]
  );

  useEffect(() => {
    let active = true;
    fetch('/api/state')
      .then(async (response) => {
        const data = (await response.json()) as GameStateResponse & {
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load the daily core.');
        }
        return data;
      })
      .then((data) => {
        if (active) {
          applyLoadedState(data);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Unable to connect to the server.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [applyLoadedState]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const sendTap = async () => {
    if (!state || tapping || state.player.exhausted || !isOnline) return;

    setTapping(true);
    setError('');
    const storageKey = pendingStorageKey(state.core.id);

    if (!pendingTapRef.current) {
      pendingTapRef.current = { requestId: crypto.randomUUID() };
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify(pendingTapRef.current)
        );
      } catch {
        /* In-memory requestId still prevents duplicate awards on retry. */
      }
    }

    try {
      const response = await fetch('/api/tap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(pendingTapRef.current),
      });

      const payload = (await response.json()) as TapResponse & TapErrorResponse;

      if (!response.ok) {
        if (payload.player || payload.community || payload.leaderboard) {
          setState((current) =>
            current
              ? {
                  ...current,
                  player: payload.player ?? current.player,
                  community: payload.community ?? current.community,
                  leaderboard: payload.leaderboard ?? current.leaderboard,
                }
              : current
          );
        }

        if (
          response.status === 400 ||
          response.status === 401 ||
          response.status === 429
        ) {
          pendingTapRef.current = null;
          setRetryPending(false);
          try {
            sessionStorage.removeItem(storageKey);
          } catch {
            /* Storage is optional. */
          }
        } else {
          setRetryPending(true);
        }

        throw new Error(payload.error ?? 'Tap could not be confirmed.');
      }

      pendingTapRef.current = null;
      setRetryPending(false);
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* Storage is optional. */
      }

      setState((current) =>
        current
          ? {
              ...current,
              core: payload.core,
              player: payload.player,
              community: payload.community,
              leaderboard: payload.leaderboard,
            }
          : current
      );

      setPulseBurstKey((prev) => prev + 1);
      if (payload.newlyUnlockedMilestones.length > 0) {
        setCelebration(payload.newlyUnlockedMilestones);
      }
    } catch (cause: unknown) {
      setRetryPending(pendingTapRef.current !== null);
      setError(
        cause instanceof Error
          ? cause.message
          : 'Network error. Retry the same tap without losing progress.'
      );
    } finally {
      setTapping(false);
    }
  };

  if (loading) {
    return (
      <main className="shell">
        <div className="loading-box">Connecting to today’s Pulse Core…</div>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="shell">
        <section className="panel" style={{ margin: 'auto 0' }}>
          <div className="eyebrow">COMMUNITY PULSE</div>
          <h1 style={{ margin: '8px 0 10px' }}>Unable to load today’s core</h1>
          <p className="lead" style={{ marginBottom: 16 }}>
            {error || 'Please refresh the post to reconnect.'}
          </p>
          <button className="primary-btn" onClick={() => void loadState(false)}>
            Try again
          </button>
        </section>
      </main>
    );
  }

  const { core, player, community, leaderboard } = state;
  const themeStyle = {
    '--pulse-accent': core.accentColor,
    '--pulse-secondary': core.secondaryColor,
    '--pulse-glow': core.glowColor,
  } as CSSProperties;

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (Math.min(100, community.percentage) / 100) * circumference;

  const unlockedSet = new Set(
    community.unlockedMilestones.map((item) => item.percentage)
  );
  const tapsToNext = community.nextMilestone
    ? Math.max(0, community.nextMilestone.threshold - community.charge)
    : 0;

  return (
    <main
      className={reducedMotion ? 'shell reduced-motion' : 'shell'}
      style={themeStyle}
    >
      <header className="topbar">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            {core.glyph}
          </div>
          <div>
            <div className="eyebrow">DAILY COOPERATIVE PULSE</div>
            <h1>COMMUNITY PULSE</h1>
            <p className="tagline-sub">{core.tagline}</p>
          </div>
        </div>
        <div className="topbar-meta">
          <span className="chip" title="Pinned UTC game date for this post">
            UTC {core.date}
          </span>
          <button
            type="button"
            className="chip-button"
            aria-pressed={reducedMotion}
            onClick={() => setReducedMotion((value) => !value)}
          >
            {reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}
          </button>
          <button
            type="button"
            className="chip-button"
            disabled={refreshing || !isOnline}
            onClick={() => void loadState(true)}
          >
            {refreshing ? 'Syncing…' : 'Refresh'}
          </button>
        </div>
      </header>

      {!isOnline && (
        <div className="banner warning" role="status">
          <span>
            You are offline. Reconnect to send taps and sync community charge.
          </span>
        </div>
      )}

      {celebration && celebration.length > 0 && (
        <div className="banner celebration" role="status">
          <div>
            <strong>
              Milestone Unlocked:{' '}
              {celebration
                .map((m) => `${m.percentage}% ${m.badgeTitle}`)
                .join(', ')}
              !
            </strong>{' '}
            <span>Non-monetary community badge earned together.</span>
          </div>
          <button
            type="button"
            className="chip-button"
            onClick={() => setCelebration(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="banner error" role="alert">
          <span>{error}</span>
          {retryPending && !player.exhausted && (
            <button
              type="button"
              className="primary-btn"
              disabled={tapping || !isOnline}
              onClick={() => void sendTap()}
            >
              {tapping ? 'Retrying…' : 'Retry pending tap'}
            </button>
          )}
        </div>
      )}

      <section className="panel core-arena">
        <div className="core-copy">
          <div className="theme-pill">
            <span>{core.glyph}</span>
            <span>{core.themeName}</span>
          </div>
          <h2>
            {community.overcharged
              ? `Supercharged! +${community.overchargeAmount} beyond goal`
              : `${community.charge} / ${community.targetCharge} Community Charge`}
          </h2>
          <p className="lead">{core.mission}</p>
          <div className="stat-sub">
            {community.nextMilestone
              ? `${tapsToNext} more shared tap${tapsToNext === 1 ? '' : 's'} to ${community.nextMilestone.percentage}% (${community.nextMilestone.badgeTitle}).`
              : 'All four daily community milestones unlocked! Keep pulsing to boost your Spark.'}
          </div>
          {player.exhausted && (
            <div className="banner warning" role="status">
              <span>
                Daily allowance complete ({player.maxTaps}/{player.maxTaps}{' '}
                taps). Your {player.spark} Spark is saved for UTC {core.date}.
                New core opens at 00:00 UTC.
              </span>
            </div>
          )}
        </div>

        <div className="core-widget">
          <svg
            className="core-ring-svg"
            viewBox="0 0 210 210"
            aria-hidden="true"
          >
            <circle className="core-ring-track" cx="105" cy="105" r={radius} />
            <circle
              className="core-ring-progress"
              cx="105"
              cy="105"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {!reducedMotion && pulseBurstKey > 0 && (
            <>
              <span
                key={`ripple-${pulseBurstKey}`}
                className="pulse-ripple"
                aria-hidden="true"
              />
              <span
                key={`spark-${pulseBurstKey}`}
                className="float-spark"
                aria-hidden="true"
              >
                +1 Spark
              </span>
            </>
          )}

          <button
            type="button"
            className={[
              'core-tap-btn',
              player.exhausted ? 'exhausted' : '',
              retryPending && !player.exhausted ? 'retry-mode' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            disabled={tapping || player.exhausted || !isOnline}
            aria-busy={tapping}
            aria-label={
              player.exhausted
                ? 'Daily tap limit reached'
                : retryPending
                  ? 'Retry pending tap to charge the core'
                  : `Tap to charge the core. ${player.tapsRemaining} taps remaining today.`
            }
            onClick={() => void sendTap()}
          >
            <span className="core-glyph" aria-hidden="true">
              {core.glyph}
            </span>
            <span className="core-btn-label">
              {tapping
                ? 'Pulsing…'
                : player.exhausted
                  ? 'Maxed Today'
                  : retryPending
                    ? 'Retry Tap'
                    : 'Tap Core'}
            </span>
            <span className="core-btn-sub">
              {player.exhausted
                ? `${player.tapsUsed}/${player.maxTaps} used`
                : `${player.tapsRemaining} left`}
            </span>
          </button>
        </div>
      </section>

      <section className="stats-grid" aria-label="Player and community stats">
        <div className="stat-card">
          <div className="stat-label">Remaining Taps</div>
          <div className="stat-value">
            {player.tapsRemaining} / {player.maxTaps}
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{
                width: `${Math.round((player.tapsRemaining / player.maxTaps) * 100)}%`,
              }}
            />
          </div>
          <div className="stat-sub">
            {player.tapsUsed} used by u/{player.username} today
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Personal Spark</div>
          <div className="stat-value">{player.spark}</div>
          <div className="stat-sub">
            Badge: <strong>{player.badge.title}</strong>
          </div>
          <div className="stat-sub">In-game score only · non-transferable</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Community Progress</div>
          <div className="stat-value">{community.percentage}%</div>
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, community.percentage)}%` }}
            />
          </div>
          <div className="stat-sub">
            {community.contributorsCount} contributor
            {community.contributorsCount === 1 ? '' : 's'} pulsing today
          </div>
        </div>
      </section>

      <section className="panel" aria-label="Daily community milestones">
        <div className="panel-heading">
          <span>SHARED MILESTONES</span>
          <span>
            {community.unlockedMilestones.length} / {core.milestones.length}{' '}
            UNLOCKED
          </span>
        </div>
        <div className="milestones-grid">
          {core.milestones.map((milestone) => {
            const unlocked = unlockedSet.has(milestone.percentage);
            return (
              <div
                key={milestone.percentage}
                className={
                  unlocked ? 'milestone-card unlocked' : 'milestone-card'
                }
              >
                <div className="milestone-pct">
                  {milestone.percentage}% {unlocked ? '· Unlocked' : ''}
                </div>
                <div className="milestone-title">{milestone.badgeTitle}</div>
                <div className="milestone-threshold">
                  {milestone.threshold} charge
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel" aria-label="Daily Spark leaderboard">
        <div className="panel-heading">
          <span>DAILY SPARK LEADERBOARD</span>
          <span>
            {leaderboard.playerRank
              ? `YOUR RANK: #${leaderboard.playerRank}`
              : 'TAP TO JOIN RANKING'}
          </span>
        </div>
        {leaderboard.entries.length === 0 ? (
          <p className="lead" style={{ marginTop: 12 }}>
            No taps recorded on this core yet. Be the first member to send a
            pulse!
          </p>
        ) : (
          <ol className="leaderboard-list">
            {leaderboard.entries.map((entry) => (
              <li
                key={entry.username.toLowerCase()}
                className={
                  entry.isCurrentUser
                    ? 'leaderboard-row current'
                    : 'leaderboard-row'
                }
              >
                <div className="lb-left">
                  <span className="lb-rank">#{entry.rank}</span>
                  <span className="lb-user">
                    u/{entry.username}
                    {entry.isCurrentUser ? ' (You)' : ''}
                  </span>
                  <span className="lb-badge">{entry.badge.title}</span>
                </div>
                <span className="lb-score">{entry.spark} Spark</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <footer className="footer">
        <span>
          COMMUNITY PULSE · Free daily cooperative game · Spark has no monetary
          value
        </span>
        <span>
          {state.postPinned ? `Pinned UTC ${core.date}` : `UTC ${core.date}`} ·
          v{core.version}
        </span>
      </footer>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
