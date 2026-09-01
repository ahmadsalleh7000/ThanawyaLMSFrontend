import { test, expect } from '@playwright/test';

async function authenticate(page, language = 'en') {
  await page.addInitScript(
    ({ selectedLanguage }) => {
      localStorage.setItem('language', selectedLanguage);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: 'Progress Student',
          email: 'progress@example.com',
          role: 'student',
        }),
      );
    },
    { selectedLanguage: language },
  );
}

test('progress page reports real completion, milestones, and next lesson', async ({ page }) => {
  await authenticate(page);
  await page.goto('/student-progress/python-1');

  await expect(
    page.getByRole('heading', { name: /Your progress in Python from Beginner to Builder/ }),
  ).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Course progress' })).toHaveAttribute(
    'aria-valuenow',
    '33',
  );
  await expect(
    page.getByText('Lessons completed').locator('..').getByText('1', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Lessons remaining').locator('..').getByText('2', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('First step').locator('..')).toContainText('Earned');
  await expect(page.getByText('Halfway there').locator('..')).toContainText('Locked');
  await expect(page.getByRole('link', { name: 'Continue next lesson' })).toHaveAttribute(
    'href',
    '/course-player/python-1?lesson=lesson-2',
  );
  await expect(
    page.getByRole('heading', { name: '2 lessons left to unlock your certificate.' }),
  ).toBeVisible();
});

test('completed course unlocks achievement and assessment action', async ({ page }) => {
  await authenticate(page);
  await page.goto('/course-player/python-1?lesson=lesson-2');
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await page.getByRole('button', { name: 'Next Lesson' }).click();
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await page.getByRole('link', { name: 'View progress' }).click();

  await expect(page.getByRole('progressbar', { name: 'Course progress' })).toHaveAttribute(
    'aria-valuenow',
    '100',
  );
  await expect(page.getByText('Course finisher').locator('..')).toContainText('Earned');
  await expect(page.getByRole('link', { name: 'Start assessment' })).toHaveAttribute(
    'href',
    '/course-assessment/python-1',
  );
});

test('Arabic mobile progress keeps roadmap and next action readable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await authenticate(page, 'ar');
  await page.goto('/student-progress/python-1');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(
    page.getByRole('heading', { name: /تقدمك في Python من الصفر إلى المحترف/ }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'رحلة دروسك' })).toBeVisible();
  const dimensions = await page
    .locator('html')
    .evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});
