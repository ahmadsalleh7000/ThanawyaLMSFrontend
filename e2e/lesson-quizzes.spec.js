import { expect, test } from '@playwright/test';
import { demoCourses } from '../src/features/catalog/data/demoData';

async function setup(page, { language = 'en', expired = false } = {}) {
  await page.addInitScript((lang) => {
    localStorage.setItem('language', lang);
    localStorage.setItem('theme', lang === 'ar' ? 'dark' : 'light');
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Quiz Student', email: 'quiz@example.test', role: 'student' }),
    );
  }, language);
  const policy = { canAttempt: true, attemptsRemaining: 2, maxAttempts: 2, attemptsUsed: 0 };
  let draft = {
    id: 42,
    answers: {},
    currentIndex: 0,
    startedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + (expired ? -1000 : 300000)).toISOString(),
  };
  const questions = [
    {
      id: 101,
      type: 'multiple_select',
      prompt: 'Select two',
      promptAr: 'اختر إجابتين',
      options: ['A', 'B', 'C'],
      optionsAr: ['أ', 'ب', 'ج'],
    },
    {
      id: 102,
      type: 'fill_in_blank',
      prompt: 'Name the language',
      promptAr: 'اكتب اسم اللغة',
      options: [],
      optionsAr: [],
    },
  ];
  const quiz = {
    id: 77,
    title: 'تدريب الدرس',
    titleEn: 'Lesson quiz',
    duration: 5,
    passingScore: 70,
    requireAllAnswers: true,
    allowQuestionNavigation: true,
    policy,
    questions,
  };
  const state = { saves: [], submissions: [] };
  await page.route('**/api/courses/python-1', (route) =>
    route.fulfill({
      json: {
        data: {
          ...demoCourses[0],
          lessons: demoCourses[0].lessons.map((lesson) => ({
            ...lesson,
            trainings: [{ id: 77, title: quiz.title, titleEn: quiz.titleEn, questionsCount: 2 }],
          })),
        },
      },
    }),
  );
  await page.route('**/api/courses/python-1/lessons/lesson-1/practice/77**', (route) => {
    const request = route.request();
    if (request.url().endsWith('/start')) return route.fulfill({ json: { data: draft } });
    if (request.url().endsWith('/draft')) {
      const details = request.postDataJSON();
      state.saves.push(details);
      draft = { ...draft, answers: details.answers, currentIndex: details.current_index };
      return route.fulfill({ json: { data: draft } });
    }
    if (request.method() === 'POST') {
      state.submissions.push(request.postDataJSON());
      return route.fulfill({
        json: {
          data: {
            ...quiz,
            draft: null,
            result: {
              attemptId: 10,
              score: expired ? 0 : 100,
              passed: !expired,
              correct: expired ? 0 : 2,
              total: 2,
              answers: draft.answers,
              reviewAllowed: false,
              review: [],
              policy: { ...policy, attemptsUsed: 1, attemptsRemaining: 1 },
            },
          },
        },
      });
    }
    return route.fulfill({ json: { data: { ...quiz, draft } } });
  });
  return state;
}

test('lesson quiz saves mixed question types and resumes after reload', async ({ page }) => {
  const state = await setup(page);
  await page.goto('/course-player/python-1?lesson=lesson-1&tab=practice&solvePractice=77');
  await page.getByRole('button', { name: 'Resume quiz' }).click();
  await page.getByRole('checkbox').nth(0).check();
  await page.getByRole('checkbox').nth(2).check();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.getByRole('textbox', { name: 'Your answer' }).fill('Python');
  await expect.poll(() => state.saves.at(-1)?.answers).toEqual({ 101: [0, 2], 102: 'Python' });
  await page.reload();
  await page.getByRole('button', { name: 'Resume quiz' }).click();
  await expect(page.getByText('Question 2 of 2')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your answer' })).toHaveValue('Python');
  await page.getByRole('button', { name: 'Submit assessment' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit now' }).click();
  await expect(page.getByRole('heading', { name: 'You passed' })).toBeVisible();
  expect(state.submissions).toEqual([{ answers: { 101: [0, 2], 102: 'Python' }, draft_id: 42 }]);
  await expect(page.getByRole('heading', { name: 'Answer review' })).toHaveCount(0);
});

test('Arabic mobile quiz finalizes an expired attempt without requiring missing answers', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state = await setup(page, { language: 'ar', expired: true });
  await page.goto('/course-player/python-1?lesson=lesson-1&tab=practice&solvePractice=77');
  await page.getByRole('button', { name: 'استكمل التدريب' }).click();
  await expect(page.getByRole('heading', { name: 'واصل التدريب' })).toBeVisible();
  expect(state.submissions).toHaveLength(1);
  expect(state.saves).toHaveLength(0);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const dimensions = await page
    .locator('html')
    .evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 1);
});

test('coming back to the lesson tab reloads the course at most once in 30 seconds', async ({
  page,
}) => {
  await page.clock.install();
  await setup(page);
  let courseLoads = 0;
  page.on('request', (request) => {
    if (new globalThis.URL(request.url()).pathname === '/api/courses/python-1') courseLoads += 1;
  });
  await page.goto('/course-player/python-1?lesson=lesson-1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const afterOpen = courseLoads;
  const comeBack = () =>
    page.evaluate(() => {
      window.dispatchEvent(new window.Event('focus'));
      document.dispatchEvent(new window.Event('visibilitychange'));
    });

  // Clicking back from an embedded video or switching tabs right away: no reload.
  await comeBack();
  await comeBack();
  await page.waitForTimeout(300);
  expect(courseLoads).toBe(afterOpen);

  await page.clock.fastForward('00:31');
  await comeBack();
  await expect.poll(() => courseLoads).toBe(afterOpen + 1);
});
