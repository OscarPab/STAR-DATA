import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Recover automatically if a stale chunk fails to load after a new deployment
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});

// If the browser restores a discarded/frozen tab with an empty root, reload cleanly
window.addEventListener('pageshow', (event) => {
  const rootEl = document.getElementById('root');
  if (event.persisted && (!rootEl || rootEl.childElementCount === 0)) {
    window.location.reload();
  }
});

// Register Progressive Web App (PWA) Service Worker in production
if ('serviceWorker' in navigator && window.location.hostname !== 'localhost') {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch(() => {
        // Service worker registration failed silently (e.g. private browsing)
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
