import { expect, test } from '@playwright/test';

const viewports = [
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];

for (const language of ['en', 'ar']) {
  for (const theme of ['light', 'dark']) {
    test(`hero stays readable in ${language} ${theme}`, async ({ page }) => {
      await page.addInitScript(({ language, theme }) => {
        localStorage.setItem('language', language);
        localStorage.setItem('theme', theme);
      }, { language, theme });

      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await expect(page.locator('.learning-hero-preview')).toBeVisible();
        const headline = page.locator('#home-hero-title');
        await expect(headline.locator('.hero-title-lead')).toHaveText(language === 'ar' ? 'نتعلم اليوم..' : 'Learn Today.');
        await expect(headline.locator('.hero-title-accent')).toHaveText(language === 'ar' ? 'لنصنع تقنيات المستقبل' : 'Build the Future.');
        const layout = await page.evaluate(() => {
          const hero = document.querySelector('.learning-hero');
          const content = document.querySelector('.learning-hero-content');
          const visual = document.querySelector('.learning-hero-visual');
          const illustration = document.querySelector('.learning-hero-illustration');
          const heading = document.querySelector('#home-hero-title');
          const lead = heading.querySelector('.hero-title-lead');
          const accent = heading.querySelector('.hero-title-accent');
          const search = document.querySelector('.learning-hero-search');
          const rect = (element) => element.getBoundingClientRect();
          const lineCount = (element) => Math.round(
            element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight),
          );
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            headingLines: lineCount(lead) + lineCount(accent),
            headingOverflow: heading.scrollWidth > heading.clientWidth + 1,
            hero: rect(hero),
            content: rect(content),
            visual: rect(visual),
            search: rect(search),
            illustration: rect(illustration),
            imageLoaded: illustration.complete && illustration.naturalWidth === 960,
            direction: document.documentElement.dir,
            theme: document.documentElement.dataset.theme,
          };
        });

        expect(layout.overflow, `${width}px should not overflow`).toBe(false);
        expect(layout.headingOverflow, `${width}px heading should fit`).toBe(false);
        expect(layout.headingLines, `${width}px heading should use 2-3 lines`).toBeGreaterThanOrEqual(2);
        expect(layout.headingLines, `${width}px heading should use 2-3 lines`).toBeLessThanOrEqual(3);
        expect(layout.imageLoaded).toBe(true);
        expect(layout.illustration.width).toBeLessThanOrEqual(560);
        expect(layout.illustration.height).toBeLessThanOrEqual(width <= 600 ? 331 : 650);
        expect(layout.direction).toBe(language === 'ar' ? 'rtl' : 'ltr');
        expect(layout.theme).toBe(theme);
        if (width > 860) {
          expect(
            language === 'ar'
              ? layout.search.x > layout.visual.x
              : layout.search.x < layout.visual.x,
          ).toBe(true);
        } else {
          expect(layout.visual.y).toBeLessThan(layout.search.y);
        }
      }
    });
  }
}
