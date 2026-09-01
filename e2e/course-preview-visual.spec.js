import { expect, test } from '@playwright/test';

async function stable(page) {
  await page.evaluate(() => document.fonts.ready);
}

for (const scenario of [
  { name: 'English desktop', width: 1440, height: 1000, language: 'en' },
  { name: 'Arabic desktop', width: 1440, height: 1000, language: 'ar' },
  { name: 'English mobile', width: 390, height: 844, language: 'en' },
  { name: 'Arabic mobile', width: 390, height: 844, language: 'ar' },
]) {
  test(`${scenario.name} course-preview visual baseline`, async ({ page }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.addInitScript(
      (language) => localStorage.setItem('language', language),
      scenario.language,
    );
    await page.goto('/course-preview/python-1');
    await stable(page);
    await expect(page).toHaveScreenshot(
      `course-preview-${scenario.language}-${scenario.width === 390 ? 'mobile' : 'desktop'}.png`,
      { animations: 'disabled', fullPage: true },
    );
  });
}
