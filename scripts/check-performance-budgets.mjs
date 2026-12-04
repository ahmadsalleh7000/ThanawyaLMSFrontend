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
const heroBytes = (await stat('public/images/main-hero-image.webp')).size;

// Total figures include every lazy route and are guarded mainly against accidental asset duplication.
// Initial bundles are the user-facing navigation budgets and intentionally remain much tighter.
// The September 2026 deployment baseline removes the heavy react-select and react-datepicker paths
// while preserving the visual-stable global stylesheet order. Limits keep narrow regression headroom.
// December 2026 re-baseline (owner approved): the assessment hub, guided tour, offline resources,
// teaching area and redesign grew the all-chunks totals; limits are today's size + ~3%.
assertBudget('All lazy and initial JavaScript', javascriptBytes, 1080);
assertBudget('All compressed JavaScript', javascriptGzipBytes, 358);
assertBudget('Initial JavaScript', entryJavascriptGzipBytes, 150);
assertBudget('All lazy and initial CSS', cssBytes, 920);
assertBudget('All compressed CSS', cssGzipBytes, 171);
// December 2026: the hand-drawn doodle layer is global by design and the remaining global sheets
// are order-sensitive (moving home sheets out shifted the page). 64.2 KB → 58.8 KB after splitting
// page art CSS per route; 60 KB keeps that gain protected.
assertBudget('Initial CSS', entryCssGzipBytes, 60);
assertBudget('Hero image', heroBytes, 250);
