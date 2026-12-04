import { expect, test } from '@playwright/test';

test.skip(
  !process.env.LMS_OFFLINE_BUILD_DIR,
  'Requires a production build and playwright.offline.config.js.',
);

test('saved public reading opens and can be removed while the production PWA is offline', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => localStorage.setItem('language', 'en'));
  await page.goto('/saved-reading');
  await expect(page.getByRole('heading', { name: 'Saved reading', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    await globalThis.navigator.serviceWorker.ready;
    if (!globalThis.navigator.serviceWorker.controller)
      await new Promise((resolve) =>
        globalThis.navigator.serviceWorker.addEventListener('controllerchange', resolve, {
          once: true,
        }),
      );
  });
  // A reload under the installed worker caches the actual production route chunk.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Saved reading', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const cache = await globalThis.caches.open('ahmed-lms-permitted-resources-v1');
    await cache.put(
      '/api/media/1/offline',
      new globalThis.Response('%PDF-1.4 synthetic reading', {
        headers: { 'Content-Type': 'application/pdf', 'X-Lms-Name': 'Offline%20reading.pdf' },
      }),
    );
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Offline reading.pdf', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('iframe[title="Saved document"]')).toHaveAttribute('src', /^blob:/);
  await page.getByRole('button', { name: 'Remove from device' }).click();
  await expect(page.getByText('Offline reading.pdf', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Offline reading.pdf', { exact: true })).toHaveCount(0);
});
