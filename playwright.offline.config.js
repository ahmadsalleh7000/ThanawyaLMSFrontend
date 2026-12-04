import { defineConfig } from '@playwright/test';

const buildDirectory = process.env.LMS_OFFLINE_BUILD_DIR || '/tmp/lms-offline-reading-build';
process.env.LMS_OFFLINE_BUILD_DIR = buildDirectory;

export default defineConfig({
  testDir: './e2e/offline',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4179', channel: 'chrome' },
  webServer: {
    command:
      'node node_modules/vite/bin/vite.js preview --outDir "$LMS_OFFLINE_BUILD_DIR" --host 127.0.0.1 --port 4179 --strictPort',
    env: { LMS_OFFLINE_BUILD_DIR: buildDirectory },
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false,
  },
});
