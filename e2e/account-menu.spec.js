import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem('language', 'en');
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Menu Student', email: 'menu@example.test', role: 'student' }),
    );
  });
  await page.goto('/my-courses');
});

test('account menu closes after navigation and selecting the current page', async ({ page }) => {
  const menu = page.locator('.nav-user-menu');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  await menu.locator('a[href="/profile"] span').click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: 'My Profile', exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute('open');

  await menu.locator('summary').click();
  await menu.locator('a[href="/profile"]').click();
  await expect(menu).not.toHaveAttribute('open');
});

test('account menu supports keyboard selection and closes on other navigation', async ({ page }) => {
  const menu = page.locator('.nav-user-menu');
  await menu.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('open', '');
  await menu.locator('a[href="/profile"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: 'My Profile', exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute('open');

  await menu.locator('summary').click();
  await page.locator('.nav-primary a[href="/courses"]').click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(menu).not.toHaveAttribute('open');
});

test('account selection closes both menus on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileToggle = page.locator('.mobile-menu-button');
  const menu = page.locator('.nav-user-menu');
  await mobileToggle.click();
  await menu.locator('summary').click();
  await menu.locator('a[href="/profile"]').click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: 'My Profile', exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute('open');
  await expect(mobileToggle).toHaveAttribute('aria-expanded', 'false');

  await mobileToggle.click();
  await menu.locator('summary').click();
  await menu.locator('a[href="/profile"]').click();
  await expect(menu).not.toHaveAttribute('open');
  await expect(mobileToggle).toHaveAttribute('aria-expanded', 'false');
});
