import React from 'react';
import ReactDOM from 'react-dom/client';
import AppProviders from './app/providers/AppProviders';
import AppRouter from './app/router/AppRouter';
import AppErrorBoundary from './app/errors/AppErrorBoundary';
import './index.css';

if ('serviceWorker' in globalThis.navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => globalThis.navigator.serviceWorker.register('/sw.js'));
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </AppErrorBoundary>
  </React.StrictMode>,
);
