import { expect, test } from '@playwright/test';
import { demoCourses } from '../src/features/catalog/data/demoData';

async function authenticate(page, language = 'en') {
  await page.addInitScript(
    ({ selectedLanguage }) => {
      localStorage.setItem('language', selectedLanguage);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({ name: 'Learning Student', email: 'learner@example.com', role: 'student' }),
      );
    },
    { selectedLanguage: language },
  );
}

test('player normalizes lesson URLs and exposes progress-aware curriculum', async ({ page }) => {
  await authenticate(page);
  await page.goto('/course-player/python-1?lesson=unknown');

  await expect(page).toHaveURL(/lesson=lesson-1/);
  await expect(page.getByRole('heading', { name: 'Getting started with Python' })).toBeVisible();
  await expect(page.getByLabel('Course progress')).toContainText('33%');
  await expect(page.locator('.learning-curriculum .is-completed')).toHaveCount(1);
  await expect(page.locator('.learning-workspace-summary')).toHaveCount(0);
  await expect(page.locator('.learning-study-rail')).toHaveCount(0);
  // The lesson page has the full site footer, like every other student page.
  await expect(page.locator('footer.footer')).toBeVisible();
  await expect(page.locator('.footer-compact')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Report an issue' })).toHaveAttribute(
    'href',
    /category=course&subject=.*Getting%20started%20with%20Python/,
  );
});

test('lesson navigation, tabs, completion, and course completion work together', async ({
  page,
}) => {
  await authenticate(page);
  await page.goto('/course-player/python-1?lesson=lesson-1');

  const outlineTab = page.getByRole('tab', { name: 'Lesson outline' });
  await expect(outlineTab).toBeVisible();
  await outlineTab.click();
  await expect(outlineTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Writing your first program')).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Lesson resources' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Assignments' })).toHaveCount(0);

  // Pick the lesson in the curriculum (Next now also names it).
  await page
    .locator('#learning-curriculum')
    .getByRole('button', { name: /Variables and control flow/ })
    .click();
  await expect(page).toHaveURL(/lesson=lesson-2/);
  await expect(outlineTab).toHaveCount(0);
  await page.getByRole('tab', { name: 'Lesson overview' }).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'My notes' })).toBeFocused();
  await expect(page.getByLabel('Lesson notes', { exact: true })).toBeVisible();
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', { name: 'Lesson overview' })).toBeFocused();

  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.getByText('Lesson completion saved.')).toBeVisible();
  await expect(page.getByLabel('Course progress')).toContainText('67%');

  await page.getByRole('button', { name: 'Next Lesson' }).click();
  await expect(page).toHaveURL(/lesson=lesson-3/);
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.getByLabel('Course progress')).toContainText('100%');
  await expect(page.getByRole('heading', { name: 'You completed every lesson' })).toBeVisible();
});

test('mobile curriculum behaves as an accessible dismissible drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await authenticate(page);
  await page.goto('/course-player/python-1');

  const toggle = page.getByRole('button', { name: 'Show curriculum' });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.getByRole('dialog', { name: 'Course curriculum' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Course curriculum' })).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 390);
});

test('Arabic player localizes lesson content and keeps RTL navigation usable', async ({ page }) => {
  await authenticate(page, 'ar');
  await page.goto('/course-player/python-1?lesson=lesson-2');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { name: 'المتغيرات والتحكم في التدفق' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'الدرس التالي' })).toBeEnabled();
  await page.getByRole('tab', { name: 'نظرة على الدرس' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'النقاش', exact: true })).toBeFocused();
});

test('lesson discussion keeps optional feedback collapsed', async ({ page }) => {
  await authenticate(page);
  await page.goto('/course-player/python-1');
  await page.getByRole('tab', { name: 'Discussion', exact: true }).click();
  await expect(page.locator('.learning-optional-feedback')).not.toHaveAttribute('open');
  await expect(page.getByRole('heading', { name: 'How was this lesson?' })).toBeHidden();
  await expect(page.locator('.course-discussion')).toHaveCount(0);
  await page.getByText('Rate this lesson', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'How was this lesson?' })).toBeVisible();
});

test('populated resources and assignments stay available and completion rules still apply', async ({
  page,
}) => {
  const course = demoCourses[0];
  await page.route('**/api/courses/python-1', (route) =>
    route.fulfill({
      json: {
        data: {
          ...course,
          lessons: course.lessons.map((lesson) =>
            lesson.id === 'lesson-2'
              ? {
                  ...lesson,
                  resources: [
                    {
                      id: 'guide',
                      name: 'Study worksheet',
                      url: 'https://example.com/worksheet.pdf',
                    },
                  ],
                  assignments: [{ id: 'task', titleEn: 'Apply the lesson', type: 'task' }],
                  completionRules: { require_practice_passed: true },
                }
              : lesson,
          ),
        },
      },
    }),
  );
  await authenticate(page);
  await page.goto('/course-player/python-1?lesson=lesson-2');
  await page.getByRole('tab', { name: 'Lesson resources' }).click();
  await expect(page.getByRole('link', { name: 'Download resource' })).toHaveAttribute(
    'href',
    'https://example.com/worksheet.pdf',
  );
  await page.getByRole('tab', { name: 'Assignments' }).click();
  await expect(page.getByRole('heading', { name: 'Apply the lesson' })).toBeVisible();
  await page.getByRole('tab', { name: 'Lesson overview' }).click();
  await expect(page.getByLabel('Lesson completion requirements')).toContainText(
    'Pass lesson practice',
  );
  await expect(
    page.getByRole('button', { name: 'Finish lesson requirements first' }),
  ).toBeDisabled();
});
