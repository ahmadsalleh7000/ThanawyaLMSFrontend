import { expect, test } from '@playwright/test';

test.setTimeout(60_000);

const scenarios = [
  { language: 'en', viewport: 'desktop', width: 1440, height: 1000 },
  { language: 'ar', viewport: 'desktop', width: 1440, height: 1000 },
  { language: 'en', viewport: 'mobile', width: 390, height: 844 },
  { language: 'ar', viewport: 'mobile', width: 390, height: 844 },
];

for (const scenario of scenarios) {
  test(`${scenario.language} ${scenario.viewport} course-player visual baseline`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem('language', language);
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({ name: 'Visual Student', email: 'visual@example.com', role: 'student' }),
        );
      },
      { language: scenario.language },
    );
    await page.goto('/course-player/python-1', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(
      `course-player-${scenario.language}-${scenario.viewport}.png`,
      { animations: 'disabled', fullPage: true, timeout: 15_000 },
    );
  });
}
