import { expect, test } from '@playwright/test';
import { demoCourses } from '../src/features/catalog/data/demoData';

const course = { id: 'python-1', title: 'بايثون', titleEn: 'Python programming' };
const item = {
  id: 42,
  title: 'تأثير التقنية على المجتمع',
  titleEn: 'Technology and society',
  course,
  lesson: { id: 'lesson-2', title: 'الدرس الثاني', titleEn: 'Second lesson' },
  status: 'returned',
  dueAt: '2026-11-01T10:00:00Z',
  submittedAt: '2026-10-23T10:00:00Z',
  feedback: 'Add a real-life example.',
  score: null,
  canOpen: true,
  canSubmit: true,
  url: '/course-player/python-1?lesson=lesson-2&tab=assignments&assignment=42',
};
const result = {
  ...item,
  id: 43,
  title: 'مهمة مصححة',
  titleEn: 'Graded assignment',
  status: 'graded',
  score: 0,
  canOpen: false,
  canSubmit: false,
};
async function setup(page, language = 'en') {
  await page.addInitScript((language) => {
    localStorage.setItem('language', language);
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({
        name: 'Assignment Student',
        email: 'assignments@example.test',
        role: 'student',
      }),
    );
  }, language);
  await page.route('**/api/me/assessments**', (route) =>
    route.fulfill({ json: { data: [], meta: { total: 0, summary: {} } } }),
  );
  await page.route('**/api/me/assignments**', (route) => {
    const url = new globalThis.URL(route.request().url());
    const rows = url.searchParams.get('status') === 'returned' ? [item] : [item, result];
    return route.fulfill({
      json: {
        data: rows,
        meta: {
          currentPage: 1,
          lastPage: 1,
          total: rows.length,
          courses: [course],
          summary: { toDo: 1, awaitingReview: 0, graded: 1, averageScore: 0 },
        },
      },
    });
  });
}

for (const language of ['en', 'ar']) {
  test(`student panel shows assignment results and filters in ${language}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: language === 'ar' ? 390 : 1440, height: 1000 });
    await setup(page, language);
    await page.goto('/my-assignments');
    await expect(
      page.getByRole('heading', {
        name: language === 'ar' ? 'مهامي الدراسية' : 'My assignments',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator('.student-assignment-card')).toHaveCount(2);
    await page.locator('.student-assignment-feedback summary').first().click();
    await expect(page.getByText('Add a real-life example.').first()).toBeVisible();
    await expect(page.locator('.student-assignment-score')).toContainText(
      '0', // Western digits in both languages
    );
    await expect(
      page.getByRole('link', { name: language === 'ar' ? 'تعديل الحل' : 'Revise work' }),
    ).toHaveAttribute('href', item.url);
    const sizes = await page
      .locator('html')
      .evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth }));
    expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 1);
    await page.screenshot({
      path: testInfo.outputPath(`student-assignments-${language}.png`),
      fullPage: true,
    });
    await page
      .getByLabel(language === 'ar' ? 'الحالة' : 'Status', { exact: true })
      .selectOption('returned');
    await expect(page).toHaveURL(/status=returned/);
    await expect(page.locator('.student-assignment-card')).toHaveCount(1);
    await page
      .getByRole('button', { name: language === 'ar' ? 'مسح الفلاتر' : 'Clear filters' })
      .click();
    await expect(page.locator('.student-assignment-card')).toHaveCount(2);
  });
}

test('profile menu links to assignments and a task opens directly in its lesson', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page);
  await page.route('**/api/courses/python-1', (route) =>
    route.fulfill({
      json: {
        data: {
          ...demoCourses[0],
          lessons: demoCourses[0].lessons.map((lesson) =>
            lesson.id === 'lesson-2'
              ? {
                  ...lesson,
                  assignments: [
                    { id: 41, titleEn: 'Another task', status: 'ready', canSubmit: true },
                    item,
                  ],
                }
              : lesson,
          ),
        },
      },
    }),
  );
  await page.route('**/api/courses/python-1/lessons/lesson-2/assignments/42', (route) =>
    route.fulfill({
      json: {
        data: {
          ...item,
          submission: {
            body: 'My original answer',
            feedback: item.feedback,
            submittedAt: item.submittedAt,
          },
        },
      },
    }),
  );
  await page.goto('/my-courses');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.student-page-header a[href="/my-assessments"]')).toBeVisible();
  const size = await page
    .locator('html')
    .evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.width + 1);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const menu = page.locator('.nav-user-menu');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: 'Assessments & assignments', exact: true }).click();
  await page
    .getByRole('navigation', { name: 'Assessment sections' })
    .getByRole('link', { name: 'Assignments', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'My assignments', exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute('open');
  await page.getByRole('link', { name: 'Revise work' }).click();
  await expect(page).toHaveURL(/lesson=lesson-2&tab=assignments&assignment=42/);
  await expect(page.getByLabel('Your answer')).toHaveValue('My original answer');
  await expect(page.getByText('Add a real-life example.')).toBeVisible();
  await expect(page.locator('#assignment-details-41')).toHaveCount(0);
});
