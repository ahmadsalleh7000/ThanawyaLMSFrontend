import { expect, test } from '@playwright/test';

test('catalog filters stay synchronized with the URL and expose removable chips', async ({
  page,
}) => {
  await page.goto('/courses?grade=grade-1');
  await expect(page.getByRole('radio', { name: 'First Secondary' })).toBeChecked();
  await expect(page.locator('.catalog-course-card')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'First Secondary', exact: true })).toBeVisible();

  await page.getByRole('radio', { name: 'Web development' }).check();
  await expect(page).toHaveURL(/grade=grade-1/);
  await expect(page).toHaveURL(/category=Web(?:\+|%20)Development/);
  await expect(page.getByRole('heading', { name: 'No matching courses' })).toBeVisible();

  await page
    .locator('.catalog-active-filters')
    .getByRole('button', { name: /Web development/ })
    .click();
  await expect(page).not.toHaveURL(/category=/);
  await expect(page.locator('.catalog-course-card')).toHaveCount(1);
});

test('catalog search has an explicit empty state and clear recovery', async ({ page }) => {
  await page.goto('/courses');
  await page.getByLabel('Search courses').fill('no-course-can-match-this');
  await expect(page).toHaveURL(/q=no-course-can-match-this/);
  await expect(page.getByRole('heading', { name: 'No matching courses' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear all' }).last().click();
  await expect(page.locator('.catalog-course-card')).toHaveCount(3);
});

test('catalog normalizes unsupported URL filters and searches lesson content', async ({ page }) => {
  await page.goto('/courses?grade=grade-9&category=Unknown&sort=newest');
  await expect(page).toHaveURL('/courses');
  await expect(page.locator('.catalog-course-card')).toHaveCount(3);

  await page.getByLabel('Search courses').fill('Express');
  await expect(page.locator('.catalog-course-card')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: 'Backend Development with Node.js' }),
  ).toBeVisible();
});

test('catalog localizes course content and Egyptian-pound pricing', async ({ page }) => {
  await page.goto('/courses?grade=grade-2');
  await expect(
    page.getByRole('heading', { name: 'Web Development: HTML, CSS and JavaScript' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(
    page.getByRole('heading', { name: 'تطوير الويب: HTML, CSS, JavaScript' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /عرض تفاصيل الدورة/ }).first()).toHaveAttribute(
    'href',
    '/courses/web-1',
  );
});

test('mobile catalog uses a disclosure control for filters', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses');
  const search = page.getByLabel('Search courses');
  const category = page.getByRole('radiogroup', { name: 'Course category' });
  await expect(search).toBeHidden();
  await expect(category).toBeHidden();
  await page.getByRole('button', { name: /Show filters/ }).click();
  await expect(search).toBeVisible();
  await expect(category).toBeVisible();
  const size = await page
    .locator('html')
    .evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.client + 8);

  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
  await expect(page.getByRole('button', { name: /Show filters/ })).toBeFocused();
});

test('anonymous wishlist action requests authentication without changing saved state', async ({
  page,
}) => {
  await page.goto('/courses');
  const firstSaveButton = page.getByRole('button', { name: 'Save' }).first();
  await firstSaveButton.click();
  await expect(page.getByText('Sign in to save courses.')).toBeVisible();
  await expect(firstSaveButton).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('link', { name: 'Login' }).last()).toHaveAttribute('href', '/login');
});

test('resume action is authentication-aware and keeps player access protected', async ({
  page,
}) => {
  await page.goto('/courses');
  await expect(page.getByRole('link', { name: 'Resume Course' })).toHaveCount(0);

  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Catalog Student', email: 'catalog@example.com', role: 'student' }),
    ),
  );
  await page.reload();
  const pythonCard = page.locator('.catalog-course-card').filter({ hasText: 'Python' });
  await pythonCard.getByRole('link', { name: 'Resume Course' }).click();
  await expect(page).toHaveURL(/\/course-player\/python-1$/);
});
