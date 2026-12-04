import { expect, test } from '@playwright/test';

const widths = [320, 375, 768, 1024, 1440];
const studentRoutes = [
  '/dashboard',
  '/subscriptions',
  '/course-player/python-1',
  '/course-assessment/python-1',
  '/payment-history',
];
const publicRoutes = ['/login', '/register'];

async function setSession(page, role, language, theme) {
  await page.goto('/');
  await page.evaluate(
    ({ selectedRole, selectedLanguage, selectedTheme }) => {
      localStorage.setItem('language', selectedLanguage);
      localStorage.setItem('theme', selectedTheme);
      if (selectedRole) {
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({
            name: selectedRole === 'parent' ? 'Parent Auditor' : 'Student Auditor',
            email: `${selectedRole}.audit@example.com`,
            role: selectedRole,
          }),
        );
      } else {
        localStorage.removeItem('lms_demo_user');
      }
    },
    { selectedRole: role, selectedLanguage: language, selectedTheme: theme },
  );
}

async function auditPage(page, route, width, language) {
  await page.setViewportSize({ width, height: width <= 375 ? 760 : 900 });
  await page.goto(route);
  await expect(page.locator('#main-content')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');

  const audit = await page.evaluate(() => {
    const visible = (element) => {
      const style = getComputedStyle(element);
      return (
        style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length
      );
    };
    const controls = [...document.querySelectorAll('a[href], button, input, select, textarea')]
      .filter(visible)
      .filter((element) => !element.disabled && element.getAttribute('aria-hidden') !== 'true');
    const unnamedControls = controls
      .filter((element) => {
        const labelledBy = element.getAttribute('aria-labelledby');
        const labelledText = labelledBy
          ? labelledBy
              .split(' ')
              .map((id) => document.getElementById(id)?.textContent ?? '')
              .join(' ')
          : '';
        const labelText = [...(element.labels || [])]
          .map((label) => label.textContent || '')
          .join(' ');
        return !(
          element.getAttribute('aria-label')?.trim() ||
          labelledText.trim() ||
          labelText.trim() ||
          element.textContent?.trim() ||
          element.getAttribute('title')?.trim()
        );
      })
      .map((element) => element.outerHTML.slice(0, 180));
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);

    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      duplicateIds: [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))],
      imagesWithoutAlt: document.querySelectorAll('img:not([alt])').length,
      unnamedControls,
    };
  });

  expect(audit.overflow, `${route} overflow at ${width}px`).toBeLessThanOrEqual(1);
  expect(audit.duplicateIds, `${route} duplicate IDs`).toEqual([]);
  expect(audit.imagesWithoutAlt, `${route} images missing alt`).toBe(0);
  expect(audit.unnamedControls, `${route} unnamed controls`).toEqual([]);
}

test('critical LMS routes pass the responsive direction and semantics matrix', async ({ page }) => {
  test.setTimeout(180_000);
  for (const language of ['en', 'ar']) {
    await setSession(page, null, language, 'light');
    for (const route of publicRoutes) {
      for (const [index, width] of widths.entries()) {
        await page.evaluate(
          (theme) => localStorage.setItem('theme', theme),
          index % 2 ? 'dark' : 'light',
        );
        await auditPage(page, route, width, language);
      }
    }

    await setSession(page, 'student', language, 'light');
    for (const route of studentRoutes) {
      for (const [index, width] of widths.entries()) {
        await page.evaluate(
          (theme) => localStorage.setItem('theme', theme),
          index % 2 ? 'dark' : 'light',
        );
        await auditPage(page, route, width, language);
      }
    }

    await setSession(page, 'parent', language, 'light');
    for (const [index, width] of widths.entries()) {
      await page.evaluate(
        (theme) => localStorage.setItem('theme', theme),
        index % 2 ? 'dark' : 'light',
      );
      await auditPage(page, '/parent-dashboard', width, language);
    }
  }
});

test('critical route keyboard focus remains visible', async ({ page }) => {
  const checkFocus = async (route) => {
    await page.goto(route);
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
    // Registration deliberately lands focus on the current step heading. Wait
    // for that landing before testing the next keyboard-focusable control.
    if (route === '/register') await expect(page.locator('#registration-form-title')).toBeFocused();
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused, `${route} receives keyboard focus`).toHaveCount(1);
    const outline = await focused.evaluate((element) => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
    });
    expect(outline.style, `${route} focus outline`).not.toBe('none');
    expect(outline.width, `${route} focus outline width`).toBeGreaterThanOrEqual(2);
  };

  await setSession(page, null, 'en', 'dark');
  for (const route of publicRoutes) {
    await checkFocus(route);
  }

  await setSession(page, 'student', 'en', 'dark');
  for (const route of studentRoutes) {
    await checkFocus(route);
  }
});

test('shared theme text tokens meet the normal-text contrast threshold', async ({ page }) => {
  const contrastPairs = [
    ['--color-text-primary', '--color-surface'],
    ['--color-text-secondary', '--color-surface'],
    ['--color-text-muted', '--color-surface'],
  ];

  for (const theme of ['light', 'dark']) {
    await page.goto(`/login?theme=${theme}`);
    await page.evaluate((selectedTheme) => {
      document.documentElement.dataset.theme = selectedTheme;
    }, theme);

    const results = await page.evaluate((pairs) => {
      const parseColor = (value) => {
        const match = value.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i);
        if (!match) return null;
        const hex =
          match[1].length === 3 ? match[1].replace(/./g, (channel) => channel + channel) : match[1];
        return hex.match(/[\da-f]{2}/gi).map((channel) => Number.parseInt(channel, 16) / 255);
      };
      const relativeLuminance = (color) =>
        color
          .map((channel) =>
            channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
          )
          .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
      const styles = getComputedStyle(document.documentElement);

      return pairs.map(([foreground, background]) => {
        const foregroundColor = parseColor(styles.getPropertyValue(foreground));
        const backgroundColor = parseColor(styles.getPropertyValue(background));
        if (!foregroundColor || !backgroundColor) {
          return { foreground, background, ratio: null };
        }
        const foregroundLuminance = relativeLuminance(foregroundColor);
        const backgroundLuminance = relativeLuminance(backgroundColor);
        return {
          foreground,
          background,
          ratio:
            (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
            (Math.min(foregroundLuminance, backgroundLuminance) + 0.05),
        };
      });
    }, contrastPairs);

    for (const result of results) {
      expect(result.ratio, `${theme} ${result.foreground} on ${result.background}`).not.toBeNull();
      expect(
        result.ratio,
        `${theme} ${result.foreground} on ${result.background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
