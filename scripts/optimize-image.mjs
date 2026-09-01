import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const [inputPath, outputPath, requestedWidth = '960'] = process.argv.slice(2);

if (!inputPath || !outputPath) {
  throw new Error('Usage: node scripts/optimize-image.mjs <input> <output> [max-width]');
}

const source = await readFile(inputPath);
const sourceUrl = `data:image/png;base64,${source.toString('base64')}`;
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  headless: true,
});

try {
  const page = await browser.newPage();
  const encoded = await page.evaluate(
    async ({ url, maxWidth }) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, maxWidth / image.naturalWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/webp', 0.82).split(',')[1];
    },
    { url: sourceUrl, maxWidth: Number(requestedWidth) },
  );
  await writeFile(outputPath, Buffer.from(encoded, 'base64'));
} finally {
  await browser.close();
}
