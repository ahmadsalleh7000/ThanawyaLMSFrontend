import { test, expect } from '@playwright/test';

test('public home preserves the current section sequence', async ({ page }) => {
  await page.goto('/');

  const sections = [
    '.home-hero-section',
    '.grade-selection',
    '.featured-courses-section',
    '.why-ahmed',
    '.home-journey-section',
    '.audience-grid',
    '.home-cta',
  ];
  const positions = [];

  for (const selector of sections) {
    const element = page.locator(selector).first();
    await expect(element).toBeVisible();
    const box = await element.boundingBox();
    expect(box, `${selector} should have a measurable layout box`).not.toBeNull();
    positions.push(box.y);
  }

  expect(positions).toEqual([...positions].sort((first, second) => first - second));
});

test('public home records the current conversion destinations', async ({ page }) => {
  await page.goto('/');

  const hero = page.locator('.home-hero-section');
  await expect(hero.getByRole('link', { name: 'Start learning' })).toHaveAttribute(
    'href',
    '/#grades',
  );
  await expect(hero.getByRole('link', { name: 'Browse Courses', exact: true })).toHaveAttribute(
    'href',
    '/courses',
  );

  const finalCta = page.locator('.home-cta');
  await expect(finalCta.locator('blockquote')).not.toHaveAttribute('cite');
  await expect(finalCta.getByRole('link', { name: 'Choose your grade' })).toHaveAttribute(
    'href',
    '/#grades',
  );
  await expect(finalCta.getByRole('link', { name: 'Watch a free lesson' })).toHaveAttribute(
    'href',
    '/courses',
  );
});

test('home section shortcuts expose every public section', async ({ page }) => {
  await page.goto('/');

  const shortcuts = page.getByRole('navigation', { name: 'Home page sections' });
  const links = shortcuts.getByRole('link');
  await expect(links).toHaveCount(7);
  await expect(shortcuts.getByRole('link', { name: 'Choose grade' })).toHaveAttribute(
    'href',
    '/#grades',
  );

  await shortcuts.getByRole('link', { name: 'How you learn' }).click();
  await expect(page).toHaveURL(/#journey$/);
  await expect(page.locator('#journey')).toBeInViewport();
});

test('home keeps the hero and course choices focused', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('.hero-stats')).toHaveCount(0);
  await expect(page.locator('.floating-card')).toHaveCount(0);
  await expect(page.locator('.academic-experience')).toHaveCount(0);
  await expect(page.locator('.featured-course-meta')).toHaveCount(0);
});

test('language switch applies persistent Arabic RTL layout', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(
    page.getByRole('heading', { name: /نتعلم اليوم.*لنصنع تقنيات المستقبل/ }),
  ).toBeVisible();

  const journeyHeader = page.locator('.home-proof-panel .home-section-intro');
  await expect(journeyHeader).toHaveCSS('text-align', 'right');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('button', { name: 'EN', exact: true })).toBeVisible();
});

test('keyboard users can skip navigation and focus main content', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: /Skip to content/i });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});
