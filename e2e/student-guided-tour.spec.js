import { expect, test } from '@playwright/test';

const cases = [
  { language: 'en', theme: 'light', width: 1440, height: 1000 },
  { language: 'ar', theme: 'dark', width: 1440, height: 1000 },
  { language: 'en', theme: 'dark', width: 390, height: 844 },
  { language: 'ar', theme: 'light', width: 390, height: 844 },
];

async function openTour(page, { language, theme, width, height }) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(
    ({ language, theme }) => {
      localStorage.setItem('language', language);
      localStorage.setItem('theme', theme);
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({ name: 'Nour Ahmed', email: 'tour@example.com', role: 'student' }),
      );
    },
    { language, theme },
  );
  await page.goto('/dashboard');
  const replay = page.getByRole('button', {
    name: language === 'ar' ? 'جولة تعريفية سريعة' : 'Take a quick tour',
  });
  await replay.click();
  return replay;
}

async function expectInsideViewport(page, locator) {
  await expect
    .poll(
      async () => {
        const rect = await locator.boundingBox();
        const viewport = page.viewportSize();
        return (
          !!rect &&
          rect.x >= 0 &&
          rect.y >= 0 &&
          rect.x + rect.width <= viewport.width + 1 &&
          rect.y + rect.height <= viewport.height + 1
        );
      },
      { message: 'Tour UI should fit inside the viewport' },
    )
    .toBe(true);
}

for (const scenario of cases) {
  test(`student tour completes in ${scenario.language} ${scenario.theme} at ${scenario.width}px`, async ({
    page,
  }, testInfo) => {
    const ar = scenario.language === 'ar';
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const replay = await openTour(page, scenario);
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expectInsideViewport(page, dialog);
    await expect(page.locator('.app-shell')).toHaveAttribute('inert', '');
    await page.screenshot({ path: testInfo.outputPath('welcome.png') });
    await dialog.getByRole('button', { name: ar ? 'ابدأ الجولة' : 'Show me around' }).click();

    const targets = ['courses', 'progress', 'goals', 'assessments', 'updates', 'support'];
    for (const id of targets) {
      await expect(dialog.locator('h2')).toBeFocused();
      await expectInsideViewport(page, dialog);
      const spotlight = page.locator('.student-tour-spotlight');
      await expect(spotlight).toBeVisible();
      await expectInsideViewport(page, spotlight);
      await expect
        .poll(
          async () => {
            return page.evaluate(() => {
              const highlight = document
                .querySelector('.student-tour-spotlight')
                ?.getBoundingClientRect();
              const panel = document.querySelector('.student-tour-panel')?.getBoundingClientRect();
              return (
                !!highlight &&
                !!panel &&
                highlight.height > 20 &&
                (highlight.bottom <= panel.top + 1 ||
                  highlight.top >= panel.bottom - 1 ||
                  highlight.right <= panel.left + 1 ||
                  highlight.left >= panel.right - 1)
              );
            });
          },
          { message: `Highlight and panel must not overlap at ${id}` },
        )
        .toBe(true);
      if (id === 'courses') await page.screenshot({ path: testInfo.outputPath('courses.png') });
      await dialog.getByRole('button', { name: ar ? 'التالي' : 'Next', exact: true }).click();
    }

    await dialog.getByRole('button', { name: ar ? 'ابدأ التعلم' : 'Start learning' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('.app-shell')).not.toHaveAttribute('inert');
    await expect(replay).toBeFocused();
    await expect(
      page.getByRole('link', { name: ar ? 'تابع الدرس' : 'Continue lesson', exact: true }),
    ).toBeVisible();
    await replay.click();
    await page.keyboard.press('Shift+Tab');
    await expect(
      page.getByRole('button', { name: ar ? 'ابدأ الجولة' : 'Show me around' }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      dialog.getByRole('button', { name: ar ? 'تخطي الجولة' : 'Skip tour', exact: true }).first(),
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });
}

test('tour remains scrollable and dismissible on a short Arabic screen', async ({ page }) => {
  await openTour(page, { language: 'ar', theme: 'dark', width: 320, height: 568 });
  const dialog = page.getByRole('dialog');
  await expectInsideViewport(page, dialog);
  await expectInsideViewport(page, dialog.locator('.student-tour-actions'));
  await dialog.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expectInsideViewport(page, dialog.locator('.student-tour-topline'));
  await expectInsideViewport(page, dialog.locator('.student-tour-actions'));
  await dialog.getByRole('button', { name: 'ابدأ الجولة' }).click();
  await expectInsideViewport(page, dialog);
  await dialog.getByRole('button', { name: 'التالي', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('tour adapts to viewport changes and lets a student revisit a viewed step', async ({
  page,
}) => {
  await openTour(page, { language: 'en', theme: 'light', width: 1440, height: 1000 });
  const dialog = page.getByRole('dialog');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('heading', { name: 'Your next lesson starts here' })).toBeFocused();
  await page.setViewportSize({ width: 320, height: 568 });
  await expectInsideViewport(page, dialog);
  await expectInsideViewport(page, dialog.locator('.student-tour-actions'));
  await page.setViewportSize({ width: 740, height: 390 });
  await expectInsideViewport(page, dialog);
  await expectInsideViewport(page, dialog.locator('.student-tour-actions'));
  await dialog.getByRole('button', { name: 'Revisit: Welcome' }).click();
  await expect(dialog).toHaveAccessibleName('A confident start, Nour.');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expectInsideViewport(page, dialog);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
