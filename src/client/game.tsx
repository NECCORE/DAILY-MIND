import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PublicChallenge } from '../shared/game';

type GameState = {
  challenge: PublicChallenge;
  attempts: number;
  maxAttempts: number;
  attemptsRemaining: number;
  solved: boolean;
  explanation: string | null;
};

type SubmitResult = {
  correct?: boolean;
  solved?: boolean;
  attempts?: number;
  attemptsRemaining?: number;
  explanation?: string;
  message?: string;
  error?: string;
};

export const App = () => {
  const [state, setState] = useState<GameState | null>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/challenge')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Unable to load the game.');
        return data as GameState;
      })
      .then((data) => {
        if (!active) return;
        setState(data);
        if (data.solved) setFeedback('Challenge already solved. Your result has been saved.');
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Loading failed.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const submit = async () => {
    if (!state || submitting || state.solved || state.attemptsRemaining <= 0) return;
    setSubmitting(true);
    setFeedback('');
    setError('');
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ answer }),
      });
      const result = await response.json() as SubmitResult;
      if (!response.ok) throw new Error(result.error ?? 'Unable to validate the answer.');
      setState((current) => current ? {
        ...current,
        attempts: result.attempts ?? current.attempts,
        attemptsRemaining: result.attemptsRemaining ?? current.attemptsRemaining,
        solved: result.solved ?? current.solved,
        explanation: result.explanation ?? current.explanation,
      } : current);
      if (result.correct) {
        setFeedback('Correct! Challenge solved. Your result has been saved.');
        setAnswer('');
      } else {
        setFeedback(result.message ?? 'Not quite. Try again.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Answer submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="shell"><div className="loading">Loading today's challenge…</div></main>;
  if (error && !state) return <main className="shell"><section className="panel"><h1>DAILY MIND</h1><p className="error">{error}</p><button className="primary" onClick={() => window.location.reload()}>Try again</button></section></main>;
  if (!state) return null;

  const finished = state.solved || state.attemptsRemaining <= 0;
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">DM</div>
        <div><div className="eyebrow">DAILY INTELLECTUAL CHALLENGE</div><h1>DAILY MIND</h1></div>
        <div className="date-chip">{state.challenge.date}</div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="tag">{state.challenge.category}</div>
          <h2>{state.challenge.title}</h2>
          <p className="lead">One challenge. The same rules for everyone. Test your reasoning.</p>
        </div>
        <div className="daily-symbol" aria-hidden="true"><span>∑</span><i>✳</i></div>
      </section>

      <section className="panel challenge-panel">
        <div className="panel-heading"><span>CHALLENGE OF THE DAY</span><span className="attempts">Attempts: {state.attempts}/{state.maxAttempts}</span></div>
        <p className="prompt">{state.challenge.prompt}</p>
        {!finished && (
          <form onSubmit={(event) => { event.preventDefault(); void submit(); }} className="answer-form">
            <label htmlFor="answer">Your answer</label>
            <div className="answer-row">
              <input id="answer" value={answer} onChange={(event) => setAnswer(event.target.value)} inputMode="numeric" autoComplete="off" placeholder="Enter an integer" disabled={submitting} />
              <button className="primary" type="submit" disabled={submitting || answer.trim().length === 0}>{submitting ? 'Checking…' : 'Submit'}</button>
            </div>
          </form>
        )}
        {feedback && <div className={state.solved ? 'feedback success' : 'feedback'} role="status">{feedback}</div>}
        {error && <div className="feedback error" role="alert">{error}</div>}
        {finished && state.explanation && <div className="solution"><div className="solution-label">SOLUTION</div><p>{state.explanation}</p></div>}
        {state.attemptsRemaining === 0 && !state.solved && <div className="solution"><div className="solution-label">NO ATTEMPTS LEFT</div><p>Come back tomorrow for a new challenge.</p></div>}
      </section>

      <footer className="footer"><span>A daily mathematics and logic challenge</span><span>Game version {state.challenge.version}</span></footer>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
