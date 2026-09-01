import { test, expect } from '@playwright/test';
test('anonymous learner is redirected away from course player', async ({ page }) => {
  await page.goto('/course-player/nodejs-1');
  await expect(page).toHaveURL(/\/login$/);
});
