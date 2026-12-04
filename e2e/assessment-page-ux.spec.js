import { expect, test } from '@playwright/test';

const course = { id: 'python-1', title: 'البرمجة والذكاء الاصطناعي', titleEn: 'Programming & AI' };
const base = {
  course,
  lesson: { title: 'البرمجة في حياتنا', titleEn: 'Programming in everyday life' },
  type: 'quiz',
  questionCount: 12,
  durationMinutes: 15,
  passingScore: 70,
  bestScore: null,
  latestScore: null,
  attemptsCount: 0,
  result: 'not_started',
  canStart: true,
  hasDraft: false,
  blockedReason: null,
  policy: { maxAttempts: 3, attemptsUsed: 0, attemptsRemaining: 3, canAttempt: true },
  url: '/course-player/python-1?lesson=lesson-1&tab=practice&solvePractice=1',
};
const items = [
  {
    ...base,
    id: 1,
    key: 'quiz-1',
    title: 'تأثير التكنولوجيا في المجتمع',
    titleEn: 'How technology shapes society',
  },
  {
    ...base,
    id: 2,
    key: 'exam-2',
    type: 'exam',
    title: 'اختبار منتصف الفصل الدراسي',
    titleEn: 'Mid-semester assessment',
    result: 'in_progress',
    hasDraft: true,
    bestScore: 35,
    latestScore: 35,
    attemptsCount: 1,
    questionCount: 25,
    durationMinutes: 40,
  },
  {
    ...base,
    id: 3,
    key: 'quiz-3',
    title: 'المتغيرات وأنواع البيانات',
    titleEn: 'Variables & data types',
    result: 'passed',
    bestScore: 85,
    latestScore: 65,
    attemptsCount: 2,
    canStart: false,
    blockedReason: 'attempt_limit',
    policy: { ...base.policy, attemptsRemaining: 0, canAttempt: false },
  },
  {
    ...base,
    id: 4,
    key: 'exam-4',
    type: 'exam',
    title: 'مراجعة الوحدة الثانية',
    titleEn: 'Unit two review',
    canStart: false,
    blockedReason: 'upcoming',
    availableFrom: '2027-01-15T08:00:00Z',
    dueAt: '2027-01-22T18:00:00Z',
  },
];
async function setup(page, language = 'en', theme = 'light') {
  await page.addInitScript(
    ({ language, theme }) => {
      localStorage.setItem('language', language);
      localStorage.setItem('theme', theme);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: 'Learning Student',
          email: 'student@example.test',
          role: 'student',
        }),
      );
    },
    { language, theme },
  );
  await page.route('**/api/me/assessments**', (route) => {
    const params = new globalThis.URL(route.request().url()).searchParams;
    let data = items;
    if (params.get('type')) data = data.filter((item) => item.type === params.get('type'));
    if (params.get('availability') === 'available') data = data.filter((item) => item.canStart);
    if (params.get('result')) data = data.filter((item) => item.result === params.get('result'));
    if (params.get('search'))
      data = data.filter((item) =>
        `${item.title} ${item.titleEn}`.toLowerCase().includes(params.get('search').toLowerCase()),
      );
    return route.fulfill({
      json: {
        data,
        meta: {
          currentPage: 1,
          lastPage: 1,
          total: data.length,
          courses: [course],
          summary: { total: 4, available: 2, passed: 1, attempts: 3, averageBestScore: 60 },
        },
      },
    });
  });
}

test('quick filters, keyboard controls and removable filters keep students in context', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await setup(page);
  await page.goto('/my-assessments?page=2');
  await expect(page.locator('.student-assessment-card')).toHaveCount(4);
  await expect(page.getByRole('combobox', { name: 'Type', exact: true })).toHaveCount(0);
  const quick = page.getByRole('group', { name: 'Filter assessments by status' });
  await quick.getByRole('button', { name: /Available now/ }).click();
  await expect(page).toHaveURL(/status=available$/);
  await expect(page.locator('.student-assessment-card')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Resume assessment', exact: true })).toBeVisible();
  const toggle = page.getByRole('button', { name: /Filters/ });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('exam');
  await expect(page.locator('.student-assessment-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove filter: Course exam', exact: true }).click();
  await expect(page.locator('.student-assessment-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('.student-assessment-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Passed: 1', exact: true }).click();
  await expect(page.locator('.student-assessment-card')).toHaveCount(1);
  await page.goBack();
  await expect(page.locator('.student-assessment-card')).toHaveCount(4);
  await expect(quick.getByRole('button', { name: /^All / })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

for (const scenario of [
  { language: 'en', theme: 'light', width: 1440 },
  { language: 'ar', theme: 'light', width: 390 },
  { language: 'en', theme: 'dark', width: 768 },
  { language: 'ar', theme: 'dark', width: 320 },
]) {
  test(`assessment page remains readable at ${scenario.width}px in ${scenario.language} ${scenario.theme}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: scenario.width, height: 1000 });
    await setup(page, scenario.language, scenario.theme);
    await page.goto('/my-assessments');
    await expect(page.locator('.student-assessment-card')).toHaveCount(4);
    await expect(page.locator('html')).toHaveAttribute('data-theme', scenario.theme);
    const ready = page.locator('.student-assessment-card').filter({
      has: page.getByRole('heading', {
        name: scenario.language === 'ar' ? items[0].title : items[0].titleEn,
      }),
    });
    await expect(ready.locator('.student-assessment-grade')).toHaveCount(0);
    await expect(ready.getByRole('link')).toBeVisible();
    await expect(page.getByRole('main')).toHaveCount(1);
    await page.screenshot({
      path: testInfo.outputPath(
        `assessment-page-${scenario.language}-${scenario.theme}-${scenario.width}.png`,
      ),
      fullPage: true,
      animations: 'disabled',
    });
    const width = await page
      .locator('html')
      .evaluate((element) => ({ content: element.scrollWidth, viewport: element.clientWidth }));
    expect(width.content).toBeLessThanOrEqual(width.viewport + 1);
    await page
      .getByRole('button', {
        name: scenario.language === 'ar' ? 'الفلاتر' : 'Filters',
        exact: true,
      })
      .click();
    await expect(
      page.getByRole('combobox', {
        name: scenario.language === 'ar' ? 'الدورة' : 'Course',
        exact: true,
      }),
    ).toBeVisible();
  });
}
