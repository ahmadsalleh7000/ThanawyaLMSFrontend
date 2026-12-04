import { expect, test } from '@playwright/test';
import { demoCourses } from '../src/features/catalog/data/demoData';

const course = { id: 'python-1', title: 'البرمجة بلغة بايثون', titleEn: 'Python programming' };
const policy = {
  maxAttempts: 3,
  attemptsUsed: 0,
  attemptsRemaining: 3,
  canAttempt: true,
  blockedReason: null,
  retryAvailableAt: null,
};
const quiz = {
  key: 'quiz-77',
  id: 77,
  type: 'quiz',
  title: 'تدريب المتغيرات والتغير الاجتماعي',
  titleEn: 'Variables and social change',
  course,
  lesson: { id: 'lesson-1', title: 'الدرس الأول', titleEn: 'First lesson' },
  questionCount: 3,
  durationMinutes: null,
  passingScore: 70,
  bestScore: null,
  latestScore: null,
  attemptsCount: 0,
  result: 'not_started',
  canStart: true,
  blockedReason: null,
  hasDraft: false,
  policy,
  url: '/course-player/python-1?lesson=lesson-1&tab=practice&solvePractice=77',
};
const exam = {
  ...quiz,
  key: 'exam-1',
  id: 1,
  type: 'exam',
  title: 'امتحان البرمجة الشامل',
  titleEn: 'Programming final exam',
  lesson: null,
  questionCount: 20,
  durationMinutes: 30,
  bestScore: 85,
  latestScore: 65,
  attemptsCount: 2,
  result: 'passed',
  canStart: false,
  blockedReason: 'attempt_limit',
  policy: {
    ...policy,
    maxAttempts: 2,
    attemptsUsed: 2,
    attemptsRemaining: 0,
    canAttempt: false,
    blockedReason: 'attempt_limit',
  },
  url: '/course-assessment/python-1',
};
const upcoming = {
  ...exam,
  key: 'exam-2',
  id: 2,
  title: 'امتحان الوحدة الثانية',
  titleEn: 'Unit two exam',
  bestScore: null,
  latestScore: null,
  attemptsCount: 0,
  result: 'not_started',
  policy,
  blockedReason: 'upcoming',
  availableFrom: '2026-11-01T08:00:00Z',
  dueAt: '2026-11-07T18:00:00Z',
};

async function setup(page, language = 'en') {
  await page.addInitScript((selected) => {
    localStorage.setItem('language', selected);
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({
        name: 'Assessment Student',
        email: 'student@example.test',
        role: 'student',
      }),
    );
  }, language);
  await page.route('**/api/me/assessments**', (route) => {
    const url = new globalThis.URL(route.request().url());
    if (url.pathname.endsWith('/attempts'))
      return route.fulfill({
        json: {
          data: [
            { id: 1, score: 65, passed: false, submittedAt: '2026-10-23T12:00:00Z' },
            { id: 2, score: 85, passed: true, submittedAt: '2026-10-22T12:00:00Z' },
          ],
          meta: { currentPage: 1, lastPage: 1 },
        },
      });
    let rows = [quiz, exam, upcoming];
    if (url.searchParams.get('type'))
      rows = rows.filter((item) => item.type === url.searchParams.get('type'));
    if (url.searchParams.get('result'))
      rows = rows.filter((item) => item.result === url.searchParams.get('result'));
    return route.fulfill({
      json: {
        data: rows,
        meta: {
          total: rows.length,
          currentPage: 1,
          lastPage: 1,
          courses: [course],
          summary: { total: 3, available: 1, passed: 1, attempts: 2, averageBestScore: 85 },
        },
      },
    });
  });
}

for (const scenario of [
  { language: 'en', width: 1440, label: 'desktop' },
  { language: 'ar', width: 390, label: 'mobile' },
]) {
  test(`student hub shows scores, history and filters in ${scenario.language} on ${scenario.label}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: scenario.width, height: 1000 });
    await setup(page, scenario.language);
    await page.goto('/my-assessments');
    const ar = scenario.language === 'ar';
    await expect(
      page.getByRole('heading', {
        name: ar ? 'اختباراتي وامتحاناتي' : 'My exams & quizzes',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator('.student-assessment-card')).toHaveCount(3);
    await expect(
      page.getByRole('link', { name: ar ? 'ابدأ التقييم' : 'Start assessment' }),
    ).toHaveAttribute('href', quiz.url);
    await page.locator('.student-assessment-history > summary').click();
    await expect(page.locator('.student-assessment-attempts tbody tr')).toHaveCount(2);
    await page.evaluate(async () => {
      window.scrollTo(0, 0);
      await document.fonts.ready;
    });
    await page.screenshot({
      path: `/tmp/student-assessments-${scenario.language}-${scenario.label}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    const width = await page.evaluate(() => ({
      actual: document.documentElement.scrollWidth,
      expected: document.documentElement.clientWidth,
    }));
    expect(width.actual).toBeLessThanOrEqual(width.expected + 1);
    await page.getByRole('button', { name: ar ? 'الفلاتر' : 'Filters', exact: true }).click();
    await page
      .getByRole('combobox', { name: ar ? 'النوع' : 'Type', exact: true })
      .selectOption('quiz');
    await expect(page.locator('.student-assessment-card')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: ar ? quiz.title : quiz.titleEn })).toBeVisible();
  });
}

test('a hub link opens the chosen quiz when a lesson has more than one', async ({ page }) => {
  await setup(page);
  await page.route('**/api/courses/python-1', (route) =>
    route.fulfill({
      json: {
        data: {
          ...demoCourses[0],
          lessons: demoCourses[0].lessons.map((lesson) => ({
            ...lesson,
            trainings: [
              { id: 66, title: 'الأول', titleEn: 'First quiz', questionsCount: 1 },
              { id: 77, title: quiz.title, titleEn: quiz.titleEn, questionsCount: 1 },
            ],
          })),
        },
      },
    }),
  );
  const requests = [];
  await page.route('**/api/courses/python-1/lessons/lesson-1/practice/*', (route) => {
    requests.push(route.request().url());
    return route.fulfill({
      json: {
        data: {
          id: 77,
          title: quiz.title,
          titleEn: quiz.titleEn,
          passingScore: 70,
          policy,
          questions: [
            {
              id: 101,
              prompt: 'Selected quiz question',
              promptEn: 'Selected quiz question',
              options: ['A', 'B'],
              optionsEn: ['A', 'B'],
            },
          ],
        },
      },
    });
  });
  await page.goto('/my-assessments');
  await page.getByRole('link', { name: 'Start assessment', exact: true }).click();
  await expect(page).toHaveURL(/solvePractice=77/);
  await expect(page.getByRole('heading', { name: quiz.titleEn })).toBeVisible();
  expect(requests.every((url) => url.endsWith('/77'))).toBe(true);
  await expect(page.getByRole('link', { name: 'Assessments & assignments' })).toBeVisible();
});

test('students can reach the hub from their courses page', async ({ page }) => {
  await setup(page);
  await page.goto('/my-courses');
  await page
    .locator('.student-page-header')
    .getByRole('link', { name: 'Assessments & assignments' })
    .click();
  await expect(page).toHaveURL(/\/my-assessments$/);
  await expect(page.locator('.student-assessment-card')).toHaveCount(3);
});
