import { expect, test } from '@playwright/test';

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
});

test('lesson navigation, tabs, completion, and course completion work together', async ({
  page,
}) => {
  await authenticate(page);
  await page.goto('/course-player/python-1');

  await page.getByRole('button', { name: /Variables and control flow/ }).click();
  await expect(page).toHaveURL(/lesson=lesson-2/);
  const outlineTab = page.getByRole('tab', { name: 'Lesson outline' });
  await expect(outlineTab).toBeVisible();
  await outlineTab.click();
  await expect(outlineTab).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.getByText('A text outline has not been added for this lesson yet.'),
  ).toBeVisible();
  const resourcesTab = page.getByRole('tab', { name: 'Lesson resources' });
  await resourcesTab.click();
  await expect(resourcesTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('This lesson has no additional resources.')).toBeVisible();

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
});
