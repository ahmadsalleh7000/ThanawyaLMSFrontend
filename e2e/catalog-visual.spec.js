import { expect, test } from '@playwright/test';

async function prepareStableCapture(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: `*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }`,
  });
  await page.waitForTimeout(300);
}

test('English desktop catalog visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/courses');
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('catalog-english-desktop.png', {
    animations: 'disabled',
    fullPage: true,
    timeout: 15_000,
  });
});

test('Arabic desktop catalog visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('language', 'ar'));
  await page.goto('/courses');
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('catalog-arabic-desktop.png', {
    animations: 'disabled',
    fullPage: true,
    timeout: 15_000,
  });
});

test('English mobile catalog visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/courses');
  await page.getByRole('button', { name: /Show filters/ }).click();
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('catalog-english-mobile.png', {
    animations: 'disabled',
    fullPage: true,
    timeout: 15_000,
  });
});

test('Arabic mobile catalog visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('language', 'ar'));
  await page.goto('/courses');
  await page.getByRole('button', { name: /إظهار عوامل التصفية/ }).click();
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('catalog-arabic-mobile.png', {
    animations: 'disabled',
    fullPage: true,
    timeout: 15_000,
  });
});
