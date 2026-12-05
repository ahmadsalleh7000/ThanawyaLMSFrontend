import { test, expect } from '@playwright/test';

async function signInAs(page, role = 'student') {
  await page.goto('/');
  await page.evaluate(
    ({ selectedRole }) => {
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: selectedRole === 'parent' ? 'Parent Tester' : 'UI Tester',
          email: 'ui@example.com',
          role: selectedRole,
        }),
      );
    },
    { selectedRole: role },
  );
}

test('student dashboard prioritizes the next lesson and real learning progress', async ({
  page,
}) => {
  await signInAs(page);
  await page.goto('/dashboard');

  await expect(page.getByRole('heading', { name: 'Welcome back, UI Tester' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Continue lesson' })).toHaveAttribute(
    'href',
    '/course-player/python-1?lesson=lesson-2',
  );
  // Study rhythm and milestones are folded below "continue learning"; opening shows them.
  await expect(page.getByRole('region', { name: 'Learning analytics' })).toBeHidden();
  await page.getByText('Study rhythm & milestones').click();
  await expect(page.getByRole('region', { name: 'Learning analytics' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pick up where you left off' })).toBeVisible();
  await expect(page.locator('.student-dashboard-course')).toHaveCount(1);
  await expect(page.getByRole('progressbar', { name: 'Overall progress' })).toHaveAttribute(
    'aria-valuenow',
    '33',
  );
});

test('student dashboard remains usable in Arabic on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInAs(page);
  await page.evaluate(() => localStorage.setItem('language', 'ar'));
  await page.goto('/dashboard');

  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'مرحباً بعودتك، UI Tester' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'أكمل من حيث توقفت' })).toBeVisible();
  const size = await page
    .locator('html')
    .evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.client + 1);
});

test('parent dashboard route hands parents to their dedicated experience', async ({ page }) => {
  await signInAs(page, 'parent');
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/parent-dashboard$/);
});
