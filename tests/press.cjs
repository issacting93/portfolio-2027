// Goes through dist/ with a real pointer and keyboard.   node tests/press.cjs [desk|phone|calm|flat ...]   (needs Playwright)
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '../dist'),
  TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPE[path.extname(f).slice(1)] || 'text/plain' });
  fs.createReadStream(f).pipe(r);
});
let bad = 0;
const JOBS = { desk: [1366, 768], phone: [360, 740], calm: [1280, 650], flat: [1280, 720] },
  want = process.argv.slice(2);
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  await Promise.all(Object.keys(JOBS).filter((k) => !want.length || want.includes(k)).map(run));
  server.close();
  process.exit(bad ? 1 : 0);
})();
async function run(job) {
  const [width, height] = JOBS[job],
    touch = job === 'phone';
  const b = await chromium.launch({ args: job === 'flat' ? ['--disable-gpu', '--disable-3d-apis'] : ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
    c = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: job === 'calm' ? 'reduce' : 'no-preference' }),
    p = await c.newPage(),
    errors = [];
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && errors.push(r.status() + ' ' + r.url()));
  const ok = (n, v, note = '') => {
      if (!v) bad++;
      console.log(v ? 'ok  ' : 'FAIL', job, n, v ? '' : note);
    },
    is = async (n, js) => {
      let v;
      for (let i = 0; i < 60 && !(v = await p.evaluate(js)); i++) await p.evaluate('portfolio.step(200)'), await p.waitForTimeout(40); // a project waits a moment for its device
      ok(n, v, js);
    },
    tap = async (q) => (await p.evaluate('portfolio.step(1600)'), touch ? p.tap(q) : p.click(q)),
    at = async (n) => {
      await p.evaluate('portfolio.step(1600)');
      const [x, y] = await p.evaluate((n) => portfolio.find(n), n);
      await (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    },
    url = `http://127.0.0.1:${server.address().port}/index.html?hold`,
    load = async (h = '') => {
      await p.goto('about:blank');
      await p.goto(url + h);
      await p.waitForFunction('window.portfolio');
      await p.evaluate('portfolio.ready');
    },
    V = (v) => `portfolio.A.view==='${v}'&&!portfolio.A.page`,
    open = (code) => `portfolio.A.page?.r.code==='${code}'&&document.querySelector('#page').getBoundingClientRect().width===innerWidth&&!document.querySelector('#page').style.clipPath&&getComputedStyle(document.querySelector('#sheet h1')).opacity==='1'`,
    gone = `document.querySelector('#page').hidden&&!document.querySelector('main').inert`;
  await load();
  await is('opens on the device', V('home'));
  await is('nothing is chosen: the ball glows', 'portfolio.P.idle===1');
  if (job === 'flat') await is('drawn in SVG', "document.querySelectorAll('#flat .pods .on image').length===6");
  {
    if (!touch) {
      await tap('#notes [data-go="works"]');
      await is('the label of the core opens the dial', V('works'));
      await tap('#bar [data-go="home"]');
      await at('index');
      await is('the Archives plate opens the archives', V('index'));
      await tap('#bar [data-go="home"]');
      await at('clip');
      await is('the clip on the side opens About me', V('about') + '&&portfolio.P.open>.99');
      await tap('#bar [data-go="home"]');
      await tap('#notes [data-go="about"]');
      await is('and so does its label', V('about'));
      await tap('#bar [data-go="home"]');
      await at('knobA');
      await is('the upper knob turns the core', 'portfolio.A.sel===1');
      await at('knobB');
      await is('the lower knob turns it back', 'portfolio.A.sel===0');
      await is('a choice puts its etching in the ball', 'portfolio.P.idle===0');
      await at('lens4');
      await is('an icon on Home opens the dial at its project', V('works') + '&&portfolio.A.sel===4&&portfolio.P.idle===0&&portfolio.P.dial>.99');
      await tap('#bar [data-go="home"]');
      await is('back home the ball glows again', 'portfolio.P.idle===1');
      await at('knobA');
      await at('knobA');
      await is('and the knobs still turn', 'portfolio.A.sel===0');
    }
    await at('core');
    await is('the core opens the works', V('works'));
    await tap('#bar [data-go="home"]');
    await tap('#bar [data-go="works"]');
    await is('the bar leads to the dial', V('works') + '&&portfolio.P.dial>.99&&portfolio.P.open<.01');
    await is('the dial holds the six selected works and no section list', "document.querySelector('#now .n')?.textContent==='1 of 6'&&!document.querySelector('#rail')");
    await at('lens2');
    await is('an orb comes to the top', 'portfolio.A.sel===2');
    const code = await p.evaluate("document.querySelector('#now h2').textContent");
    await at('orb');
    await is('the large orb opens its project as a full page', open('EMB'));
    ok('it is the same project', (await p.evaluate("document.querySelector('#sheet h1').textContent")) === code);
    await tap('[data-close]');
    await is('closing returns to the device', V('home') + '&&' + gone);
    await is('the core has its own six again', 'portfolio.A.set===0&&portfolio.P.dial===0');
  }
  await tap('#bar [data-go="index"]');
  await is('the archives open', V('index') + "&&document.querySelectorAll('#ix-main li').length===5&&getComputedStyle(document.querySelector('#ix-main')).opacity==='1'");
  await tap('#tab4');
  await is('a tab changes the list', "document.querySelectorAll('#ix-main li').length===9");
  ok('no row is cut sideways', await p.evaluate("[...document.querySelectorAll('#ix-main li button')].every(b=>b.scrollWidth<=b.clientWidth+1)"));
  await tap('#ix-main [data-row="1"]');
  await p.waitForFunction('portfolio.A.page');
  await is('a row opens its project', 'portfolio.A.page?.i===1&&' + open(await p.evaluate('portfolio.A.page?.r.code')));
  await tap('[data-turn="1"]');
  await is('next leads on', 'portfolio.A.page?.i===2');
  await p.evaluate('portfolio.step(1500)');
  await p.keyboard.press('Escape');
  await is('Escape returns to the archives', V('index') + '&&' + gone);
  await tap('#ix-main [data-row="0"]');
  await p.waitForFunction('portfolio.A.page');
  await p.evaluate('portfolio.step(1500)');
  await p.goBack();
  await is('the back button closes a project', V('index') + '&&' + gone);
  await tap('#bar [data-go="about"]');
  await is('About me is there', `/Tandon/.test(document.querySelector('#about').innerText)`);
  await tap('#bar [data-go="index"]'), await is('and back', V('index'));
  if (!touch) {
    await p.evaluate('portfolio.step(1500)');
    await p.click('#tab1');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter');
    await is('keys alone reach a project', 'portfolio.A.page?.set===2');
  }
  {
    await load('#about');
    await is('a link opens About me', V('about'));
    await tap('#about [data-work="1,0"]');
    await is('a project under a job opens', open('CC4'));
    await tap('[data-close]');
    await is('and closes to About me', V('about') + '&&' + gone);
    await load('#archives');
    await is('a link opens the archives', V('index'));
  }
  await load('#cc4');
  await is('a link opens a project', open('CC4'));
  await tap('[data-close]');
  await is('and closes to the device', V('home') + '&&' + gone);
  for (const v of ['home', 'index', 'works', 'about']) {
    await p.evaluate(`portfolio.go('${v}');portfolio.step(2500)`);
    const r = await p.evaluate(`(()=>{const out=[];for(const e of document.querySelectorAll('button,a,[role=button],h1,h2,#about *')){if(!e.checkVisibility()||e.closest('#page,#orbs,.tabs,#rail,#ix-main,#about ol'))continue;const b=e.getBoundingClientRect();if(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1)out.push(e.textContent.slice(0,20));}
      const small=[...document.querySelectorAll('body *')].filter(e=>e.checkVisibility()&&!e.closest('svg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.textContent.slice(0,20));return {out,small,wide:document.documentElement.scrollWidth>innerWidth}})()`);
    ok(`${v}: all in the window, no small print`, !r.out.length && !r.small.length && !r.wide, JSON.stringify(r));
  }
  ok('no errors', !errors.length, errors.join('\n'));
  await b.close();
}
