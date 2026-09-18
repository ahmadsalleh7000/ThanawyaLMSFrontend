import { expect, test } from '@playwright/test';

test.setTimeout(60_000);

const screenshotOptions = {
  animations: 'disabled',
  fullPage: true,
  timeout: 15_000,
  maxDiffPixels: 1_000,
};

async function stable(page) {
  await page.waitForLoadState('networkidle');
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
    await page.goto('/course-preview/python-1', { waitUntil: 'domcontentloaded' });
    await stable(page);
    await expect(page).toHaveScreenshot(
      `course-preview-${scenario.language}-${scenario.width === 390 ? 'mobile' : 'desktop'}.png`,
      screenshotOptions,
    );
  });
}
