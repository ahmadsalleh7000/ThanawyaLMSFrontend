import { expect, test } from '@playwright/test';

test.setTimeout(60_000);

const screenshotOptions = {
  animations: 'disabled',
  fullPage: true,
  timeout: 15_000,
  maxDiffPixels: 1_000,
};

const registrationOptions = {
  plans: [
    {
      id: 1,
      nameAr: 'اشتراك فصل دراسي',
      nameEn: 'Semester subscription',
      price: 750,
      currency: 'EGP',
    },
    {
      id: 2,
      nameAr: 'اشتراك عام دراسي',
      nameEn: 'Full-year subscription',
      price: 1400,
      currency: 'EGP',
    },
  ],
  paymentMethods: [{ code: 'instapay', label: 'InstaPay', destination: 'payments' }],
  reviewEtaHours: 24,
};

test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/registration-options', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: registrationOptions }),
    }),
  );
});

async function prepareStableCapture(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() =>
    Promise.all(
      [...document.images]
        .filter((image) => !image.complete || !image.naturalWidth)
        .map((image) => {
          // Below-the-fold lazy images never start loading on their own, so decode() would
          // wait forever; the full-page capture needs them, so load them now, with a cap.
          image.loading = 'eager';
          return Promise.race([
            image.decode().catch(() => undefined),
            new Promise((resolve) => setTimeout(resolve, 5000)),
          ]);
        }),
    ),
  );
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        caret-color: transparent !important;
        scroll-behavior: auto !important;
      }
    `,
  });
  await page.waitForTimeout(500);
  const publicHome = page.locator('.home-page');
  if (await publicHome.count()) {
    const homeHeight = await publicHome.evaluate((element) =>
      Math.ceil(element.getBoundingClientRect().height),
    );
    await page.addStyleTag({
      content: `.home-page { height: ${homeHeight}px !important; overflow: hidden !important; }`,
    });
  }
}

const publicScenarios = [
  { name: 'english-mobile', width: 390, height: 844, language: 'en' },
  { name: 'arabic-tablet', width: 768, height: 1024, language: 'ar' },
  { name: 'arabic-laptop', width: 1024, height: 900, language: 'ar' },
  { name: 'english-desktop', width: 1440, height: 1000, language: 'en' },
];

for (const scenario of publicScenarios) {
  test(`public home visual baseline: ${scenario.name}`, async ({ page }) => {
    await page.setViewportSize({ width: scenario.width, height: scenario.height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(
      (language) => localStorage.setItem('language', language),
      scenario.language,
    );
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await prepareStableCapture(page);
    await expect(page).toHaveScreenshot(`home-${scenario.name}.png`, screenshotOptions);
  });
}

for (const role of ['student', 'parent']) {
  test(`authenticated ${role} home visual baseline`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // The signed-in home shows today's date; a fixed clock keeps the baseline stable.
    await page.clock.setFixedTime(new Date('2026-12-05T10:00:00'));
    await page.addInitScript((userRole) => {
      localStorage.setItem('language', 'en');
      localStorage.setItem(
        'lms_demo_user',
        JSON.stringify({
          name: `${userRole[0].toUpperCase()}${userRole.slice(1)} Tester`,
          email: `${userRole}@example.com`,
          role: userRole,
        }),
      );
    }, role);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await prepareStableCapture(page);
    await expect(page).toHaveScreenshot(`home-${role}-desktop.png`, screenshotOptions);
  });
}
