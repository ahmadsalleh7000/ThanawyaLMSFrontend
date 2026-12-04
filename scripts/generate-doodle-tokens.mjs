// Prints the --doodle-* CSS tokens used in src/styles/tokens.css.
// Doodles are stroke-only SVGs used as CSS masks, so one shape can take any brand colour.
// Run: node scripts/generate-doodle-tokens.mjs  and paste the output into tokens.css.
const shapes = {
  star: [
    '0 0 48 48',
    'M24 5l5.6 12.4 13.4 1.4-10 9.2 2.9 13.3L24 34.6l-11.9 6.7 2.9-13.3-10-9.2 13.4-1.4z',
  ],
  sparkle: [
    '0 0 48 48',
    'M24 4c1.2 12.6 6.4 18.6 20 20-13.6 1.4-18.8 7.4-20 20-1.2-12.6-6.4-18.6-20-20 13.6-1.4 18.8-7.4 20-20z',
  ],
  braces: [
    '0 0 48 48',
    'M17 6c-6 0-5 7-5 12 0 3-2 6-5 6 3 0 5 3 5 6 0 5-1 12 5 12M31 6c6 0 5 7 5 12 0 3 2 6 5 6-3 0-5 3-5 6 0 5 1 12-5 12',
  ],
  code: ['0 0 48 48', 'M15 13L5 24l10 11M33 13l10 11-10 11M28 8l-8 32'],
  pencil: ['0 0 48 48', 'M9 39l2.5-9.5L32 9l7 7-20.5 20.5zM28 13l7 7M11.5 29.5l7 7'],
  arrow: ['0 0 48 48', 'M5 36c6-18 19-25 34-19M39 17l-8-3M39 17l-3 8'],
  sigma: ['0 0 48 48', 'M35 9H13l13 15-13 15h22'],
  pi: ['0 0 48 48', 'M8 16c7-4 21-4 32-3M18 14c0 10-2 18-7 24M31 14c-1 10 0 18 5 23'],
  loop: ['0 0 48 48', 'M24 7c13 0 18 11 16 20-3 11-19 15-28 8C4 29 7 14 19 10c7-2 14 0 18 4'],
  bulb: [
    '0 0 48 48',
    'M18 33c0-5-6-8-6-15a12 12 0 0124 0c0 7-6 10-6 15zM19 38h10M21 43h6M24 1v3M7 9l2 2M41 9l-2 2',
  ],
  squiggle: ['0 0 120 16', 'M3 10C12 3 20 3 28 9s16 6 26-1 18-6 28 1 18 6 35-3'],
  wave: ['0 0 240 12', 'M0 6c20-6 40-6 60 0s40 6 60 0 40-6 60 0 40 6 60 0'],
};

for (const [name, [viewBox, d]] of Object.entries(shapes)) {
  // Line doodles stretch to their box; icon doodles keep their shape.
  const stretch = viewBox.startsWith('0 0 48') ? '' : " preserveAspectRatio='none'";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'${stretch} fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`;
  const encoded = svg.replaceAll('<', '%3C').replaceAll('>', '%3E').replaceAll('#', '%23');
  console.log(`  --doodle-${name}: url("data:image/svg+xml,${encoded}");`);
}
