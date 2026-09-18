import { test, expect } from '@playwright/test';

const publicRoutes = [
  '/',
  '/courses',
  '/courses/python-1',
  '/course-preview/python-1',
  '/course-reviews/python-1',
  '/login',
  '/register',
  '/faq',
  '/contact',
  '/about',
  '/terms',
  '/privacy',
];

test('public LMS screens render within the shared design system', async ({ page }) => {
  for (const route of publicRoutes) {
    await page.goto(route);
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('Request failed with status code');
  }
});

test('hero course action opens the course catalog', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Explore courses/i }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(page.getByRole('heading', { name: /All Courses/i })).toBeVisible();
});

test('public home communicates the Egyptian secondary academy purpose', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Ahmed Programming Academy').first()).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /Learn programming.*Succeed with confidence/i }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Choose your grade', exact: true }).first(),
  ).toHaveAttribute('href', '/#grades');
  await expect(
    page.getByLabel('Understand the idea. Write the code. Test with confidence'),
  ).toBeVisible();
  const heroImage = page.locator('.hero-learning-image img');
  await expect(heroImage).toHaveAttribute('src', '/images/academy-learning-visual.webp');
  await expect.poll(() => heroImage.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  const learningJourney = page.locator('#journey');
  await expect(learningJourney).toBeVisible();
  await expect(learningJourney.locator('.technology-pill')).toHaveCount(4);
  await page
    .getByRole('navigation', { name: 'Home page sections' })
    .getByRole('link', { name: 'Choose grade' })
    .click();
  await expect(page).toHaveURL(/\/#grades$/);
  await expect(page.locator('#grades')).toBeInViewport();
});

test('why Ahmed Academy explains its value with catalog-backed evidence', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', {
    name: /Clear teaching\. Real practice\. Visible progress/i,
  });
  await expect(section).toBeVisible();
  await expect(section.getByText('Calculated from current program records')).toBeVisible();
  await expect(section.locator('.why-trust-bar dl > div')).toHaveCount(4);
  await expect(section.getByText(/From explanation to a correct answer/i)).toHaveCount(0);
  await expect(section.getByRole('link', { name: /Preview a real lesson/i })).toHaveAttribute(
    'href',
    '/course-preview/python-1',
  );
});

test('home gives students and parents distinct paths under one audience heading', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /Clarity for students and parents/i });

  await expect(section).toBeVisible();
  await expect(section.getByText('For students', { exact: true })).toBeVisible();
  await expect(section.getByText('For parents', { exact: true })).toBeVisible();
  await expect(section.getByRole('link', { name: /Start learning/i })).toHaveAttribute(
    'href',
    '/register',
  );
  await expect(section.getByRole('link', { name: /Create parent account/i })).toHaveAttribute(
    'href',
    '/register',
  );
});

test('grade selection preserves the academic stage in the catalog', async ({ page }) => {
  await page.goto('/');
  const section = page.getByRole('region', { name: /Choose your grade\. Start your journey/i });
  const gradeCard = section.getByRole('article').filter({ hasText: 'First Secondary' });
  await expect(gradeCard.getByText(/Programming and AI subject support/i)).toBeVisible();
  await gradeCard.getByRole('link', { name: /Explore grade programs/i }).click();
  await expect(page).toHaveURL(/\/courses\?grade=grade-1$/);
  await expect(page.getByRole('radio', { name: 'First Secondary' })).toBeChecked();
});

test('featured courses support focused discovery and an explicit course action', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.getByRole('region', {
    name: /Find the right program/i,
  });
  await expect(section.getByRole('heading', { name: /Find the right program/i })).toBeVisible();
  await expect(section.locator('.featured-course-card')).toHaveCount(2);
  await section.getByRole('button', { name: 'First Secondary', exact: true }).click();
  await expect(section.locator('.featured-course-card')).toHaveCount(1);
  await expect(section.getByRole('link', { name: /View free course/i })).toHaveAttribute(
    'href',
    '/courses/python-1',
  );
  await section.getByRole('button', { name: /All selected programs/i }).click();
  await expect(section.locator('.featured-course-card')).toHaveCount(2);
});

test('student and parent screens render after authentication', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'UI Tester', email: 'ui@example.com', role: 'student' }),
    ),
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: /Welcome back, UI Tester/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Continue where you left off/i })).toBeVisible();
  for (const route of [
    '/dashboard',
    '/my-courses',
    '/course-player/python-1',
    '/student-progress/python-1',
    '/wishlist',
    '/notifications',
    '/profile',
    '/payment-history',
  ]) {
    await page.goto(route);
    await expect(page.locator('#main-content')).toBeVisible();
  }

  await page.evaluate(() =>
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Parent Tester', email: 'parent@example.com', role: 'parent' }),
    ),
  );
  await page.reload();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Welcome back, Parent Tester/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Linked Students/i })).toBeVisible();
  for (const route of ['/parent-dashboard', '/parent-dashboard/stu-1']) {
    await page.goto(route);
    await expect(page.locator('#main-content')).toBeVisible();
  }
});

test('home page has no horizontal overflow across baseline viewports', async ({ page }) => {
  for (const width of [1440, 1024, 768, 430, 390]) {
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
    await page.goto('/');
    const sizes = await page
      .locator('html')
      .evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
    expect(sizes.scroll, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(sizes.client + 1);
  }
});

test('footer stays compact, centered, and direction-aware across target viewports', async ({
  page,
}) => {
  for (const language of ['ar', 'en']) {
    await page.goto('/');
    await page.evaluate((selected) => localStorage.setItem('language', selected), language);
    for (const width of [375, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.reload();
      const footer = page.locator('footer.footer:not(.footer-compact)');
      await expect(footer).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
      const metrics = await footer.evaluate((element) => {
        const grid = element.querySelector('.footer-grid');
        return {
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          footerHeight: element.getBoundingClientRect().height,
          gridWidth: grid.getBoundingClientRect().width,
        };
      });
      expect(metrics.pageOverflow, `${language} overflow at ${width}px`).toBeLessThanOrEqual(1);
      expect(metrics.gridWidth, `${language} footer width at ${width}px`).toBeLessThanOrEqual(1201);
      expect(metrics.footerHeight, `${language} footer height at ${width}px`).toBeLessThan(
        width < 700 ? 540 : 390,
      );
    }
  }
});
