import { test, expect } from '@playwright/test';

test('public home puts sign-up and prices first, then the reasons to trust it', async ({
  page,
}) => {
  await page.goto('/');

  const sections = [
    '.home-hero-section',
    '#subscription',
    '.grade-selection',
    '.featured-courses-section',
    '.why-ahmed',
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
  await expect(page.locator('.home-journey-section')).toHaveCount(0);
});

test('every main action on the public home leads to sign-up or a free lesson', async ({ page }) => {
  await page.route('**/api/auth/registration-options', (route) =>
    route.fulfill({
      json: {
        data: {
          plans: [
            {
              id: 1,
              period: 'semester',
              price: 750,
              currency: 'EGP',
              nameEn: 'Semester',
              nameAr: 'فصل',
            },
            { id: 2, period: 'year', price: 1300, currency: 'EGP', nameEn: 'Year', nameAr: 'عام' },
          ],
          paymentMethods: [{ code: 'instapay', label: 'InstaPay' }],
          reviewEtaHours: 24,
        },
      },
    }),
  );
  await page.goto('/');

  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Create account' }).first(),
  ).toHaveAttribute('href', '/register');

  const hero = page.locator('.home-hero-section');
  await expect(hero.getByRole('link', { name: 'Sign up & subscribe' })).toHaveAttribute(
    'href',
    '/register',
  );
  await expect(hero.getByRole('link', { name: 'Watch a free lesson' })).toHaveAttribute(
    'href',
    /^\/(course-preview\/[\w-]+|courses)$/,
  );
  await expect(hero.getByText(/Plans from .*per semester/)).toBeVisible();

  const plans = page.locator('#subscription').getByRole('link', { name: 'Subscribe now' });
  await expect(plans.first()).toHaveAttribute('href', /^\/register\?plan=\d+$/);

  const finalCta = page.locator('.home-cta');
  await expect(finalCta.locator('blockquote')).toHaveCount(0);
  await expect(finalCta.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(finalCta.getByRole('link', { name: 'Sign up & subscribe' })).toHaveAttribute(
    'href',
    '/register',
  );
});

test('home section shortcuts stay hidden without leaving an empty landmark', async ({ page }) => {
  // The header shortcuts were retired in 31e13880; sections are reached by scrolling.
  await page.goto('/');
  await expect(page.locator('#subscription')).toBeAttached();
  await expect(page.getByRole('navigation', { name: 'Home page sections' })).toHaveCount(0);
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

  // In Arabic the section heading lines up on the right ('start' is the right edge in RTL).
  const pricingAlign = await page
    .locator('#subscription .home-section-intro')
    .evaluate((element) => getComputedStyle(element).textAlign);
  expect(['right', 'start']).toContain(pricingAlign);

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
