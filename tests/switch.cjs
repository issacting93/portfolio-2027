// The switch between the two devices, and the recorder behind it.   node tests/switch.cjs [desk|phone|live|flat|lost|link ...]   (needs Playwright)
// SHOTS=folder keeps pictures.
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '../dist'),
  TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/research$/, '/research.html').replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPE[path.extname(f).slice(1)] || 'text/plain' });
  fs.createReadStream(f).pipe(r);
});
let bad = 0;
const JOBS = { desk: [1366, 768], phone: [390, 844], live: [1366, 768], flat: [1280, 760], lost: [1280, 760], link: [1280, 720] },
  want = process.argv.slice(2);
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  for (const k of Object.keys(JOBS)) if (!want.length || want.includes(k)) await run(k);
  server.close();
  process.exit(bad ? 1 : 0);
})();
async function run(job) {
  const [width, height] = JOBS[job],
    phone = job === 'phone',
    b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
    p = await b.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, reducedMotion: job === 'link' ? 'reduce' : 'no-preference' }),
    errors = [];
  p.setDefaultTimeout(45000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && errors.push(r.status() + ' ' + r.url()));
  const ok = (n, v, x = '') => {
      if (!v) bad++;
      console.log(v ? 'ok  ' : 'FAIL', job, n, v ? '' : JSON.stringify(x));
    },
    go = (ms) => p.evaluate((m) => portfolio.step(m, 40), ms),
    shot = (n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/sw_${job}_${n}.png` }),
    q = (s) => p.locator(s).first(),
    press = async (s) => {
      await (phone ? q(s).tap() : q(s).click());
      await go(1500);
    },
    hit = async (n) => {
      const [x, y] = await p.evaluate((m) => portfolio.find(m), n);
      await (phone ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
      await go(1500);
    },
    settle = async (to) => {
      for (let i = 0; i < 80 && !(await p.evaluate((t) => !!portfolio.lab?.on === t && !portfolio.busy, to)); i++) {
        await go(300);
        await p.waitForTimeout(80);
      }
      await go(600);
    },
    S = () =>
      p.evaluate(() => {
        const l = portfolio.lab;
        return { on: l.on, page: l.S.page, rec: l.S.rec, read: l.V.read, open: l.V.wantOpen, device: document.body.dataset.device || '', view: portfolio.A.view, swap: portfolio.P.swap, project: !!portfolio.A.page };
      });
  let s;
  try {
    await p.goto(`http://127.0.0.1:${server.address().port}/?${job === 'live' ? '' : 'hold'}${job === 'flat' ? '&flat' : ''}${job === 'link' ? '#recorder' : ''}`);
    await p.waitForFunction(() => window.portfolio);
    await p.evaluate(() => portfolio.ready);
    if (job === 'live') {
      // as a visitor gets it: its own clock and opening animation
      ok('the line drawing has made room for the device', !(await p.evaluate(() => { const e = document.querySelector('#trace'); return e && !document.body.classList.contains('ready'); })));
      const head = () =>
        p.evaluate(() => {
          const r = (e) => document.querySelector(e).getBoundingClientRect();
          return { name: +getComputedStyle(document.querySelector('#title h1')).opacity, role: r('#role').bottom, tabs: r('#sides').top, picked: document.querySelector('#sides [aria-selected=true]').textContent };
        });
      await p.waitForTimeout(5000);
      s = await head();
      ok('the name shows, with the product tab picked', s.name === 1 && s.picked === 'Product', s);
      await shot(0);
      await p.click('#sides [data-side="1"]');
      await p.waitForFunction(() => portfolio.lab?.on && !portfolio.busy);
      await p.waitForTimeout(5000);
      s = await head();
      ok('over the recorder nothing in the title overlaps', s.name === 1 && s.tabs >= s.role - 1 && s.picked === 'Research', s);
      ok('sharp at rest', (await p.evaluate(() => portfolio.stage.quality())) === 1);
      await shot(1);
      await p.click('#sides [data-side="0"]');
      await p.waitForFunction(() => !portfolio.lab.on && !portfolio.busy);
      await p.waitForTimeout(2500);
      s = await head();
      ok('and back', s.name === 1 && s.picked === 'Product', s);
      await shot(2);
    } else if (job === 'link') {
      await settle(true);
      s = await S();
      ok('#recorder opens it', s.on && s.device === 'research', s);
      await shot(0);
      await press('#sides [data-side="0"]');
      await settle(false);
      ok('back without motion', !(await S()).on);
      ok('and the address is the front page again', (await p.evaluate(() => location.pathname + location.hash)) === '/');
      await p.goto(`http://127.0.0.1:${server.address().port}/research?hold`);
      await p.waitForFunction(() => window.portfolio);
      await p.evaluate(() => portfolio.ready);
      await settle(true);
      ok('/research opens it', (await S()).on && (await p.title()) === 'Issac Ting, HCI researcher');
    } else {
      await go(1600);
      await press('#sides [data-side="1"]');
      await settle(true);
      s = await S();
      ok('switch to research', s.on && s.device === 'research' && (await p.evaluate(() => location.pathname)) === '/research', s);
      await shot(0);
      if (job === 'lost') {
        await p.evaluate(() => document.querySelector('#gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
        await p.waitForTimeout(500);
        await go(500);
        await shot(1);
      }
      // the keys under the display are this project's links, and every link goes somewhere
      const keys = () =>
        p.evaluate(() => {
          const r = document.querySelector('#lab').shadowRoot;
          return [...r.querySelectorAll('#keys a')].map((a) => {
            const c = a.getBoundingClientRect(),
              top = r.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
            return [a.textContent, a.href, top === a, a.getAttribute('aria-label')];
          });
        });
      s = await keys();
      ok('the paper’s key can be pressed', s.length === 1 && s[0][0] === 'Read more' && /2611\.26843/.test(s[0][1]) && s[0][2], s);
      ok(
        'the screen shows the title, a description and a loaded picture',
        await p.evaluate(async () => {
          const r = document.querySelector('#lab').shadowRoot,
            i = r.querySelector('#main img');
          await i.decode().catch(() => {});
          return !!r.querySelector('#main h2').textContent && !!r.querySelector('#main p').textContent && i.naturalWidth > 0;
        }),
      );
      if (job === 'desk' || phone) {
        await hit('plate');
        ok('index plate', (await S()).page === 'index');
        await press('#main [data-rec="2"]');
        s = await S();
        ok('pick a project', s.rec === 2 && s.page === 'cover', s);
        await p.keyboard.press('ArrowRight');
        await go(900);
        s = await S();
        ok('arrow key moves only the recorder', s.rec === 3 && s.view === 'home', s);
        if (!phone) {
          await p.keyboard.press('Escape');
          await go(1500);
          ok('escape steps back', !(await S()).read);
        }
        await hit('jog');
        ok('orb, round to the first again', (await S()).rec === 0);
        if (!phone) {
          const [x, y] = await p.evaluate(() => portfolio.find('jog'));
          await p.mouse.move(x - 20, y);
          await p.mouse.down();
          await p.mouse.move(x + 20, y, { steps: 5 });
          await p.mouse.up();
          await go(1500);
          ok('rolling the orb to the right brings the next project', (await S()).rec === 1);
          await p.keyboard.press('ArrowLeft');
          await go(900);
        }
        await shot(1);
        if (!phone) {
          await p.keyboard.press('Escape');
          await go(1500);
          await hit('lever');
          ok('case opens', (await S()).open === 1);
          await shot(2);
          await hit('lever');
          ok('case closes', (await S()).open === 0);
        }
        for (const i of [0, 1, 2, 3]) {
          await p.evaluate((n) => portfolio.lab.record(n, 'cover', true), i);
          await go(1500);
          s = await keys();
          ok(`project ${i + 1}: every key is in reach and leads somewhere public`, s.length && s.every(([, u, top, say]) => top && say && !/claude\.ai/.test(u)), s);
          await shot(`p${i + 1}`);
        }
        await p.evaluate(() => portfolio.lab.record(1, 'cover', true));
        await go(1500);
        const [tab] = await Promise.all([p.context().waitForEvent('page'), phone ? q('#keys a').tap() : q('#keys a').click()]);
        await tab.waitForFunction(() => window.portfolio);
        await tab.evaluate(() => portfolio.ready);
        await tab.waitForFunction(() => !document.querySelector('#page').hidden);
        ok('Read more opens the project’s page', /#cc4$/.test(tab.url()), tab.url());
        await tab.close();
        await p.bringToFront();
        await go(3000);
        ok('nothing is drawn at rest', (await p.evaluate(() => Array.from({ length: 20 }, () => portfolio.lab.frame(0.05)).filter(Boolean).length)) === 0);
      }
      if (job === 'desk') await press('#back'); // while it is being read, the display covers the switch
      await press('#sides [data-side="0"]');
      await settle(false);
      s = await S();
      ok('back to product', !s.on && !s.device && s.swap === 0 && s.view === 'home', s);
      await shot(4);
      await press('#bar [data-go=about]');
      ok('About me still works', (await S()).view === 'about');
      await press('#bar [data-go=index]');
      await press('#ix-main [data-row="0"]');
      for (let i = 0; i < 20 && !(await S()).project; i++) await p.waitForTimeout(100); // it waits a moment for its device
      ok('a project still opens', (await S()).project);
    }
  } catch (e) {
    ok('ran to the end', false, e.message.slice(0, 300));
  }
  ok('no errors', !errors.length, errors);
  await b.close();
}
