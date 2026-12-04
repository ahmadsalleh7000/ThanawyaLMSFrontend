import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    localStorage.setItem('language', 'en');
    window.__homeMotionCalls = [];
    const nativeAnimate = window.Element.prototype.animate;
    window.Element.prototype.animate = function (keyframes, options) {
      const animation = nativeAnimate.call(this, keyframes, options);
      window.__homeMotionCalls.push({
        id: this.id,
        className: this.getAttribute('class') || '',
        keyframes: animation.effect.getKeyframes(),
        duration: options.duration,
      });
      return animation;
    };
  });
});

test('coordinates hero entrances and a finite illustration float', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'enabled');
  await expect
    .poll(() =>
      page.evaluate(() => window.__homeMotionCalls.some((call) => call.id === 'home-hero-title')),
    )
    .toBe(true);
  const float = await page.evaluate(() =>
    window.__homeMotionCalls.find((call) => call.className === 'home-hero-artwork'),
  );
  expect(float.duration).toBe(4000);
  expect(float.keyframes.at(-1).transform).toBe('translateY(0px)');
  await expect(page.locator('#home .button-primary')).toBeVisible();
  expect(errors).toEqual([]);
});

test('reveals cards on scroll and lifts them on hover without moving the layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const card = page.locator('.grade-card').first();
  await expect(card).toHaveAttribute('data-home-reveal', '');
  expect(
    await page.evaluate(() =>
      window.__homeMotionCalls.some((call) => call.className.includes('grade-card-blue')),
    ),
  ).toBe(false);
  await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.__homeMotionCalls.some(
          (call) =>
            call.className.includes('grade-card-blue') &&
            call.keyframes.some((frame) => 'opacity' in frame),
        ),
      ),
    )
    .toBe(true);
  const height = await card.evaluate((element) => element.offsetHeight);
  await expect(card).toHaveCSS('opacity', '1');
  await card.hover();
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).translate))
    .toBe('0px -5px');
  expect(await card.evaluate((element) => element.offsetHeight)).toBe(height);
  await page.mouse.move(0, 0);
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).translate))
    .toBe('0px');
});

test('enhances course cards inserted by grade filters and preserves navigation', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const section = page.locator('.featured-courses-section');
  await section.getByRole('button', { name: 'First Secondary', exact: true }).click();
  await expect(section.locator('.featured-course-card')).toHaveCount(1);
  await section.getByRole('button', { name: 'Second Secondary', exact: true }).click();
  const card = section.locator('.featured-course-card');
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute('data-home-hover', '');
  await expect(card).toHaveAttribute('data-home-reveal', '');
  const home = await page.locator('.home-page').elementHandle();
  // The hero's second action opens a free lesson (or the catalog when none is available).
  await page.locator('#home .hero-catalog-action').click();
  await expect(page).toHaveURL(/\/(course-preview\/[\w-]+|courses)$/);
  await expect(page.locator('.home-page')).toHaveCount(0);
  expect(
    await home.evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter(
            (animation) =>
              !(animation instanceof window.CSSAnimation) &&
              !(animation instanceof window.CSSTransition),
          ).length,
    ),
  ).toBe(0);
  expect(errors).toEqual([]);
});

test('skips Motion effects for reduced motion and keeps the whole page readable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'reduced');
  await page.locator('.grade-card').first().scrollIntoViewIfNeeded();
  await expect(page.locator('.grade-card').first()).toBeVisible();
  expect(await page.evaluate(() => window.__homeMotionCalls)).toEqual([]);
});

test('cancels running effects immediately when reduced motion is enabled', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'enabled');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'reduced');
  await expect(page.locator('#home-hero-title')).toHaveCSS('opacity', '1');
  await expect(page.locator('.home-hero-artwork')).toHaveCSS('transform', 'none');
  const animations = await page
    .locator('.home-page')
    .evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter(
            (animation) =>
              !(animation instanceof window.CSSAnimation) &&
              !(animation instanceof window.CSSTransition),
          ).length,
    );
  expect(animations).toBe(0);
});

test('keeps navigation and content usable without the Web Animations API', async ({ page }) => {
  await page.addInitScript(() => delete window.Element.prototype.animate);
  await page.goto('/');
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'static');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // The hero's second action opens a free lesson (or the catalog when none is available).
  await page.locator('#home .hero-catalog-action').click();
  await expect(page).toHaveURL(/\/(course-preview\/[\w-]+|courses)$/);
});

test('pauses active effects while the page is hidden and resumes them on return', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.home-page')).toHaveAttribute('data-home-motion', 'enabled');
  const states = await page.locator('.home-hero-artwork').evaluate((element) => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new window.Event('visibilitychange'));
    const paused = element.getAnimations().map((animation) => animation.playState);
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new window.Event('visibilitychange'));
    const resumed = element.getAnimations().map((animation) => animation.playState);
    delete document.hidden;
    return { paused, resumed };
  });
  expect(states.paused).toEqual(['paused']);
  expect(states.resumed).toEqual(['running']);
});
