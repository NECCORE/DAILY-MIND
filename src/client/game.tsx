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
        if (!response.ok) throw new Error(data.error ?? 'Не удалось загрузить игру.');
        return data as GameState;
      })
      .then((data) => {
        if (!active) return;
        setState(data);
        if (data.solved) setFeedback('Задача уже решена. Ваш результат сохранён.');
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Ошибка загрузки.');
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
      if (!response.ok) throw new Error(result.error ?? 'Не удалось проверить ответ.');
      setState((current) => current ? {
        ...current,
        attempts: result.attempts ?? current.attempts,
        attemptsRemaining: result.attemptsRemaining ?? current.attemptsRemaining,
        solved: result.solved ?? current.solved,
        explanation: result.explanation ?? current.explanation,
      } : current);
      if (result.correct) {
        setFeedback('Верно! Задача решена. Ваш результат сохранён.');
        setAnswer('');
      } else {
        setFeedback(result.message ?? 'Ответ пока неверный.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ошибка отправки ответа.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="shell"><div className="loading">Загружаем задачу дня…</div></main>;
  if (error && !state) return <main className="shell"><section className="panel"><h1>DAILY MIND</h1><p className="error">{error}</p><button className="primary" onClick={() => window.location.reload()}>Повторить</button></section></main>;
  if (!state) return null;

  const finished = state.solved || state.attemptsRemaining <= 0;
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">DM</div>
        <div><div className="eyebrow">ЕЖЕДНЕВНЫЙ ИНТЕЛЛЕКТУАЛЬНЫЙ ВЫЗОВ</div><h1>DAILY MIND</h1></div>
        <div className="date-chip">{state.challenge.date}</div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="tag">{state.challenge.category}</div>
          <h2>{state.challenge.title}</h2>
          <p className="lead">Одна задача. Одинаковые условия для всех. Проверьте свою логику.</p>
        </div>
        <div className="daily-symbol" aria-hidden="true"><span>∑</span><i>✳</i></div>
      </section>

      <section className="panel challenge-panel">
        <div className="panel-heading"><span>ЗАДАЧА ДНЯ</span><span className="attempts">Попытки: {state.attempts}/{state.maxAttempts}</span></div>
        <p className="prompt">{state.challenge.prompt}</p>
        {!finished && (
          <form onSubmit={(event) => { event.preventDefault(); void submit(); }} className="answer-form">
            <label htmlFor="answer">Ваш ответ</label>
            <div className="answer-row">
              <input id="answer" value={answer} onChange={(event) => setAnswer(event.target.value)} inputMode="numeric" autoComplete="off" placeholder="Введите целое число" disabled={submitting} />
              <button className="primary" type="submit" disabled={submitting || answer.trim().length === 0}>{submitting ? 'Проверка…' : 'Ответить'}</button>
            </div>
          </form>
        )}
        {feedback && <div className={state.solved ? 'feedback success' : 'feedback'} role="status">{feedback}</div>}
        {error && <div className="feedback error" role="alert">{error}</div>}
        {finished && state.explanation && <div className="solution"><div className="solution-label">РАЗБОР РЕШЕНИЯ</div><p>{state.explanation}</p></div>}
        {state.attemptsRemaining === 0 && !state.solved && <div className="solution"><div className="solution-label">ПОПЫТКИ ЗАКОНЧИЛИСЬ</div><p>Возвращайтесь за новой задачей завтра.</p></div>}
      </section>

      <footer className="footer"><span>Ежедневная задача по математике и логике</span><span>Версия игры {state.challenge.version}</span></footer>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
