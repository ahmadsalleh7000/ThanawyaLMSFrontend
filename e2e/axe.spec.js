import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// WCAG 2.2 AA automated pass over representative routes, in both languages and both themes.
// Only serious and critical violations fail the build; the full list is attached to the report.
const routes = {
  public: [
    '/',
    '/courses',
    '/courses/python-1',
    '/learning-paths',
    '/subscriptions',
    '/login',
    '/register',
    '/faq',
    '/contact',
    '/certificates/verify',
    '/missing-page',
  ],
  student: [
    '/dashboard',
    '/my-courses',
    '/course-player/python-1',
    '/course-assessment/python-1',
    '/my-assessments',
    '/payment-history',
    '/checkout/web-1',
    '/profile',
    '/notifications',
    '/certificate/python-1',
  ],
  parent: ['/parent-dashboard'],
};
const configs = [
  { language: 'ar', theme: 'light', width: 390 },
  { language: 'en', theme: 'dark', width: 1280 },
];

for (const { language, theme, width } of configs) {
  for (const [role, paths] of Object.entries(routes)) {
    test(`axe ${role} routes · ${language} ${theme} ${width}px`, async ({ page }, testInfo) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 900 });
      // Judge settled pages: entrance animations would otherwise be caught half-faded.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(
        ({ selectedLanguage, selectedTheme, selectedRole }) => {
          localStorage.setItem('language', selectedLanguage);
          localStorage.setItem('theme', selectedTheme);
          if (selectedRole === 'public') localStorage.removeItem('lms_demo_user');
          else
            localStorage.setItem(
              'lms_demo_user',
              JSON.stringify({
                name: 'Axe Auditor',
                email: 'axe@example.test',
                role: selectedRole,
              }),
            );
          // Keep the first-run tour out of the page under test.
          localStorage.setItem('lms_student_tour_v1_axe@example.test', 'completed');
        },
        { selectedLanguage: language, selectedTheme: theme, selectedRole: role },
      );
      const failures = [];
      for (const path of paths) {
        await page.goto(path);
        await expect(page.locator('#main-content')).toBeVisible();
        await page.waitForTimeout(600);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          // The hero's faint code ticker is pure decoration (aria-hidden), exempt under WCAG 1.4.3.
          .exclude('.student-tour-scrim, .student-tour-panel, .hero-code-transition')
          .analyze();
        const serious = results.violations.filter((v) =>
          ['serious', 'critical'].includes(v.impact),
        );
        for (const violation of serious) {
          failures.push(
            `${path}: ${violation.id} (${violation.impact}) × ${violation.nodes.length} — ${violation.nodes
              .slice(0, 3)
              .map((node) => node.target.join(' '))
              .join(' | ')}`,
          );
        }
      }
      await testInfo.attach('axe-serious.txt', { body: failures.join('\n') || 'none' });
      expect(failures).toEqual([]);
    });
  }
}
