import { expect, test } from '@playwright/test';

const bundle = {
  id: 7,
  name: 'مسار تطوير الويب',
  nameEn: 'Web development path',
  description: 'تعلّم بناء الويب عبر مسار مترابط.',
  descriptionEn: 'Learn to build for the web through one connected path.',
  courseCount: 2,
  durationMinutes: 360,
  courses: [
    { id: 'html', position: 1, title: 'أساسيات HTML', titleEn: 'HTML foundations' },
    { id: 'js', position: 2, title: 'جافاسكربت', titleEn: 'JavaScript' },
  ],
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/learning-paths', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [bundle] }),
    }),
  );
});

test('learning-path catalogue presents value, sequence, and next action', async ({
  page,
}) => {
  await page.goto('/bundles');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('connected path');
  await expect(page.locator('.bundle-benefits > div')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: bundle.nameEn })).toBeVisible();
  await expect(page.getByText('HTML foundations')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View learning path' })).toHaveAttribute(
    'href',
    '/bundles/7',
  );
});

test('learning-path catalogue remains readable in Arabic on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/bundles');
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('button', { name: 'العربية' }).click();

  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: bundle.name })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
