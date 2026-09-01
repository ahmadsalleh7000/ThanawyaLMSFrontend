import { expect, test } from '@playwright/test';

test('course details present a localized decision path without anonymous enrollment', async ({
  page,
}) => {
  await page.goto('/courses/python-1');

  await expect(
    page.getByRole('heading', { name: 'Python from Beginner to Builder' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Programming Foundations' })).toBeVisible();
  await expect(
    page.getByLabel('Programming Foundations').getByText('Getting started with Python'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Sign in to enroll/ }).first()).toHaveAttribute(
    'href',
    '/login',
  );
  await expect(page.getByRole('button', { name: /^Enroll$/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'View course reviews' })).toHaveAttribute(
    'href',
    '/course-reviews/python-1',
  );
});

test('paid course action preserves protected secure checkout', async ({ page }) => {
  await page.goto('/courses/web-1');
  await expect(page.getByRole('link', { name: /Sign in to enroll/ }).first()).toBeVisible();

  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Course Student', email: 'course@example.com', role: 'student' }),
    ),
  );
  await page.reload();
  await expect(
    page.getByRole('link', { name: /Continue to secure payment/ }).first(),
  ).toHaveAttribute('href', '/checkout/web-1');
});

test('parent course view explains the current assignment boundary', async ({ page }) => {
  await page.goto('/courses/web-1');
  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Course Parent', email: 'parent@example.com', role: 'parent' }),
    ),
  );
  await page.reload();
  await expect(page.locator('.course-profile-parent-note')).toContainText(
    'Linking the course to a student account will be enabled',
  );
});

test('course details use a compact sticky action on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/python-1');
  await expect(page.locator('.course-profile-mobile-action')).toBeVisible();
  await expect(page.locator('.course-profile-enrollment')).toBeHidden();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 390);
});

test('missing course provides an explicit recovery route', async ({ page }) => {
  await page.goto('/courses/not-a-course');
  await expect(page.getByRole('heading', { name: 'Course not found.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse Courses' })).toHaveAttribute(
    'href',
    '/courses',
  );
});
