// node tests/inside.cjs desk|phone|calm : the case study that opens inside its device (js/opening.js): in from the orb, out by scrolling, back again
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const D = path.join(__dirname, '../dist'),
  job = process.argv[2] || 'desk',
  TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = http.createServer((q, r) => {
  let f = path.join(D, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => (r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }), r.end(e ? '' : b)));
});
server.listen(0, async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    small = job === 'phone',
    p = await browser.newPage({ viewport: small ? { width: 390, height: 844 } : { width: 1000, height: 700 }, isMobile: small, hasTouch: small, reducedMotion: job === 'calm' ? 'reduce' : 'no-preference' }),
    url = `http://127.0.0.1:${server.address().port}/index.html?hold`;
  p.setDefaultTimeout(60000);
  const errors = [];
  let bad = 0;
  p.on('pageerror', (e) => errors.push(e.message));
  const step = (n) => p.evaluate((n) => portfolio.step(n, 40), n),
    is = async (name, code) => {
      const ok = await p.waitForFunction(code, null, { timeout: 25000, polling: 150 }).then(() => true, () => false);
      if (!ok) bad++;
      console.log(ok ? 'ok  ' : 'FAIL', job, name, ok ? '' : await p.evaluate('JSON.stringify([portfolio.opening.state(), document.querySelector("#page").scrollTop])'));
    },
    K = (v) => `Math.abs(portfolio.opening.state().k-${v})<.02&&portfolio.opening.state().still`,
    press = async (x, y) => (small ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)),
    on = async (q) => {
      const b = await p.locator(q).boundingBox();
      await press(b.x + b.width / 2, b.y + b.height / 2);
    },
    open = "portfolio.A.page?.r.code==='CC4'&&!document.querySelector('#page').hidden&&!document.querySelector('#page').style.clipPath&&getComputedStyle(document.querySelector('#sheet h1').parentNode).opacity==='1'",
    run = "(document.querySelector('.stage').offsetHeight-document.querySelector('.stage .view').offsetHeight)";
  await p.goto(url);
  await p.waitForFunction('window.portfolio');
  await p.evaluate(() => portfolio.ready);
  await p.evaluate(() => portfolio.go('works'));
  await step(2600);
  await p.evaluate(() => portfolio.opening.prepare('CC4'));
  await is('the device is made ahead, out of sight', "portfolio.opening.state().live&&!document.querySelector('#page .hero-device')");
  await p.waitForFunction('performance.now()>9000');
  await press(...(await p.evaluate(() => portfolio.find('orb'))));
  for (let i = 0; i < 4; i++) await step(900), await p.waitForTimeout(300);
  await is('the orb opens the project, with the camera in the screen', open + '&&' + K(1));
  await is('no control of the device lies under the words', "getComputedStyle(document.querySelector('.hero-icon')).visibility==='hidden'");
  await p.evaluate(`document.querySelector('#page').scrollTop=${run}*.9`);
  await is('scrolling brings the whole device out', K(0));
  await is('the device stands between the bar and the title', "(()=>{const f=document.querySelector('.hero-face').getBoundingClientRect(),n=document.querySelector('.stage .name').getBoundingClientRect();return f.top>68&&f.left>0&&f.right<innerWidth&&f.bottom<n.top})()");
  await on('.hero-icon[aria-label="Next screen"]');
  await is('its right key brings the next screen', "document.querySelector('.hero-say').textContent.startsWith('Client page')");
  await p.waitForTimeout(500);
  await on('.hero-face');
  await is('a press on the screen goes back in', K(1) + "&&document.querySelector('#page').scrollTop<4");
  await p.waitForTimeout(500);
  await press(small ? 195 : 500, 200);
  await is('and another comes out', K(0));
  await is('nothing is wider than the page', "document.querySelector('#page').scrollWidth<=innerWidth");
  await p.evaluate(() => document.querySelector('[data-turn="1"]').click());
  await step(1200);
  await is('the next project opens in the same device', "portfolio.A.page.r.code==='IOI'&&portfolio.opening.state().code==='IOI'&&portfolio.opening.state().live&&document.querySelector('.hero-say').textContent.startsWith('Dashboard')&&document.querySelectorAll('canvas').length<4");
  await step(1500);
  await is('with the camera in its screen', K(1));
  await p.evaluate(() => document.querySelector('[data-turn="1"]').click());
  await step(1200);
  await is('a mobile project opens in the phone, its film over the screen', "portfolio.A.page.r.code==='EMB'&&portfolio.opening.state().live&&getComputedStyle(document.querySelector('.over')).opacity==='1'&&!!document.querySelector('.over video')");
  await step(1500);
  await p.evaluate(`document.querySelector('#page').scrollTop=${run}*.9`);
  await is('the film gives way to the phone', K(0) + "&&document.querySelector('.over').style.display==='none'&&document.querySelector('.over video').paused");
  await p.evaluate(() => document.querySelector('[data-turn="-1"]').click());
  await step(1200);
  await p.evaluate(() => document.querySelector('[data-turn="-1"]').click());
  await step(1200);
  await is('the first one is ready again', "portfolio.opening.state().code==='CC4'&&portfolio.opening.state().live");
  await step(1500);
  await is('and back again, in the screen', open + '&&' + K(1) + "&&!!document.querySelector('.slot canvas')");
  await p.evaluate(() => portfolio.opening.lose());
  await is('a lost picture is made again', "portfolio.opening.state().live&&!!document.querySelector('.slot [data-live] canvas')&&" + K(1));
  await p.keyboard.press('Escape');
  await step(1200);
  await is('closing leads back to the device', "document.querySelector('#page').hidden&&!portfolio.A.page");
  await p.goto('about:blank');
  await p.goto(url + '#cc4');
  await p.waitForFunction('window.portfolio');
  await p.evaluate(() => portfolio.ready);
  await step(1500);
  await is('a link opens it too', open + '&&portfolio.opening.state().live&&' + K(1));
  if (errors.length) bad++;
  console.log(errors.length ? 'FAIL' : 'ok  ', job, 'no errors', errors.join(' | '));
  await browser.close();
  server.close();
  process.exitCode = bad ? 1 : 0;
});
