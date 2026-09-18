import { expect, test } from '@playwright/test';

test('preview exposes only the published sample and a clear anonymous action', async ({ page }) => {
  await page.goto('/course-preview/python-1');

  await expect(
    page.getByRole('heading', { name: 'Getting started with Python', level: 1 }),
  ).toBeVisible();
  await expect(page.locator('.course-preview-curriculum .is-preview')).toHaveCount(1);
  await expect(page.locator('.course-preview-curriculum .is-locked')).toHaveCount(2);
  await expect(page.getByRole('link', { name: /Sign in to enroll/ }).first()).toHaveAttribute(
    'href',
    '/login',
  );
  await expect(page.getByRole('link', { name: /View course details/ })).toHaveAttribute(
    'href',
    '/courses/python-1',
  );
});

test('interactive preview and transcript are keyboard accessible', async ({ page }) => {
  await page.goto('/course-preview/python-1');
  const run = page.locator('.course-preview-play');
  await run.focus();
  await page.keyboard.press('Enter');
  await expect(run).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.course-preview-console')).toContainText('Ready, Ahmed!');

  await page.locator('.course-preview-transcript summary').click();
  await expect(page.locator('.course-preview-transcript[open]')).toContainText(
    'Writing your first program',
  );
});

test('authenticated paid preview continues only through secure checkout', async ({ page }) => {
  await page.goto('/course-preview/web-1');
  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Preview Student', email: 'preview@example.com', role: 'student' }),
    ),
  );
  await page.reload();
  await expect(page.getByRole('link', { name: /Subscriptions/ }).first()).toHaveAttribute(
    'href',
    '/subscriptions',
  );
});

test('preview adapts to Arabic mobile without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('language', 'ar'));
  await page.goto('/course-preview/python-1');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('.course-preview-mobile-action')).toBeVisible();
  await expect(page.locator('.course-preview-decision')).toBeHidden();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 390);
});

test('missing preview course has an explicit recovery action', async ({ page }) => {
  await page.goto('/course-preview/not-a-course');
  await expect(page.getByRole('heading', { name: 'Course not found.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse Courses' })).toHaveAttribute(
    'href',
    '/courses',
  );
});
