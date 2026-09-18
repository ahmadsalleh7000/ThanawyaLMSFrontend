import { expect, test } from '@playwright/test';

test.setTimeout(60_000);

const screenshotOptions = {
  animations: 'disabled',
  fullPage: true,
  timeout: 15_000,
  maxDiffPixels: 1_000,
};

async function prepareStableCapture(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.images];
    await Promise.all(
      images
        .filter((image) => !image.complete)
        .map(
          (image) =>
            new Promise((resolve) => {
              image.addEventListener('load', resolve, { once: true });
              image.addEventListener('error', resolve, { once: true });
            }),
        ),
    );
  });
}

test('English desktop course-details visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/courses/python-1');
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('course-detail-english-desktop.png', screenshotOptions);
});

test('Arabic desktop course-details visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/courses/python-1');
  await page.getByRole('button', { name: 'العربية' }).click();
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('course-detail-arabic-desktop.png', screenshotOptions);
});

test('English mobile course-details visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/courses/python-1');
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('course-detail-english-mobile.png', screenshotOptions);
});

test('Arabic mobile course-details visual baseline', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('language', 'ar'));
  await page.goto('/courses/python-1');
  await prepareStableCapture(page);
  await expect(page).toHaveScreenshot('course-detail-arabic-mobile.png', screenshotOptions);
});
