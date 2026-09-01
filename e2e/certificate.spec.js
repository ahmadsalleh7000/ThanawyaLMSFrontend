import { test, expect } from '@playwright/test';

async function authenticate(page, language = 'en') {
  await page.addInitScript(
    ({ language }) => {
      localStorage.setItem('language', language);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: 'Certificate Student',
          email: 'certificate@example.com',
          role: 'student',
        }),
      );
    },
    { language },
  );
}

async function completeCourseAndAssessment(page) {
  await page.goto('/course-player/python-1?lesson=lesson-2');
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await page.getByRole('button', { name: 'Next Lesson' }).click();
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await page.getByRole('link', { name: 'View progress' }).click();
  await page.getByRole('link', { name: 'Start assessment' }).click();
  await page.getByRole('button', { name: 'Start assessment' }).click();
  for (let index = 0; index < 5; index += 1) {
    await page.getByRole('radio').first().check();
    if (index < 4) await page.getByRole('button', { name: 'Next question' }).click();
  }
  await page.getByRole('button', { name: 'Submit assessment' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Submit now' }).click();
  await page.getByRole('link', { name: 'Back to progress' }).click();
  await page.getByRole('link', { name: 'View certificate' }).click();
}

test('certificate explains both locked requirements', async ({ page }) => {
  await authenticate(page);
  await page.goto('/certificate/python-1');
  await expect(page.getByRole('heading', { name: 'Certificate not unlocked yet' })).toBeVisible();
  await expect(page.getByText('Complete every lesson').locator('..')).toContainText('33%');
  await expect(page.getByText('Pass the course assessment').locator('..')).toContainText(
    'Required',
  );
});

test('completed learning and passed assessment issue a demo certificate', async ({ page }) => {
  await authenticate(page);
  await completeCourseAndAssessment(page);
  await expect(page.getByRole('heading', { name: 'Certificate of Completion' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Certificate Student' })).toBeVisible();
  await expect(page.getByText('DEMO-PYTHON1-100')).toBeVisible();
  await expect(page.getByText(/Public verification will be enabled by the server/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print or save PDF' })).toBeVisible();
});

test('anonymous certificate access redirects to login', async ({ page }) => {
  await page.goto('/certificate/python-1');
  await expect(page).toHaveURL(/\/login$/);
});
