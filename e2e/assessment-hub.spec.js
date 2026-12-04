import { expect, test } from '@playwright/test';

const course = { id: 'python-1', title: 'بايثون', titleEn: 'Python' };
const task = {
  id: 42,
  title: 'مهمة الدرس',
  titleEn: 'Lesson assignment',
  course,
  lesson: { title: 'مقدمة', titleEn: 'Introduction' },
  status: 'returned',
  feedback: 'Add an example.',
  canOpen: true,
  submittedAt: '2026-10-23T10:00:00Z',
  url: '/course-player/python-1?lesson=intro&tab=assignments&assignment=42',
};
const records = [
  {
    id: 'assignment-1',
    type: 'assignment',
    title: task.title,
    titleEn: task.titleEn,
    course,
    result: 'graded',
    score: 0,
    feedback: 'Explain your answer.',
    submittedAt: task.submittedAt,
    url: '/my-assessments/assignments?course_id=python-1',
  },
  {
    id: 'quiz-1',
    type: 'quiz',
    title: 'اختبار المقدمة',
    titleEn: 'Intro quiz',
    course,
    result: 'needs_review',
    score: 40,
    submittedAt: task.submittedAt,
    url: '/my-assessments?type=quiz',
  },
  {
    id: 'exam-1',
    type: 'exam',
    title: 'امتحان بايثون',
    titleEn: 'Python exam',
    course,
    result: 'passed',
    score: 85,
    submittedAt: task.submittedAt,
    url: '/my-assessments?type=exam',
  },
];
async function setup(page, language) {
  await page.addInitScript((language) => {
    localStorage.setItem('language', language);
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Hub Student', email: 'hub@example.test', role: 'student' }),
    );
  }, language);
  await page.route('**/api/me/assessments**', (route) =>
    route.fulfill({ json: { data: [], meta: { total: 0, summary: {} } } }),
  );
  await page.route('**/api/me/assignments**', (route) =>
    route.fulfill({
      json: { data: [task], meta: { total: 1, courses: [course], summary: { toDo: 1 } } },
    }),
  );
  await page.route('**/api/me/learning-results**', (route) => {
    const params = new globalThis.URL(route.request().url()).searchParams;
    const data = records.filter(
      (item) =>
        (!params.get('type') || item.type === params.get('type')) &&
        (!params.get('result') || item.result === params.get('result')),
    );
    return route.fulfill({
      json: {
        data,
        meta: {
          currentPage: 1,
          lastPage: 1,
          total: data.length,
          courses: [course],
          summary: { total: data.length, passed: 1, averageScore: 41.7 },
        },
      },
    });
  });
}

for (const language of ['en', 'ar']) {
  test(`merged assessment section works across tabs in ${language}`, async ({ page }, testInfo) => {
    await setup(page, language);
    await page.setViewportSize({ width: language === 'ar' ? 390 : 1440, height: 1000 });
    await page.goto('/my-assessments');
    const ar = language === 'ar';
    await expect(
      page.getByRole('heading', {
        name: ar ? 'التقييمات والمهام' : 'Assessments & assignments',
        level: 1,
      }),
    ).toBeVisible();
    const navigation = page.getByRole('navigation', {
      name: ar ? 'أقسام التقييمات والمهام' : 'Assessment sections',
    });
    const assignments = navigation.getByRole('link', {
      name: ar ? 'المهام' : 'Assignments',
      exact: true,
    });
    await assignments.click();
    await expect(page).toHaveURL(/\/my-assessments\/assignments$/);
    await expect(assignments).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('link', { name: ar ? 'تعديل الحل' : 'Revise work' })).toBeVisible();
    const history = navigation.getByRole('link', {
      name: ar ? 'النتائج والسجل' : 'Results & history',
    });
    await history.focus();
    await page.keyboard.press('Enter');
    await expect(history).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.student-result-list > article')).toHaveCount(3);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await page.locator('.student-assignment-feedback summary').click();
    await expect(page.getByText('Explain your answer.')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: testInfo.outputPath(`assessment-hub-${language}.png`),
      fullPage: true,
    });
    const width = await page
      .locator('html')
      .evaluate((el) => ({ actual: el.scrollWidth, expected: el.clientWidth }));
    expect(width.actual).toBeLessThanOrEqual(width.expected + 1);
    await page
      .getByRole('combobox', { name: ar ? 'النوع' : 'Type', exact: true })
      .selectOption('assignment');
    await expect(page.locator('.student-result-list > article')).toHaveCount(1);
    await page
      .getByRole('link', { name: ar ? 'عرض المهمة' : 'View assignment', exact: true })
      .click();
    await expect(page).toHaveURL(/\/my-assessments\/assignments\?course_id=python-1/);
    await page.goBack();
    await expect(page).toHaveURL(/\/my-assessments\/results\?type=assignment/);
    await expect(
      page.getByRole('combobox', { name: ar ? 'النوع' : 'Type', exact: true }),
    ).toHaveValue('assignment');
  });
}

test('old links preserve filters and the account menu has one assessment entry', async ({
  page,
}) => {
  await setup(page, 'en');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/my-assignments?status=returned&course_id=python-1');
  await expect(page).toHaveURL(/\/my-assessments\/assignments\?status=returned&course_id=python-1/);
  await expect(page.getByRole('combobox', { name: 'Status', exact: true })).toHaveValue('returned');
  await page.goto('/assessment-history?type=quiz&result=needs_review');
  await expect(page).toHaveURL(/\/my-assessments\/results\?type=quiz&result=needs_review/);
  await expect(page.locator('.student-result-list > article')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Intro quiz', exact: true })).toBeVisible();
  const menu = page.locator('.nav-user-menu');
  await menu.locator('summary').click();
  await expect(
    menu.getByRole('link', { name: 'Assessments & assignments', exact: true }),
  ).toHaveCount(1);
  await expect(
    menu.locator('a[href="/my-assignments"], a[href="/assessment-history"]'),
  ).toHaveCount(0);
  await menu.getByRole('link', { name: 'Assessments & assignments', exact: true }).click();
  await expect(page).toHaveURL(/\/my-assessments$/);
  await expect(menu).not.toHaveAttribute('open');
});
