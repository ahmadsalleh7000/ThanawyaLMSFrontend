import { test, expect } from '@playwright/test';

for (const scenario of [
  { name: 'english desktop', language: 'en', viewport: { width: 1440, height: 1100 } },
  { name: 'arabic desktop', language: 'ar', viewport: { width: 1440, height: 1100 } },
  { name: 'english mobile', language: 'en', viewport: { width: 390, height: 844 } },
  { name: 'arabic mobile', language: 'ar', viewport: { width: 390, height: 844 } },
]) {
  test(`${scenario.name} student dashboard visual baseline`, async ({ page }) => {
    await page.setViewportSize(scenario.viewport);
    await page.goto('/');
    await page.evaluate(
      ({ language }) => {
        localStorage.setItem('language', language);
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({ name: 'UI Tester', email: 'ui@example.com', role: 'student' }),
        );
      },
      { language: scenario.language },
    );
    await page.goto('/dashboard');
    await expect(page.locator('.student-dashboard')).toBeVisible();
    await expect(page).toHaveScreenshot(
      `student-dashboard-${scenario.language}-${scenario.viewport.width}.png`,
      { fullPage: true, animations: 'disabled', timeout: 15_000 },
    );
  });
}
