import React from 'react';
import ReactDOM from 'react-dom/client';
import AppProviders from './app/providers/AppProviders';
import AppRouter from './app/router/AppRouter';
import AppErrorBoundary from './app/errors/AppErrorBoundary';
import { getInitialLanguage, loadLanguage } from './i18n/LanguageContext';
import { reloadOnStaleBuild } from './app/reloadOnStaleBuild';
import './index.css';

reloadOnStaleBuild();

if ('serviceWorker' in globalThis.navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => globalThis.navigator.serviceWorker.register('/sw.js'));
}

// Render after the visitor's dictionary is ready; if English fails to load, Arabic copy is the fallback.
loadLanguage(getInitialLanguage()).finally(() =>
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <AppProviders>
          <AppRouter />
        </AppProviders>
      </AppErrorBoundary>
    </React.StrictMode>,
  ),
);
