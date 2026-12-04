import { expect, test } from '@playwright/test';

// The account menu must only offer pages the signed-in role can open; other links bounce.
const cases = {
  teacher: { exact: ['/teacher-dashboard', '/saved-reading'], bell: 0 },
  parent: {
    includes: ['/dashboard', '/parent-dashboard', '/profile'],
    excludes: ['/saved-lessons'],
    bell: 1,
  },
  student: { includes: ['/dashboard', '/saved-lessons', '/my-assessments', '/profile'], bell: 1 },
};

for (const [role, expected] of Object.entries(cases)) {
  test(`${role} account menu links only to reachable pages`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((selected) => {
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({ name: 'Menu User', email: 'menu@example.test', role: selected }),
      );
    }, role);
    await page.goto('/saved-reading');
    const menuLinks = page.locator('.nav-user-popover a');
    await expect(menuLinks.first()).toBeAttached();
    const hrefs = await menuLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')),
    );

    if (expected.exact) expect(hrefs).toEqual(expected.exact);
    if (expected.includes) expect(hrefs).toEqual(expect.arrayContaining(expected.includes));
    for (const href of expected.excludes || []) expect(hrefs).not.toContain(href);
    await expect(page.locator('.nav-account a[href="/notifications"]')).toHaveCount(expected.bell);
  });
}
