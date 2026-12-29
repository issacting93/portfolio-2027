// Draws Zac's icon of each selected project into the round pictures of the dial, media/face/.   node source/faces.mjs   (needs Playwright)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { mark } from './js/marks.js';
const { chromium } = createRequire(import.meta.url)('playwright');

const svg = (code) => {
  return mark(code)
    .replace('<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">', '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-3.5 -3.5 31 31" color="#f6f7f8" fill="currentColor"><rect x="-5" y="-5" width="34" height="34" fill="#0a0c10"/>');
};

const out = new URL('./media/face/', import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage();
for (const code of ['CC4', 'IOI', 'EMB', 'FUI', 'BIK', 'FRG']) {
  const url = await page.evaluate(async (s) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.92);
  }, svg(code));
  writeFileSync(new URL(`${code.toLowerCase()}.webp`, out), Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
