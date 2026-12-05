import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/integration/**',
  workers: 3,
  // Doodle mask edges anti-alias a few pixels differently between runs; real regressions are thousands.
  expect: { toHaveScreenshot: { maxDiffPixels: 50 } },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: 'chrome',
    // The app defaults to Arabic; these specs were written in English and pick Arabic explicitly.
    // e2e/language-default.spec.js covers the real first visit with empty storage.
    storageState: {
      cookies: [],
      origins: [
        { origin: 'http://127.0.0.1:4173', localStorage: [{ name: 'language', value: 'en' }] },
      ],
    },
  },
  webServer: {
    // Token auth (the production default); local .env files may enable cookie mode.
    // No real API: nothing listens on port 9, so a local .env (e.g. VITE_API_URL=/api through
    // the dev proxy) can never feed the tests data from the developer's own database.
    command:
      'VITE_USE_MOCK_API=true VITE_AUTH_MODE=token VITE_API_URL=http://127.0.0.1:9/api npm run dev -- --host 127.0.0.1 --port 4173',
    port: 4173,
    reuseExistingServer: true,
  },
});
