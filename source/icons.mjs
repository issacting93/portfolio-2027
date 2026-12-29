// Draws the raster icons in public/ from public/icon.svg.   node icons.mjs   (needs Playwright)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = (f) => new URL(`./public/${f}`, import.meta.url);
const svg = readFileSync(out('icon.svg'), 'utf8'),
  src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const browser = await chromium.launch(),
  page = await browser.newPage();
// size: the square in px; scale: how much of it the mark takes; ground: behind the mark (none: clear)
async function png(size, scale = 1, ground) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${ground || 'transparent'}"><img src="${src}" width="${size * scale}" height="${size * scale}">`,
  );
  await page.locator('img').evaluate((i) => i.decode());
  return page.screenshot({ omitBackground: !ground });
}

// iOS and maskable icons must be opaque, with the mark inside the part that is never cut off
for (const [f, ...a] of [
  ['apple-touch-icon.png', 180, 0.86, '#eeefef'],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['icon-maskable-512.png', 512, 0.78, '#eeefef'],
])
  writeFileSync(out(f), await png(...a));

// favicon.ico: a short table of contents, then one PNG per size
const sizes = [16, 32, 48],
  images = [];
for (const s of sizes) images.push(await png(s));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let at = head.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(s, e);
  head.writeUInt8(s, e + 1);
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(images[i].length, e + 8);
  head.writeUInt32LE(at, e + 12);
  at += images[i].length;
});
writeFileSync(out('favicon.ico'), Buffer.concat([head, ...images]));
await browser.close();
console.log('public/: icons drawn');
