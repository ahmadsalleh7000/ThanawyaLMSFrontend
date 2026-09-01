import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
await page.setContent(
  `<style>*{box-sizing:border-box}body{margin:0;background:transparent}.icon{width:512px;height:512px}</style><div class="icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1677ff"/><stop offset="1" stop-color="#7657ff"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="#0b1739"/><path d="M148 174 70 256l78 82M364 174l78 82-78 82" fill="none" stroke="url(#g)" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/><path d="m294 135-76 242" stroke="#fff" stroke-width="38" stroke-linecap="round"/></svg></div>`,
);
await mkdir('public/icons', { recursive: true });
const icon = page.locator('.icon');
await icon.screenshot({ path: 'public/icons/icon-512.png', omitBackground: true });
await page.setViewportSize({ width: 192, height: 192 });
await page.evaluate(() => {
  document.querySelector('.icon').style.cssText = 'width:192px;height:192px';
});
await page.locator('.icon').screenshot({ path: 'public/icons/icon-192.png', omitBackground: true });
await page.setViewportSize({ width: 180, height: 180 });
await page.evaluate(() => {
  document.querySelector('.icon').style.cssText = 'width:180px;height:180px';
});
await page
  .locator('.icon')
  .screenshot({ path: 'public/icons/apple-touch-icon.png', omitBackground: true });
await page.setViewportSize({ width: 512, height: 512 });
await page.setContent(
  `<style>body{margin:0;background:#0b1739;display:grid;place-items:center;width:512px;height:512px}svg{width:350px;height:350px}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1677ff"/><stop offset="1" stop-color="#7657ff"/></linearGradient></defs><path d="M148 174 70 256l78 82M364 174l78 82-78 82" fill="none" stroke="url(#g)" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/><path d="m294 135-76 242" stroke="#fff" stroke-width="38" stroke-linecap="round"/></svg>`,
);
await page.screenshot({ path: 'public/icons/maskable-512.png' });
await browser.close();
console.log('Generated PWA icons.');
