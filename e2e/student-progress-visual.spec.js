import { test, expect } from '@playwright/test';

for (const scenario of [
  { language: 'en', width: 1440, height: 1100 },
  { language: 'ar', width: 1440, height: 1100 },
  { language: 'en', width: 390, height: 844 },
  { language: 'ar', width: 390, height: 844 },
]) {
  test(`${scenario.language} ${scenario.width} progress visual baseline`, async ({ page }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem('language', language);
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({
            name: 'Progress Student',
            email: 'progress@example.com',
            role: 'student',
          }),
        );
      },
      { language: scenario.language },
    );
    await page.goto('/student-progress/python-1');
    await expect(page.locator('.progress-page')).toBeVisible();
    await expect(page).toHaveScreenshot(
      `student-progress-${scenario.language}-${scenario.width}.png`,
      {
        fullPage: true,
        animations: 'disabled',
        timeout: 15_000,
      },
    );
  });
}
