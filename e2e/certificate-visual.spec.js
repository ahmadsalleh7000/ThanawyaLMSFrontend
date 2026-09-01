import { test, expect } from '@playwright/test';

for (const scenario of [
  { language: 'en', width: 1440, height: 1000 },
  { language: 'ar', width: 390, height: 844 },
]) {
  test(`${scenario.language} certificate locked visual baseline`, async ({ page }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem('language', language);
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({
            name: 'Certificate Student',
            email: 'certificate@example.com',
            role: 'student',
          }),
        );
      },
      { language: scenario.language },
    );
    await page.goto('/certificate/python-1');
    await expect(page.locator('.certificate-locked')).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await expect(page).toHaveScreenshot(
      `certificate-locked-${scenario.language}-${scenario.width}.png`,
      { fullPage: true, animations: 'disabled' },
    );
  });
}
