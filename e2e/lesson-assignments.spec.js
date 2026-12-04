import { expect, test } from '@playwright/test';
import { demoCourses } from '../src/features/catalog/data/demoData';

async function authenticate(page, role, language) {
  await page.addInitScript(
    ({ role, language }) => {
      localStorage.setItem('language', language);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({ name: 'Assignment Tester', email: 'assignment@example.test', role }),
      );
    },
    { role, language },
  );
}

for (const language of ['en', 'ar']) {
  test(`student can revise work and read grades in ${language}`, async ({ page }) => {
    if (language === 'ar') await page.setViewportSize({ width: 390, height: 844 });
    else await page.setViewportSize({ width: 1440, height: 1000 });
    await authenticate(page, 'student', language);
    let assignment = {
      id: 42,
      title: 'مهمة الحلقات',
      titleEn: 'Loop assignment',
      description: 'اكتب حلًا ثم راجع ملاحظات المعلم.',
      descriptionEn: 'Write an answer and review your teacher’s feedback.',
      status: 'returned',
      canSubmit: true,
      dueDate: '2026-10-01T10:00:00Z',
      submission: {
        body: 'My original answer',
        feedback: 'Add an example.',
        fileName: 'work.txt',
        submittedAt: '2026-09-30T10:00:00Z',
        score: null,
      },
    };
    await page.route('**/api/courses/python-1', (route) =>
      route.fulfill({
        json: {
          data: {
            ...demoCourses[0],
            lessons: demoCourses[0].lessons.map((lesson) =>
              lesson.id === 'lesson-2'
                ? { ...lesson, databaseId: 991, assignments: [assignment] }
                : lesson,
            ),
          },
        },
      }),
    );
    await page.route('**/api/courses/python-1/lessons/*/assignments/**', async (route) => {
      const url = new globalThis.URL(route.request().url());
      expect(url.pathname).toContain('/lessons/lesson-2/assignments/42');
      if (url.pathname.endsWith('/submissions')) {
        expect(route.request().postData()).toContain('My revised answer');
        assignment = {
          ...assignment,
          status: 'resubmitted',
          submission: { ...assignment.submission, body: 'My revised answer', feedback: null },
        };
      }
      return route.fulfill({ json: { data: assignment } });
    });
    await page.goto('/course-player/python-1?lesson=lesson-2&tab=assignments');
    const view = language === 'ar' ? 'عرض المهمة' : 'View assignment';
    await page.getByRole('button', { name: view }).click();
    await expect(page.getByText('Add an example.', { exact: true })).toBeVisible();
    const answer = page.getByLabel(language === 'ar' ? 'إجابتك' : 'Your answer');
    await expect(answer).toHaveValue('My original answer');
    await answer.fill('My revised answer');
    await page
      .getByRole('button', { name: language === 'ar' ? 'إعادة إرسال الحل' : 'Resubmit work' })
      .click();
    await expect(page.getByRole('status')).toContainText(
      language === 'ar' ? 'تم إرسال حلك.' : 'Your work was submitted.',
    );
    await page.reload();
    await expect(page.locator('.assignment-meta')).toContainText(
      language === 'ar' ? 'تمت إعادة الإرسال' : 'Resubmitted',
    );
    assignment = {
      ...assignment,
      status: 'graded',
      canSubmit: false,
      submission: {
        ...assignment.submission,
        score: 0,
        feedback: 'Please discuss with your teacher.',
      },
    };
    await page.reload();
    await expect(page.locator('.assignment-meta')).toContainText('0%');
    await page.getByRole('button', { name: view }).click();
    await expect(
      page.getByText('Please discuss with your teacher.', { exact: true }),
    ).toBeVisible();
    await expect(answer).toHaveCount(0);
    const dimensions = await page
      .locator('html')
      .evaluate((element) => ({ width: element.clientWidth, scroll: element.scrollWidth }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 1);
  });
}

test('teacher can create, edit and review lesson assignments', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await authenticate(page, 'teacher', 'en');
  const course = {
    id: 'python-1',
    title: 'بايثون',
    titleEn: 'Python',
    summaryEn: 'Course summary',
    isPublished: true,
    units: [],
    lessons: [
      {
        id: 991,
        slug: 'lesson-2',
        title: 'الحلقات',
        titleEn: 'Loops',
        position: 1,
        status: 'published',
      },
    ],
  };
  let assignments = [];
  let submission = {
    id: 9,
    assignment: { id: 42, title: 'مهمة' },
    student: { name: 'Student One', email: 'student@example.test' },
    body: 'Student answer',
    submittedAt: '2026-10-23T10:00:00Z',
    status: 'submitted',
    score: null,
    feedback: null,
    reviewVersion: 'v1',
  };
  await page.route('**/api/teacher/**', async (route) => {
    const request = route.request();
    const path = new globalThis.URL(request.url()).pathname;
    let data = {};
    if (path.endsWith('/questions')) data = [];
    else if (path.endsWith('/outcomes'))
      data = { summary: { learners: 0, attempts: 0, passRate: 0, atRisk: 0 }, learners: [] };
    else if (path.endsWith('/analytics')) data = { questions: [] };
    else if (path.endsWith('/gradebook')) data = { rows: [], assignments: [] };
    else if (path.endsWith('/assignments/submissions'))
      return route.fulfill({ json: { data: [submission], current_page: 1, last_page: 1 } });
    else if (path.endsWith('/grade') || path.endsWith('/return')) {
      const details = request.postDataJSON();
      submission = {
        ...submission,
        score: path.endsWith('/grade') ? details.score : null,
        feedback: details.feedback,
        status: path.endsWith('/grade') ? 'graded' : 'returned',
        reviewVersion: 'v2',
      };
      data = submission;
    } else if (path.endsWith('/lesson-2/assignments') && request.method() === 'POST') {
      const details = request.postDataJSON();
      assignments = [
        {
          id: 42,
          title: details.title,
          titleEn: details.title_en,
          description: details.description,
          descriptionEn: details.description_en,
          position: details.position,
          isPublished: details.is_published,
          lesson: course.lessons[0],
          submissionsCount: 1,
        },
      ];
      data = assignments[0];
    } else if (path.endsWith('/assignments/42') && request.method() === 'PUT') {
      const details = request.postDataJSON();
      assignments[0] = {
        ...assignments[0],
        titleEn: details.title_en,
        isPublished: details.is_published,
      };
      data = assignments[0];
    } else if (path.endsWith('/assignments'))
      return route.fulfill({ json: { data: assignments, current_page: 1, last_page: 1 } });
    else if (path.endsWith('/python-1')) data = course;
    return route.fulfill({ json: { data } });
  });
  await page.goto('/teacher/courses/python-1');
  await page.getByRole('button', { name: 'Create assignment' }).click();
  await page.getByLabel('Arabic title').fill('مهمة الحلقات');
  await page.getByLabel('English title').fill('Loop assignment');
  await page.getByLabel('Publish for students').check();
  await page.getByRole('button', { name: 'Save assignment' }).click();
  await expect(page.getByRole('heading', { name: 'Loop assignment', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('English title').fill('Updated loop task');
  await page.getByLabel('Publish for students').uncheck();
  await page.getByRole('button', { name: 'Save assignment' }).click();
  await expect(page.getByRole('heading', { name: 'Updated loop task', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Review submissions', exact: true }).click();
  await expect(page.getByText('Student answer')).toBeVisible();
  await page.getByLabel('Feedback', { exact: true }).fill('Add an example.');
  await page.getByRole('button', { name: 'Return for revision' }).click();
  await expect(page.locator('.assignment-review-card .status-pill')).toHaveText(
    'Revision requested',
  );
  await page.getByLabel('Grade (0–100)').fill('85');
  await page.getByRole('button', { name: 'Save grade' }).click();
  await expect(page.locator('.assignment-review-card .status-pill')).toHaveText('Graded');
  await page.setViewportSize({ width: 390, height: 844 });
  const size = await page
    .locator('html')
    .evaluate((element) => ({ width: element.clientWidth, scroll: element.scrollWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.width + 1);
});
