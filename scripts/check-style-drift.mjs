import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const root = fileURLToPath(new globalThis.URL('../src/styles', import.meta.url));
const allowedFiles = new Set(['tokens.css']);
const colorPattern = /(?<![-\w])(?:#[0-9a-fA-F]{3,8}|rgba?\(|rgb\()/;
const largeRadiusPattern = /border-radius:\s*(?:1[3-9]|[2-9][0-9])px/;
const negativeTrackingPattern = /letter-spacing:\s*-/;
const findings = [];
const counts = new Map();

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!path.endsWith('.css')) continue;
    inspect(path);
  }
}

function inspect(path) {
  const filename = relative(root, path);
  if (allowedFiles.has(filename)) return;

  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('--')) return;
      if (colorPattern.test(line) || largeRadiusPattern.test(line) || negativeTrackingPattern.test(line)) {
        findings.push(`${filename}:${index + 1}: ${trimmed}`);
        counts.set(filename, (counts.get(filename) || 0) + 1);
      }
    });
}

walk(root);

if (findings.length === 0) {
  console.log('No style drift findings.');
  process.exit(0);
}

console.log(`Style drift inventory: ${findings.length} findings.`);
console.log('Top files:');
console.log(
  [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([filename, count]) => `${filename}: ${count}`)
    .join('\n'),
);
console.log('\nSample findings:');
console.log(findings.slice(0, 80).join('\n'));
if (findings.length > 80) {
  console.log(`...and ${findings.length - 80} more.`);
}
