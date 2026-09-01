import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const kilobytes = (bytes) => bytes / 1024;
const assertBudget = (label, bytes, limitKb) => {
  const actualKb = kilobytes(bytes);
  if (actualKb > limitKb) {
    throw new Error(`${label} is ${actualKb.toFixed(1)} KB; budget is ${limitKb} KB.`);
  }
  console.log(`${label}: ${actualKb.toFixed(1)} KB / ${limitKb} KB`);
};

const assetDirectory = 'dist/assets';
const assets = await readdir(assetDirectory);
const sizes = await Promise.all(
  assets.map(async (name) => {
    const path = join(assetDirectory, name);
    const contents = await readFile(path);
    return {
      name,
      bytes: (await stat(path)).size,
      gzipBytes: gzipSync(contents).byteLength,
    };
  }),
);
const javascriptBytes = sizes
  .filter(({ name }) => name.endsWith('.js'))
  .reduce((total, asset) => total + asset.bytes, 0);
const cssBytes = sizes
  .filter(({ name }) => name.endsWith('.css'))
  .reduce((total, asset) => total + asset.bytes, 0);
const javascriptGzipBytes = sizes
  .filter(({ name }) => name.endsWith('.js'))
  .reduce((total, asset) => total + asset.gzipBytes, 0);
const cssGzipBytes = sizes
  .filter(({ name }) => name.endsWith('.css'))
  .reduce((total, asset) => total + asset.gzipBytes, 0);
const entryJavascriptGzipBytes = sizes.find(({ name }) => /^index-.*\.js$/.test(name))?.gzipBytes;
const entryCssGzipBytes = sizes.find(({ name }) => /^index-.*\.css$/.test(name))?.gzipBytes;
const heroBytes = (await stat('public/images/academy-learning-visual.webp')).size;

// Total figures include every lazy route and are guarded mainly against accidental asset duplication.
// Initial bundles are the user-facing navigation budgets and intentionally remain much tighter.
// Family linking, onboarding, planning, communication preferences, commerce refinement, the richer
// lazy-loaded About and learning-path catalogues, and the shared accessible form/icon/notification
// primitives add route/runtime code. PWA assets are outside these budgets. The August 2026 baseline
// deliberately includes those reusable primitives; the limits retain only narrow regression headroom.
assertBudget('All lazy and initial JavaScript', javascriptBytes, 803);
assertBudget('All compressed JavaScript', javascriptGzipBytes, 270);
assertBudget('Initial JavaScript', entryJavascriptGzipBytes, 135);
assertBudget('All lazy and initial CSS', cssBytes, 333);
assertBudget('All compressed CSS', cssGzipBytes, 72);
assertBudget('Initial CSS', entryCssGzipBytes, 33);
assertBudget('Hero image', heroBytes, 250);
