// Writes js/letters.js, the outlines of the name that stands over the device (js/sign.js). Needs opentype.js and wawoff2:
//   node source/letters.mjs <a node_modules folder that holds both>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const dir = process.argv[2],
  need = createRequire(`${dir}/`),
  file = Buffer.from(await need(`${dir}/wawoff2`).decompress(readFileSync(new URL('./fonts/chakra-petch-300-normal.woff2', import.meta.url)))),
  font = need(`${dir}/opentype.js`).parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)),
  n = (v) => +v.toFixed(4),
  STEPS = 5; // straight pieces in a curve
let x = 0;
const letters = [];
for (const c of 'ISSAC TING') {
  const g = font.charToGlyph(c),
    loops = [];
  let at;
  for (const q of g.getPath(x, 0, 1).commands) {
    if (q.type === 'M') loops.push([]);
    if (q.type === 'Z') continue;
    if (q.type === 'Q') for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS, u = 1 - t;
      loops.at(-1).push([u * u * at[0] + 2 * u * t * q.x1 + t * t * q.x, u * u * at[1] + 2 * u * t * q.y1 + t * t * q.y]);
    }
    else if (q.type === 'C') throw new Error('a cubic curve: add it here');
    else loops.at(-1).push([q.x, q.y]);
    at = [q.x, q.y];
  }
  const width = (l) => Math.max(...l.map((p) => p[0])) - Math.min(...l.map((p) => p[0])),
    clean = (l) => l.filter(([a, b], i) => Math.hypot(a - l.at(i - 1)[0], b - l.at(i - 1)[1]) > 1e-4).map(([a, b]) => [n(a), n(-b)]);
  if (loops.length) letters.push(loops.sort((a, b) => width(b) - width(a)).map(clean)); // the outline first, then its holes
  x += g.advanceWidth / font.unitsPerEm + 0.035;
}
const all = letters.flat(2),
  left = Math.min(...all.map((p) => p[0])),
  right = Math.max(...all.map((p) => p[0]));
writeFileSync(new URL('./js/letters.js', import.meta.url), `// ISSAC TING in Chakra Petch (SIL Open Font License), 1 em = 1, from the baseline up. Written by letters.mjs: change it there.
export const LEFT = ${n(left)}, RIGHT = ${n(right)}, CAP = ${n(Math.max(...all.map((p) => p[1])))};
export const LETTERS = ${JSON.stringify(letters)};
`);
