import { expect, test } from '@playwright/test';

const audit = async (page) =>
  page.evaluate(() => {
    const visible = (element) => {
      const style = getComputedStyle(element);
      return (
        style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length
      );
    };
    const controls = [...document.querySelectorAll('a[href],button,input,select,textarea')].filter(
      visible,
    );
    const name = (element) => {
      const labelledBy = element.getAttribute('aria-labelledby');
      const referenced = labelledBy
        ?.split(' ')
        .map((id) => document.getElementById(id)?.textContent || '')
        .join(' ');
      return (
        element.getAttribute('aria-label') ||
        referenced ||
        element.textContent ||
        element.getAttribute('placeholder') ||
        element.getAttribute('title') ||
        ''
      );
    };
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    return {
      mainCount: document.querySelectorAll('main').length,
      nestedMainCount: document.querySelectorAll('main main').length,
      unnamedControls: controls.filter((element) => !name(element).trim()).length,
      missingAlt: document.querySelectorAll('img:not([alt])').length,
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

const setIdentity = async (page, language, role = null) => {
  await page.addInitScript(
    ({ selectedLanguage, selectedRole }) => {
      localStorage.setItem('language', selectedLanguage);
      if (selectedRole)
        localStorage.setItem(
          'lms_demo_user',
          JSON.stringify({
            name: selectedRole === 'parent' ? 'Parent Tester' : 'Student Tester',
            email: `${selectedRole}@example.com`,
            role: selectedRole,
          }),
        );
    },
    { selectedLanguage: language, selectedRole: role },
  );
};

for (const language of ['en', 'ar']) {
  test(`public and student screens pass structural checks in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await setIdentity(page, language, 'student');
    for (const route of [
      '/',
      '/courses',
      '/dashboard',
      '/my-courses',
      '/course-player/python-1',
      '/student-progress/python-1',
      '/course-assessment/python-1',
      '/credentials',
      '/notifications',
    ]) {
      await page.goto(route);
      await expect(page.locator('#main-content')).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
      expect(await audit(page), route).toEqual({
        mainCount: 1,
        nestedMainCount: 0,
        unnamedControls: 0,
        missingAlt: 0,
        duplicateIds: [],
        overflow: expect.any(Number),
      });
      expect((await audit(page)).overflow, route).toBeLessThanOrEqual(8);
    }
  });

  test(`parent reports pass structural checks in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await setIdentity(page, language, 'parent');
    for (const route of ['/parent-dashboard', '/parent-dashboard/stu-1']) {
      await page.goto(route);
      await expect(page.locator('#main-content')).toBeVisible();
      await expect(page.locator('main')).toHaveCount(1);
      expect(await audit(page), route).toEqual({
        mainCount: 1,
        nestedMainCount: 0,
        unnamedControls: 0,
        missingAlt: 0,
        duplicateIds: [],
        overflow: expect.any(Number),
      });
      expect((await audit(page)).overflow, route).toBeLessThanOrEqual(8);
    }
  });
}
