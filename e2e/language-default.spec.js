import { expect, test } from '@playwright/test';

// A first visit has no stored preference: the Arabic-first product must open in Arabic, right to left.
test.use({ storageState: { cookies: [], origins: [] } });

test('first visit opens in Arabic RTL and remembers a switch to English', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('h1').first()).toBeVisible();

  await page.locator('.language-toggle').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
