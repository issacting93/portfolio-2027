// A case study that opens inside its device: the camera goes into the device's screen until the screen fills the page, and scrolling brings
// it back out. The device is made by js/hero/ (from sites/hero-device, see source/hero.mjs). Only the projects in HEROES have it.
const S = (f, alt, o) => ({ src: `media/hero/${f}.webp`, alt, ...o });
export const HEROES = {
  CC4: { line: 'Career coaches were buried in admin. They typed the same data twice and had no overview of their clients.', shape: 'desktop', sheets: [S('cc4-tasks', 'Upcoming tasks', { fit: 'page' }), S('cc4-client', 'Client page', { fit: 'top' }), S('cc4-index', 'Employability Index', { fit: 'page' })] },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  clamp = (v) => Math.min(1, Math.max(0, v));
let code = null, // whose device it is
  el = null,
  hero = null,
  making = null,
  drops = 0,
  k = 1, // where the camera is: 0 before the device, 1 in its screen
  led = false, // a timeline has the camera, not the scroll
  host = null;
const page = document.querySelector('#page');

/** Builds the device ahead of time, out of sight. */
export function prepare(c) {
  if (code === c && making) return making;
  free();
  code = c;
  el = document.createElement('div');
  el.dataset.first = c;
  el.style.setProperty('--first', `url(${new URL(HEROES[c].sheets[0].src, document.baseURI)})`);
  host = Object.assign(document.createElement('div'), { className: 'backstage' });
  host.append(el);
  document.body.append(host);
  const mine = el;
  return (making = (async () => {
    const [{ createHero }, { default: css }] = await Promise.all([import('./hero/js/hero.js'), import('./hero/hero.css')]);
    if (!document.querySelector('#hero-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'hero-css', textContent: css }));
    const h = await createHero(mine, { ...HEROES[c], calm, onFace: () => step(k > 0.5), onLost: () => lost(c) });
    if (mine !== el) return h.destroy(), false;
    hero = h;
    mine.setAttribute('data-live', '');
    look();
    if (!page.contains(mine)) hero.sleep(true);
    return true;
  })().catch((e) => {
    console.warn('The still picture stays:', e);
    page.querySelector('.stage')?.setAttribute('data-still', '');
    return false;
  }));
}
function free() {
  hero?.destroy();
  host?.remove();
  el?.remove();
  hero = making = el = host = null;
}
/** The graphics card dropped the picture: make the device again, a few times at most. */
function lost(c) {
  const slot = page.querySelector('.stage .slot');
  if (drops++ > 2) return slot?.closest('.stage').setAttribute('data-still', '');
  setTimeout(() => {
    free();
    prepare(c);
    if (slot) mount(c);
  }, 400);
}
export const ready = (c, wait) => Promise.race([prepare(c), new Promise((r) => setTimeout(r, wait, false))]);

/** The opening's place in the page. `name` is the block with the title. */
export const stage = (c, name) => `<section class="stage"><div class="view"><div class="slot"></div><img class="still" src="media/hero/still-${c.toLowerCase()}.webp" alt="" loading="lazy">${name}</div></section>`;
export function mount(c) {
  prepare(c);
  page.querySelector('.stage .slot').replaceChildren(el);
  led = false;
  k = 1;
  hero?.sleep(false);
  look();
}
export const unmount = () => hero?.sleep(true);

function look() {
  if (!hero) return;
  const W = innerWidth,
    H = el.clientHeight || innerHeight,
    top = 68,
    band = page.querySelector('.stage .name')?.offsetHeight || 0;
  hero.view({ k, box: { x: 0, y: top, w: W, h: H - top - band }, fill: { x: 0, y: top, w: W, h: H - top } });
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
export const state = () => ({ k, live: !!hero, code, still: !!hero && hero.still() });
