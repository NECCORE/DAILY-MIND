import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const Splash = () => (
  <main className="shell">
    <section className="hero">
      <div className="hero-copy">
        <div className="tag">ЕЖЕДНЕВНЫЙ ВЫЗОВ</div>
        <h2>Проверьте ход мысли.</h2>
        <p className="lead">Новая математическая или логическая задача каждый день. Шесть попыток. Одно решение.</p>
        <button className="primary" style={{ marginTop: 18 }} onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}>
          Начать игру
        </button>
      </div>
      <div className="daily-symbol" aria-hidden="true"><span>∑</span><i>✳</i></div>
    </section>
  </main>
);

createRoot(document.getElementById('root')!).render(<StrictMode><Splash /></StrictMode>);
