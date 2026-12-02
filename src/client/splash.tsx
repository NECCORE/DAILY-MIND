import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => (
  <main className="shell">
    <section className="hero">
      <div className="hero-copy">
        <div className="tag">DAILY CHALLENGE</div>
        <h2>Put your thinking to the test.</h2>
        <p className="lead">
          A new math or logic challenge every day. Six attempts. One solution.
        </p>
        <button
          className="primary"
          style={{ marginTop: 18 }}
          onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        >
          Play now
        </button>
      </div>
      <div className="daily-symbol" aria-hidden="true">
        <span>∑</span>
        <i>✳</i>
      </div>
    </section>
  </main>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
