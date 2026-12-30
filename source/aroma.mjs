// AROMA's diagram as a picture, for the places that take one (archives, the recorder, no 3D): node source/aroma.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { aroma, aromaCss } from './js/screens/aro.js';

const here = fileURLToPath(new URL('.', import.meta.url)),
  { chromium } = createRequire(import.meta.url)('playwright'),
  b = await chromium.launch(),
  p = await b.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 2 });
await p.setContent(`<style>@font-face{font-family:'JetBrains Mono';font-weight:100 800;src:url(data:font/woff2;base64,${readFileSync(`${here}fonts/jetbrains-mono.woff2`, 'base64')})}body{margin:0}${aromaCss}.roles ul{display:none}</style>${aroma}`);
await p.evaluate(() => document.fonts.ready);
const png = (await p.screenshot()).toString('base64'),
  webp = await p.evaluate(async (s) => {
    const i = Object.assign(new Image(), { src: `data:image/png;base64,${s}` });
    await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height });
    c.getContext('2d').drawImage(i, 0, 0);
    return c.toDataURL('image/webp', 0.9).split(',')[1];
  }, png);
writeFileSync(`${here}media/aro.webp`, Buffer.from(webp, 'base64'));
await b.close();
