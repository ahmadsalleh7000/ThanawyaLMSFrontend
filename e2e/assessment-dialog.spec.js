import { expect, test } from '@playwright/test';

for (const language of ['en', 'ar']) {
  test(`assessment confirmation contains keyboard focus (${language})`, async ({ page }) => {
    await page.addInitScript((selected) => {
      localStorage.setItem('language', selected);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: 'Dialog Student',
          email: 'dialog@example.com',
          role: 'student',
        }),
      );
    }, language);
    await page.goto('/course-assessment/python-1');
    await page.getByRole('button', { name: /Start assessment|ابدأ التقييم/ }).click();
    await page.locator('.assessment-layout nav button').last().click();
    const trigger = page.getByRole('button', { name: /Submit assessment|سلّم التقييم/ });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const cancel = dialog.getByRole('button').first();
    const submit = dialog.getByRole('button').last();
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(submit).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
