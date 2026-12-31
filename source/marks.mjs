// Writes js/marks.js from Zac's Halo icon set:   node source/marks.mjs <the unzipped halo-icons-improved.zip>
// The set draws every icon twice: with a double ring, and simpler for small sizes. Both are kept.
import { readFileSync, writeFileSync } from 'node:fs';
const from = process.argv[2],
  PROJECT = { CC4: 'cc4-rework', IOI: 'industry-insights', EMB: 'ember', FUI: 'fui-library', FRG: 'forge', BIK: 'bike-garage' },
  KEY = { close: 'close', previous: 'previous', next: 'next', out: 'external-link' };
const paths = (dir, name) => (readFileSync(`${from}/${dir}/${name}.svg`, 'utf8').match(/<path [^>]*>/g) || []).join('');
/** The drawing without its rings: every outline that comes no nearer to the rim than the rings do. */
const inside = (svg) =>
  svg.replace(/ d="([^"]+)"/g, (_, d) => {
    const keep = d.split(/(?=M)/).filter((s) => {
      const end = [...s.matchAll(/[ML]([-\d.]+) ([-\d.]+)|A[-\d.]+ [-\d.]+ [-\d.]+ [01] [01] ([-\d.]+) ([-\d.]+)/g)].map((m) => Math.hypot((m[1] ?? m[3]) - 12, (m[2] ?? m[4]) - 12));
      return Math.max(...end) < 9.9 && !(Math.min(...end) > 8.3 && end.length > 6);
    });
    return ` d="${keep.join('')}"`;
  }).replace(/<path d=""[^>]*>/g, '');
const table = (names, f) => Object.entries(names).map(([k, n]) => `  ${k}: ${f(n)},`).join('\n');
const pair = (n) => `['${paths('svg', n)}', '${paths('svg-small', n)}']`;
writeFileSync(
  new URL('./js/marks.js', import.meta.url),
  `// Zac's Halo icons (24 by 24 grid), one colour: that of the text around them. Written by marks.mjs: change it there.
// Each has two drawings: the full one, and the set's simpler one for small sizes. The keys of the page are always small.
const PROJECT = {
${table(PROJECT, pair)}
};
const KEY = {
${table(KEY, (n) => `'${paths('svg-small', n)}'`)}
};
/** The project icons without their ring, for the round lenses of the dial and the ball (faces.mjs). */
const BARE = {
${table(PROJECT, (n) => `'${inside(paths('svg-small', n))}'`)}
};
const draw = (cls, d) => \`<svg class="\${cls}" viewBox="0 0 24 24" aria-hidden="true">\${d}</svg>\`;
export const glyph = (code) => BARE[code];
/** The icon of a project, or nothing for a project without one. \`small\`: under 30 px. */
export const mark = (code, small) => (PROJECT[code] ? draw('mark', PROJECT[code][+!!small]) : '');
/** A key of the page itself: close, previous, next, or out (a link that leaves the site). */
export const key = (name) => draw('key', KEY[name]);
`,
);
