import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const siteUrl = (process.env.VITE_SITE_URL || 'https://ahmedlms.com').replace(/\/$/, '');
const pages = {
  courses: ['Courses', 'Explore practical programming courses and choose your learning path.'],
  bundles: [
    'Learning paths',
    'Explore connected course bundles with clear progression and better value.',
  ],
  subscriptions: ['Subscription plans', 'Compare current LMS plans, approved payment methods, and secure registration instructions.'],
  about: ['About us', 'Learn how Ahmed LMS helps Egyptian secondary students learn programming.'],
  faq: [
    'Frequently asked questions',
    'Answers about courses, enrollment, payments, and learning on Ahmed LMS.',
  ],
  contact: ['Contact us', 'Contact Ahmed LMS for learning and enrollment support.'],
  terms: ['Terms of service', 'Terms governing the use of Ahmed LMS.'],
  privacy: ['Privacy policy', 'How Ahmed LMS handles and protects personal information.'],
};
const source = await readFile('dist/index.html', 'utf8');

for (const [route, [title, description]] of Object.entries(pages)) {
  const canonical = `${siteUrl}/${route}`;
  let html = source
    .replace(/<title>.*?<\/title>/, `<title>${title} | Ahmed LMS</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?\s*>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*"\s*\/?\s*>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*"\s*\/?\s*>/,
      `<meta property="og:title" content="${title} | Ahmed LMS" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*"\s*\/?\s*>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace('</head>', `<meta property="og:url" content="${canonical}" /></head>`);
  const target = path.join('dist', route);
  await mkdir(target, { recursive: true });
  await writeFile(path.join(target, 'index.html'), html);
}

console.log(`Prerendered ${Object.keys(pages).length} stable public routes.`);
