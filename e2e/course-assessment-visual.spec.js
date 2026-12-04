import { test, expect } from '@playwright/test';

test.setTimeout(60_000);

const screenshotOptions = {
  fullPage: true,
  animations: 'disabled',
  timeout: 15_000,
  maxDiffPixelRatio: 0.02,
};

for (const scenario of [
  { language: 'en', width: 1440, height: 1000 },
  { language: 'ar', width: 1440, height: 1000 },
  { language: 'en', width: 390, height: 844 },
  { language: 'ar', width: 390, height: 844 },
]) {
  test(`${scenario.language} ${scenario.width} assessment visual baseline`, async ({ page }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.addInitScript(
      ({ language }) => {
        localStorage.setItem('language', language);
        localStorage.setItem(
          'lms_assessment_draft_python-1',
          JSON.stringify({ answers: { 'py-1': 2 }, index: 0 }),
        );
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({
            name: 'Assessment Student',
            email: 'assessment@example.com',
            role: 'student',
          }),
        );
      },
      { language: scenario.language },
    );
    await page.goto('/course-assessment/python-1');
    await page
      .getByRole('button', {
        name: scenario.language === 'ar' ? 'ابدأ التقييم' : 'Start assessment',
      })
      .click();
    await expect(page.locator('.assessment-workspace')).toBeVisible();
    const seededOption = page.locator('.assessment-question label').filter({ hasText: 'echo()' });
    await seededOption.click();
    // Park the pointer so the chosen option is captured without a half-applied hover style.
    await page.mouse.move(0, 0);
    await expect(seededOption.locator('input')).toBeChecked();
    await page.evaluate(async () => {
      window.scrollTo(0, 0);
      await document.fonts.ready;
    });
    await page.waitForTimeout(150);
    await expect(page).toHaveScreenshot(
      `course-assessment-${scenario.language}-${scenario.width}.png`,
      screenshotOptions,
    );
  });
}
