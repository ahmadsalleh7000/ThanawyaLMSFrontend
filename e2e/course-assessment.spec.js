import { test, expect } from '@playwright/test';

async function authenticate(page, language = 'en') {
  await page.addInitScript(
    ({ language }) => {
      localStorage.setItem('language', language);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: 'Assessment Student',
          email: 'assessment@example.com',
          role: 'student',
        }),
      );
    },
    { language },
  );
}

test('learner completes an assessment with confirmation and answer review', async ({ page }) => {
  await authenticate(page);
  await page.goto('/course-assessment/python-1');
  await expect(page.getByRole('heading', { name: 'Check your understanding' })).toBeVisible();
  await page.getByRole('button', { name: 'Start assessment' }).click();

  for (let index = 0; index < 5; index += 1) {
    await page.getByRole('radio').first().check();
    if (index < 4) await page.getByRole('button', { name: 'Next question' }).click();
  }
  await page.getByRole('button', { name: 'Submit assessment' }).click();
  const dialog = page.getByRole('dialog', { name: 'Submit your answers?' });
  await expect(dialog).toContainText('5 of 5');
  await dialog.getByRole('button', { name: 'Submit now' }).click();

  await expect(page.getByRole('heading', { name: 'You passed' })).toBeVisible();
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Answer review' })).toBeVisible();
  await expect(page.getByText('Strong work across every topic.')).toBeVisible();
});

test('assessment draft restores after a reload', async ({ page }) => {
  await authenticate(page);
  await page.goto('/course-assessment/python-1');
  await page.getByRole('button', { name: 'Start assessment' }).click();
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Start assessment' }).click();
  await expect(page.getByText('Question 2 of 5')).toBeVisible();
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page.getByRole('radio').nth(1)).toBeChecked();
});

test('Arabic mobile assessment remains RTL and free of overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await authenticate(page, 'ar');
  await page.goto('/course-assessment/python-1');
  await page.getByRole('button', { name: 'ابدأ التقييم' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(
    page.getByRole('heading', { name: 'ما الدالة التي تعرض نصاً في Python؟' }),
  ).toBeVisible();
  const dimensions = await page
    .locator('html')
    .evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
});
