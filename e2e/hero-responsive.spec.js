import { expect, test } from '@playwright/test';

const viewports = [
  [320, 844],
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
      await page.addInitScript(
        ({ language, theme }) => {
          localStorage.setItem('language', language);
          localStorage.setItem('theme', theme);
        },
        { language, theme },
      );

      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await expect(page.locator('.learning-hero-preview')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await page.locator('.learning-hero-preview').evaluate((image) => image.decode());
        const headline = page.locator('#home-hero-title');
        await expect(headline.locator('.hero-title-lead')).toHaveText(
          language === 'ar' ? 'نتعلم اليوم..' : 'Learn Today.',
        );
        await expect(headline.locator('.hero-title-accent')).toHaveText(
          language === 'ar' ? 'لنصنع تقنيات المستقبل' : 'Build the Future.',
        );
        const layout = await page.evaluate(() => {
          const hero = document.querySelector('.learning-hero');
          const content = document.querySelector('.learning-hero-content');
          const visual = document.querySelector('.learning-hero-visual');
          const illustration = document.querySelector('.learning-hero-illustration');
          const heading = document.querySelector('#home-hero-title');
          const lead = heading.querySelector('.hero-title-lead');
          const accent = heading.querySelector('.hero-title-accent');
          const search = document.querySelector('.learning-hero-search');
          const actions = document.querySelector('.learning-hero-actions');
          const copy = document.querySelector('.home-hero-copy');
          const caption = document.querySelector('.home-hero-caption');
          const rect = (element) => element.getBoundingClientRect();
          const lineCount = (element) =>
            Math.round(
              element.getBoundingClientRect().height /
                parseFloat(getComputedStyle(element).lineHeight),
            );
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            headingLines: lineCount(lead) + lineCount(accent),
            headingOverflow: heading.scrollWidth > heading.clientWidth + 1,
            hero: rect(hero),
            content: rect(content),
            visual: rect(visual),
            search: rect(search),
            actions: rect(actions),
            copy: rect(copy),
            columns: getComputedStyle(content).gridTemplateColumns.split(' ').map(parseFloat),
            caption: rect(caption),
            inputFontSize: parseFloat(getComputedStyle(search.querySelector('input')).fontSize),
            illustration: rect(illustration),
            imageLoaded: illustration.complete && illustration.naturalWidth === 960,
            direction: document.documentElement.dir,
            theme: document.documentElement.dataset.theme,
          };
        });

        expect(layout.overflow, `${width}px should not overflow`).toBe(false);
        expect(layout.headingOverflow, `${width}px heading should fit`).toBe(false);
        expect(
          layout.headingLines,
          `${width}px heading should use 2-3 lines`,
        ).toBeGreaterThanOrEqual(2);
        expect(layout.headingLines, `${width}px heading should use 2-3 lines`).toBeLessThanOrEqual(
          3,
        );
        expect(layout.imageLoaded).toBe(true);
        expect(layout.illustration.width).toBeLessThanOrEqual(560);
        expect(layout.illustration.height).toBeLessThanOrEqual(width <= 600 ? 441 : 650);
        expect(layout.direction).toBe(language === 'ar' ? 'rtl' : 'ltr');
        expect(layout.theme).toBe(theme);
        expect(layout.inputFontSize).toBeGreaterThanOrEqual(16);
        expect(layout.search.y).toBeGreaterThan(layout.content.bottom);
        expect(layout.caption.bottom).toBeLessThanOrEqual(layout.visual.bottom);
        expect(layout.caption.left).toBeGreaterThanOrEqual(layout.visual.left);
        expect(layout.caption.right).toBeLessThanOrEqual(layout.visual.right);
        expect(layout.caption.y).toBeLessThan(layout.illustration.bottom);
        if (width > 860) {
          const textRatio = layout.columns[0] / (layout.columns[0] + layout.columns[1]);
          expect(textRatio).toBeCloseTo(0.55, 2);
          expect(
            language === 'ar'
              ? layout.visual.right <= layout.copy.left
              : layout.copy.right <= layout.visual.left,
          ).toBe(true);
        } else {
          expect(layout.actions.bottom).toBeLessThanOrEqual(height);
          expect(layout.actions.bottom).toBeLessThan(layout.search.y);
          expect(layout.copy.bottom).toBeLessThan(layout.visual.y);
        }
      }
    });
  }
}
