import { defineConfig, devices } from '@playwright/test';

const backendEnvironment = [
  'APP_ENV=testing',
  'APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
  'APP_DEBUG=false',
  'APP_URL=http://127.0.0.1:8002',
  'FRONTEND_URL=http://127.0.0.1:4174',
  'DB_CONNECTION=sqlite',
  'DB_DATABASE=database/e2e.sqlite',
  'DB_URL=',
  'CACHE_STORE=array',
  'SESSION_DRIVER=file',
  'QUEUE_CONNECTION=sync',
  'MAIL_MAILER=array',
  'PAYMENT_PROVIDER=manual_transfer',
  'INSTAPAY_DESTINATION=phase1@instapay',
].join(' ');

export default defineConfig({
  testDir: './e2e/integration',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report/integration', open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4174',
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: `${backendEnvironment} php -r "file_exists('database/e2e.sqlite') || touch('database/e2e.sqlite');" && ${backendEnvironment} php artisan migrate:fresh --seed && ${backendEnvironment} php artisan db:seed --class=AdminTestingSeeder && ${backendEnvironment} php artisan serve --host=127.0.0.1 --port=8002`,
      cwd: '../backend',
      url: 'http://127.0.0.1:8002/up',
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command:
        'VITE_API_URL=http://127.0.0.1:8002/api VITE_USE_MOCK_API=false npm run dev -- --host 127.0.0.1 --port 4174',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
