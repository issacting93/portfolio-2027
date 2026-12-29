// node tests/pages.cjs : every case study at six widths. Words and pictures must not cover each other, and nothing may be wider than the page.
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const D = path.join(__dirname, '../dist'),
  TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = http.createServer((q, r) => {
  let f = path.join(D, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => {
    r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    r.end(e ? '' : b);
  });
});
const look = () => {
  const sheet = document.querySelector('#sheet'),
    bad = [],
    box = (e) => e.getBoundingClientRect(),
    W = document.documentElement.clientWidth;
  if (document.querySelector('#page').scrollWidth > W + 1) bad.push('page wider than the screen');
  for (const e of sheet.querySelectorAll('h1, .figures b')) {
    const words = document.createRange();
    words.selectNodeContents(e);
    if (box(words).right > box(e).right + 2) bad.push(`"${e.textContent}" is wider than its place`);
  }
  for (const part of sheet.querySelectorAll('.part')) {
    const name = part.querySelector('h2')?.textContent || 'part',
      items = [...part.children].filter((e) => box(e).height);
    items.forEach((a, i) => {
      if (a.matches('h2, .text') && box(a).width < Math.min(200, W * 0.6)) bad.push(`${name}: words squeezed to ${Math.round(box(a).width)}px`);
      for (const b of items.slice(i + 1)) {
        const [p, q] = [box(a), box(b)];
        if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) bad.push(`${name}: ${a.className || a.tagName} covers ${b.className || b.tagName}`);
      }
    });
  }
  return { bad, parts: sheet.querySelectorAll('.part').length };
};
server.listen(0, async () => {
  const codes = [...new Set(fs.readFileSync(path.join(__dirname, '../source/js/data.js'), 'utf8').match(/code: '\w+'/g).map((c) => c.slice(7, -1).toLowerCase()))],
    browser = await chromium.launch(),
    page = await browser.newPage({ reducedMotion: 'reduce' });
  let failed = 0,
    parts = 0;
  for (const code of codes) {
    await page.goto('about:blank');
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?flat&hold#${code}`);
    await page.waitForSelector('#sheet .lead', { timeout: 8000 });
    await page.evaluate(() => portfolio.step(3000));
    for (const width of [360, 393, 768, 901, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.waitForFunction((w) => innerWidth === w, width);
      await page.waitForTimeout(120); // the page settles after the resize
      const r = await page.evaluate(look);
      parts += r.parts;
      for (const b of r.bad) console.log(`FAIL ${code} at ${width}: ${b}`), failed++;
    }
  }
  console.log(`${failed ? 'FAIL' : 'ok'} ${codes.length} case studies, ${parts} parts looked at, ${failed} problems`);
  await browser.close();
  server.close();
  process.exitCode = failed ? 1 : 0;
});
