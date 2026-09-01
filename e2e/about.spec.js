import { expect, test } from '@playwright/test';

test('about page presents purpose, method, trust, and a clear next step', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Programming education');
  await expect(page.locator('.about-principle-grid article')).toHaveCount(4);
  await expect(page.locator('.about-trust-grid article')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Browse programs' }).first()).toBeVisible();
});

test('about page remains readable in Arabic on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about');
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('تعليم البرمجة');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
