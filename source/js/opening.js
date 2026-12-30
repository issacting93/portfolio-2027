// A case study that opens inside its device: the camera goes into the device's screen until the screen fills the page, and scrolling brings
// it back out. The device is made by js/hero/ (from sites/hero-device, see source/hero.mjs) and is made once: the next project only puts its
// own screens in it, unless it wants the other shape. Only the projects in HEROES have it.
//   sheets  the screens, in order; `ground` and `fit` as in js/hero/js/hero.js
//   ax      which part of the screen stays on a window narrower than it: 0 its left side, .5 its middle
//   over    what the screen turns into as the camera arrives: a film, a picture or a drawing that fits a wide page better than a phone's
//           screen would. `from`: where a film begins the first time. `fit`: 'tall' stands in the middle at full height, 'cover' fills the page. `wide`: only on windows wider than tall
//   room    the narrowest window it suits
import { aroma } from './screens/aro.js';
const S = (f, alt, o) => ({ src: `media/${f.includes('/') ? f : 'hero/' + f}.webp`, alt, ...o }),
  page_ = { fit: 'page' },
  fill = { fit: 'fill' },
  dark = { ground: '#131313' },
  night = { ground: '#0c1418' },
  slate = { ground: '#f8fafc', fit: 'page' };
export const HEROES = {
  CC4: { line: 'Career coaches were buried in admin. They typed the same data twice and had no overview of their clients.', shape: 'desktop', sheets: [S('cc4-tasks', 'Upcoming tasks', page_), S('cc4-client', 'Client page', { fit: 'top' }), S('cc4-index', 'Employability Index', page_)] },
  IOI: { line: 'Coaches spent 27 minutes per client looking up industries and jobs across many sources.', shape: 'desktop', sheets: [S('ioi-board', 'Dashboard', slate), S('ioi-path', 'Career path', slate), S('ioi-map', 'Job transformation map', { fit: 'top' })] },
  C18: { line: 'The design and research process behind CC4 needed a clear plan that the whole team would back.', shape: 'desktop', sheets: [S('study/c18-guide', 'Guide to UX research', page_), S('study/c18-workflow', 'Design workflow', page_), S('study/c18-files', 'Screens and files, listed', page_)] },
  EMB: { line: 'Singtel had three versions of the same button, and 30 designers who could not see each other’s work.', shape: 'phone', sheets: [S('emb-home', 'Home, with StepUp', fill), S('emb-map', 'Map', fill), S('emb-trip', 'Travel insurance', fill)], over: { film: 'media/emb.mp4', src: 'media/emb-film.webp', from: 1.5, fit: 'tall', ground: '#fcfbfc' } },
  HCV: { line: 'Most mobile games assume you already know how to play. Many of Singtel’s prepaid customers had never played one.', shape: 'phone', sheets: [S('hcv-stall', 'The stall', fill), S('hcv-cast', 'Catching a fish', fill), S('hcv-catch', 'A gold fish', fill)], over: { src: 'media/hcv.webp', fit: 'tall', ground: '#fff', wide: true } },
  STP: { line: 'A new wellness service had to live inside the MySingtel app without disturbing what people already did there.', shape: 'phone', sheets: [S('stp-goal', 'Steps today', page_), S('stp-day', 'Home, after joining')], over: { src: 'media/stp.webp', fit: 'tall', ground: '#0f0f0f', wide: true } },
  FUI: { line: '65 web components for futuristic interfaces: dials, reticles and 3D machines, in seven themes.', shape: 'desktop', ax: 0.5, sheets: [S('fui-spine', 'Spine lock', { ground: '#0a0302' }), S('fui-eye', 'Bone gimbal eye', fill), S('fui-koi', 'Longfin koi', { ground: '#030708' })] },
  MRK: { shape: 'desktop', ax: 1, sheets: [S('./mrk', 'The plugin beside a design file', fill)] },
  RTL: { shape: 'desktop', sheets: [S('./rtl', 'The annotation tool', { ground: '#f8fafc', fit: 'page' })] },
  ARO: { line: 'Chatbots are given one support role and end up playing another.', shape: 'desktop', room: [1000, 620], sheets: [S('./aro', 'How supporters move between roles', fill)], over: { html: aroma, fit: 'html', ground: '#fff' } },
  SYM: { shape: 'desktop', sheets: [S('./sym', 'The map of the thesis', fill)] },
  ECO: { shape: 'desktop', ax: 0.5, sheets: [S('./eco', 'An example map', { ground: '#161618' })] },
  CRF: { shape: 'desktop', ax: 0.5, sheets: [S('./crf', 'The index as a map', { ground: '#150f08', fit: 'page' })] },
  REL: { line: 'A sculpture that watches back. The Witness is an angel that folds its wings when you look at it, and keeps following your face.', shape: 'desktop', ax: 0.5, sheets: [S('rel-done', 'The finished sculpture', fill), S('rel-eye', 'The eye, being built', fill), S('rel-wings', 'The wings, drawn')], over: { film: 'media/rel.mp4', src: 'media/rel.webp', fit: 'cover', ground: '#1c1d1c' } },
  FRG: { line: 'A tool for making creatures. I draw the parts, rules put them together, and I choose at every step.', shape: 'desktop', ax: 0.5, sheets: [S('frg-creature', 'A creature', fill), S('frg-sketch', 'Sketch', dark), S('frg-compose', 'Compose', dark)] },
  BIK: { line: 'A game about building a motorbike. Pick a frame, swap its parts, keep it under the weight limit, then race it on three circuits.', shape: 'desktop', ax: 0.56, sheets: [S('bik-garage', 'The garage', night), S('bik-circuit', 'Choosing a circuit', night), S('bik-race', 'The race', night)] },
  RRM: { shape: 'phone', sheets: [S('screens/rrm', 'The front page', fill)], over: { src: 'media/rrm.webp', fit: 'tall', ground: '#fff', wide: true } },
  HDR: { shape: 'desktop', sheets: [S('./hdr', 'The first page', page_)] },
  PTH: { shape: 'desktop', ax: 0.5, sheets: [S('./pth', 'The map', fill)] },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  TOP = 68, // the page's bar
  clamp = (v) => Math.min(1, Math.max(0, v)),
  soft = (a, b, v) => ((v) => v * v * (3 - 2 * v))(clamp((v - a) / (b - a)));
export const suits = (c) => !!HEROES[c] && !(HEROES[c].room && (innerWidth < HEROES[c].room[0] || innerHeight < HEROES[c].room[1]));
let code = null, // whose screens it shows
  shape = null,
  el = null,
  hero = null,
  born = null, // the device being made
  making = null, // and this project's screens being put in
  drops = 0,
  k = 1, // where the camera is: 0 before the device, 1 in its screen
  led = false, // a timeline has the camera, not the scroll
  host = null;
const page = document.querySelector('#page');

/** Gets a project's device ready ahead of time, out of sight. */
export function prepare(c) {
  if (code === c && making) return making;
  const h = HEROES[c];
  if (shape !== h.shape || !born) free();
  code = c;
  const fresh = !born;
  if (fresh) {
    shape = h.shape;
    el = document.createElement('div');
    host = Object.assign(document.createElement('div'), { className: 'backstage' });
    host.append(el);
    document.body.append(host);
    born = create(el, h);
  }
  el.removeAttribute('data-live');
  el.style.setProperty('--first', `url(${new URL(h.sheets[0].src, document.baseURI)})`);
  el.style.setProperty('--ground', h.sheets[0].ground || '#fff');
  el.style.setProperty('--ax', (h.ax || 0) * 100 + '%');
  const mine = el;
  return (making = born
    .then(async (d) => {
      if (mine !== el || code !== c) return false;
      if (!fresh && !(await d.show(h.sheets))) throw 'its pictures did not arrive';
      if (mine !== el || code !== c) return false;
      mine.setAttribute('data-live', '');
      look();
      if (!page.contains(mine)) hero.sleep(true);
      return true;
    })
    .catch((e) => {
      if (mine !== el || code !== c) return false;
      console.warn('The still picture stays:', e);
      making = null;
      page.querySelector(`.stage[data-of="${c}"]`)?.setAttribute('data-still', '');
      return false;
    }));
}
async function create(mine, { shape, sheets }) {
  const [{ createHero }, { default: css }] = await Promise.all([import('./hero/js/hero.js'), import('./hero/hero.css')]);
  if (!document.querySelector('#hero-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'hero-css', textContent: css }));
  const h = await createHero(mine, { shape, sheets, calm, onFace: () => step(k > 0.5), onLost: () => mine === el && lost(), onSeat: lay });
  if (mine !== el) {
    h.destroy();
    throw 'another device was asked for';
  }
  return (hero = h);
}
function free() {
  hero?.destroy();
  host?.remove();
  el?.remove();
  hero = born = making = el = host = shape = code = null;
}
/** The graphics card dropped the picture: make the device again, a few times at most. */
function lost() {
  const slot = page.querySelector('.stage .slot'),
    c = code;
  if (drops++ > 2) return slot?.closest('.stage').setAttribute('data-still', '');
  setTimeout(() => {
    if (code !== c) return;
    free();
    prepare(c);
    if (slot?.isConnected) mount(c);
  }, 400);
}
export const ready = (c, wait) => Promise.race([prepare(c), new Promise((r) => setTimeout(r, wait, false))]);
/** Fetches the pictures of a project that may come next. */
export const fetch = (c) => suits(c) && HEROES[c].sheets.forEach((s) => (new Image().src = s.src));

const STILLS = ['CC4', 'IOI', 'EMB', 'HCV', 'STP', 'FUI', 'REL', 'FRG', 'BIK'];
/** The opening's place in the page. `name` is the block with the title. */
export function stage(c, name) {
  const { over: o, sheets } = HEROES[c],
    still = STILLS.includes(c) ? `media/hero/still-${c.toLowerCase()}.webp` : o?.src || sheets[0].src,
    media = o && (o.html || (o.film ? `<video src="${o.film}${o.from ? `#t=${o.from}` : ''}" poster="${o.src}" muted loop playsinline preload="${calm ? 'none' : 'auto'}" aria-hidden="true"></video>` : `<img src="${o.src}" alt="">`));
  return `<section class="stage" data-of="${c}"><div class="view"><div class="world"><div class="slot"></div>${o ? `<div class="over" data-fit="${o.fit}"${o.wide ? ' data-wide' : ''} style="--ground:${o.ground}"><div>${media}</div></div>` : ''}</div><img class="still" src="${still}" alt="" loading="lazy">${name}</div></section>`;
}
export function mount(c) {
  prepare(c);
  page.querySelector('.stage .slot').replaceChildren(el);
  led = false;
  k = 1;
  over = null;
  hero?.sleep(false);
  lay({ k: 1, x: 0, y: TOP, w: innerWidth, h: 1e5, r: 0 }); // until the device is there, as it will be
  look();
}
export const unmount = () => {
  hero?.sleep(true);
  page.querySelector('.stage video')?.pause();
};

let over = null,
  band = 0;
/** Lays the film or picture over the screen, where the screen is now. */
function lay({ k, x, y, w, h, r }) {
  over ??= page.querySelector('.stage .over');
  if (!over?.isConnected) return void (over = null);
  const W = innerWidth,
    H = over.parentNode.clientHeight || innerHeight,
    html = over.dataset.fit === 'html',
    o = over.hasAttribute('data-wide') && W < H ? 0 : html ? soft(0.86, 1, k) : soft(0.5, 0.85, k),
    film = over.querySelector('video');
  over.style.display = o ? '' : 'none';
  if (film && !calm && film.paused === !!o) o ? film.play().catch(() => {}) : film.pause();
  if (!o) return;
  const [l, t, rr, b] = [Math.max(0, x), Math.max(0, y), Math.min(W, x + w), Math.min(H, y + h)];
  Object.assign(over.style, { opacity: o, left: l + 'px', top: t + 'px', right: 'auto', bottom: 'auto', width: rr - l + 'px', height: b - t + 'px', borderRadius: r + 'px' });
  over.style.setProperty('--band', Math.max(0, b - H + band) + 'px');
  over.style.setProperty('--tall', H - band - TOP + 'px');
}
function look() {
  band = page.querySelector('.stage .name')?.offsetHeight || 0;
  if (!hero || !el) return;
  const W = innerWidth,
    H = el.clientHeight || innerHeight;
  hero.view({ k, ax: HEROES[code].ax, box: { x: 0, y: TOP, w: W, h: H - TOP - band }, fill: { x: 0, y: TOP, w: W, h: H - TOP } });
}
/** Puts the camera somewhere, for a timeline; let go with camera(null). */
export function camera(v) {
  led = v !== null;
  if (led) k = v;
  else follow();
  look();
}
const run = () => {
  const s = page.querySelector('.stage');
  return s ? s.offsetHeight - s.querySelector('.view').offsetHeight : 0;
};
function follow() {
  if (led || !el || !page.contains(el)) return;
  const t = clamp(page.scrollTop / (run() * 0.8 || 1)),
    n = calm ? +(t < 0.5) : 1 - t * t * (3 - 2 * t);
  if (n !== k) (k = n), look();
}
page.addEventListener('scroll', follow, { passive: true });
addEventListener('resize', () => page.contains(el) && (follow(), look()));
/** A press on the screen: out to the device, or back in. */
function step(out) {
  if (!led) page.scrollTo({ top: out ? run() * 0.85 : 0, behavior: calm ? 'auto' : 'smooth' });
}
export const lose = () => hero?.renderer.forceContextLoss(); // for the tests
export const state = () => ({ k, live: !!hero && !!el?.hasAttribute('data-live'), code, still: !!hero && hero.still() });
