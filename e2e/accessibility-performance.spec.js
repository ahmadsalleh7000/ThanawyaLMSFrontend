import { expect, test } from '@playwright/test';

test('home has coherent semantics and accessible controls', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#main-content')).toHaveCount(1);
  await expect(page.locator('main')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveCount(1);

  const audit = await page.evaluate(() => {
    const visible = (element) => {
      const style = getComputedStyle(element);
      return (
        style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length
      );
    };
    const controls = [
      ...document.querySelectorAll('a[href], button, input, select, textarea'),
    ].filter(visible);
    const unnamedControls = controls.filter((element) => {
      const labelledBy = element.getAttribute('aria-labelledby');
      const labelledText = labelledBy
        ? labelledBy
            .split(' ')
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
        : '';
      return !(
        element.getAttribute('aria-label') ||
        labelledText.trim() ||
        element.textContent.trim() ||
        element.getAttribute('title') ||
        element.getAttribute('placeholder')
      );
    }).length;
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const headingLevels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((heading) =>
      Number(heading.tagName.slice(1)),
    );
    return {
      unnamedControls,
      imagesWithoutAlt: document.querySelectorAll('img:not([alt])').length,
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      headingSkips: headingLevels.filter(
        (level, index) => index > 0 && level > headingLevels[index - 1] + 1,
      ),
      undersizedTargets: controls
        .map((element) => element.getBoundingClientRect())
        .map((box, index) => ({
          box,
          label: controls[index].textContent.trim() || controls[index].getAttribute('aria-label'),
        }))
        .filter(({ box }) => box.width < 24 || box.height < 24)
        .map(({ box, label }) => ({
          label,
          width: Math.round(box.width),
          height: Math.round(box.height),
        })),
    };
  });

  expect(audit).toEqual({
    unnamedControls: 0,
    imagesWithoutAlt: 0,
    duplicateIds: [],
    headingSkips: [],
    undersizedTargets: [],
  });
});

test('home exposes keyboard focus and respects reduced motion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.keyboard.press('Tab');
  const focusedControl = page.locator(
    'a:focus, button:focus, input:focus, select:focus, textarea:focus, [tabindex]:focus',
  );
  await expect(focusedControl).toHaveCount(1);
  const focusStyle = await focusedControl.evaluate((element) => {
    const style = getComputedStyle(element);
    return { type: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
  });
  expect(focusStyle.type).not.toBe('none');
  expect(focusStyle.width).toBeGreaterThanOrEqual(2);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.learning-hero-preview')).toBeVisible();
  const motionDurations = await page
    .locator(
      '.learning-hero-content, .learning-hero-illustration, .home-hero-edge-art *, .grade-lottie *',
    )
    .evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        const toSeconds = (duration) => {
          const value = Number.parseFloat(duration);
          return duration.trim().endsWith('ms') ? value / 1000 : value;
        };
        return Math.max(
          ...style.animationDuration.split(',').map(toSeconds),
          ...style.transitionDuration.split(',').map(toSeconds),
        );
      }),
    );
  expect(Math.max(...motionDurations)).toBeLessThanOrEqual(0.001);
});

test('home keeps decorative motion within responsive density limits', async ({ page }) => {
  for (const [width, limit] of [
    [390, 8],
    [1440, 11],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.learning-hero-preview')).toBeVisible();
    // A ceiling, not an exact count: fewer decorative animations is always acceptable.
    const visible = page.locator('.grade-lottie:visible');
    await expect(visible.first()).toBeVisible();
    expect(await visible.count()).toBeLessThanOrEqual(limit);
  }
});

test('home stays within runtime image and layout-stability budgets', async ({ page }) => {
  const runtimeErrors = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  await page.addInitScript(() => {
    window.__layoutShiftScore = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__layoutShiftScore += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/');
  await page.locator('.learning-hero-preview').evaluate((image) => image.decode());
  await page.waitForTimeout(400);
  const metrics = await page.evaluate(() => {
    const resource = performance
      .getEntriesByType('resource')
      .find((entry) => entry.name.endsWith('/images/main-hero-image.webp'));
    const imageBytes = resource ? resource.transferSize || resource.encodedBodySize : 0;
    return { imageBytes, cls: window.__layoutShiftScore ?? 0 };
  });
  expect(runtimeErrors).toEqual([]);
  expect(metrics.imageBytes).toBeGreaterThan(0);
  expect(metrics.imageBytes).toBeLessThan(250 * 1024);
  expect(metrics.cls).toBeLessThan(0.1);
});
