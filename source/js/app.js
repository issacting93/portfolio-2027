// The site: four views of one device, and a full page for each project. stage.js draws the device; every move between two places is one
// anime.js timeline in three beats: the words leave, the mechanism moves, the new words arrive. A new move starts from wherever the last one was.
import { animate, createTimeline, engine, spring, stagger } from 'animejs';
import { KINDS, PERSON } from './data.js';
import { mark, key as cap } from './marks.js';
import SCREEN from './screen.css';
import { screen, screenCss, SCREENS } from './screens/index.js';
import { aroma, aromaCss } from './screens/aro.js';
import { SIZE } from './sizes.js';
import { STUDIES, VIDEO } from './studies.js';
// the small marks on the case pages come from the FUI library
import '../vendor/fui/marks/bracket.js';
import '../vendor/fui/marks/tick-row.js';
import '../vendor/fui/marks/frame.js';
import { contours } from './dial.js';
import * as opening from './opening.js';
import * as stage from './stage.js';

const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)],
  body = document.body,
  query = new URLSearchParams(location.search),
  held = query.has('hold'), // ?hold stops the clock, so that a test can step it: portfolio.step(ms)
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  phone = () => stage.upright(),
  mod = (a, n) => ((a % n) + n) % n,
  esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  key = (r) => r.code.toLowerCase(),
  { P, view } = stage;
engine.useDefaultMainLoop = false;

const TITLE = ['Issac Ting, product designer', 'Issac Ting, HCI researcher'];
const ALL = KINDS.flatMap((k) => k.records),
  // the six in the lenses of the closed core
  SETS = [{ id: 'selected', name: 'Selected', records: ['CC4', 'IOI', 'EMB', 'FUI', 'BIK', 'FRG'].map((c) => ALL.find((r) => r.code === c)) }, ...KINDS],
  FILM = { REL: ['media/rel.mp4', 'media/rel.webp'], EMB: ['media/emb.mp4', 'media/emb-film.webp'] }; // the film and the still that stands in for it
const A = { view: 'home', set: 0, sel: 0, tab: 1, row: 0, page: null };
let solid = false; // the device is there, in 3D or drawn
const list = () => SETS[A.set].records,
  ms = (n) => (calm ? 1 : n);

// ---------- the words of each view ----------
// the path runs from the outside of the core to its lamp: first job, the one before, now
const HOLDS = [0, 2, 4],
  steps = [...PERSON.path].reverse(),
  links = PERSON.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('');
const MADE = ['Singtel', 'GovTech', 'COPHEE'], // whose projects stand under each job
  made = (who) => SETS.slice(1).flatMap((k, n) => k.records.map((r, i) => (r.org.includes(who) ? `<button type="button" data-work="${n + 1},${i}">${esc(r.title)}</button>` : ''))).join('');
$('#about').innerHTML = `<h2>About me</h2><p class="lead">${esc(PERSON.line)}</p><p>${esc(PERSON.about)}</p><p class="links">${links}</p><p class="links cv"><a href="Issac-Ting-Resume.pdf" target="_blank" rel="noopener">View CV</a><a href="Issac-Ting-Resume.pdf" download>Download CV</a></p><ol>${steps.map(([t, w, r], i) => `<li><i>${esc(t)}</i><b>${esc(w)}</b><span>${esc(r)}</span><p>${made(MADE[i])}</p></li>`).join('')}</ol>`;
$('#calls').innerHTML = HOLDS.map(() => '<path pathLength="1"/><circle r="3"/>').join('');
$('#dial').insertAdjacentHTML('afterbegin', '<p class="tl"></p><p class="tr"></p>');
const LINK = { home: '', index: 'archives' }; // what a view is called in the address, where it differs
const boxes = { home: ['#title', '#notes'], works: ['#dial'], about: ['#about', '#calls'], index: ['#index'] };
/** What moves when a view comes or goes, in the order in which it is read. */
const words = (v) =>
  ({
    home: () => [...$$('#title > *'), ...$$('#notes .link')],
    works: () => [...$$('#dial > p'), ...$$('#now > *')],
    about: () => [...$$('#about > :not(ol)'), ...$$('#about li')],
    index: () => [...$$('#index .tabs button'), ...$$('#ix-main > *'), $('#peek')],
  })[v]().filter(Boolean);
const show = (v, on) => boxes[v].forEach((q) => ($(q).style.display = on ? '' : 'none'));
const marks = $$('#bar button');
function bar() {
  const on = marks.find((b) => b.dataset.go === A.view);
  marks.forEach((b) => b.toggleAttribute('aria-current', b === on));
  animate('#bar .pill', { x: on.offsetLeft, width: on.offsetWidth, duration: ms(520), ease: 'out(4)' });
}
// The research side has its own address, /research, on the live site. Elsewhere (the preview, a plain folder) it is #recorder.
const SITE = /(^|\.)izacting\.com$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname),
  here = () => location.hash.slice(1) || (location.pathname === '/research' ? 'recorder' : '');
const setHash = (h, push) => {
  const url = !SITE ? '#' + h : (h === 'recorder' ? '/research' : '/') + location.search + (h && h !== 'recorder' ? '#' + h : '');
  try {
    history[push ? 'pushState' : 'replaceState'](push ? { page: h } : history.state, '', url);
  } catch {}
};

// ---------- from one view to another ----------
let run = null;
function go(to, now) {
  if (to === A.view) return;
  const was = A.view,
    big = to === 'works' || was === 'works',
    move = ms(big ? 1150 : 850);
  A.view = to;
  body.dataset.view = to;
  bar();
  setHash(LINK[to] ?? to);
  run?.cancel();
  dive?.cancel();
  dive = null;
  for (const v in boxes) if (v !== was && v !== to) show(v, false);
  if (to === 'works') {
    face();
    soon(list()[A.sel]);
  }
  if (to === 'index' || to === 'works') fit();
  stage.look(to);
  const old = words(was),
    fresh = words(to),
    t = (run = createTimeline({ defaults: { ease: 'inOut(3)' } })),
    late = now ? 0 : move * (to === 'index' ? 0.76 : big ? 0.62 : 0.5); // the list waits until the glass it lies in has nearly stopped
  body.classList.add('moving');
  // 1  the words leave
  t.add(old, { opacity: 0, duration: now ? 1 : ms(170), ease: 'out(2)', delay: now ? 0 : stagger(12) }, 0).call(() => show(was, false), now ? 1 : ms(170) + 90);
  if (was === 'about') t.add('#calls', { opacity: 0, duration: ms(120) }, 0);
  if (was === 'index') t.add('#index', { opacity: 0, duration: now ? 1 : ms(170), ease: 'out(2)' }, now ? 0 : ms(50));
  // 2  the mechanism moves: what is open closes first, then the camera turns, then what should open opens
  const lead = now ? 0 : ms(60);
  t.add(P, { cam: 1, duration: now ? 1 : move }, lead + (was === 'about' && !now ? ms(140) : 0));
  t.add(P, { dx: 0, dy: 0, duration: now ? 1 : move * 0.6 }, lead);
  if (P.open || to === 'about') t.add(P, { open: to === 'about' ? 1 : 0, duration: now ? 1 : ms(to === 'about' ? 950 : 480), ease: to === 'about' ? 'out(4)' : 'inOut(3)' }, to === 'about' && !now ? ms(300) : lead);
  if (P.idle !== +(to !== 'works')) t.add(P, { idle: +(to !== 'works'), duration: now ? 1 : ms(to === 'works' ? 700 : 900), ease: 'inOut(2)' }, to === 'works' ? lead + move * 0.3 : lead); // a project is chosen only in Works
  if (P.memo) t.add(P, { memo: 0, duration: now ? 1 : ms(420) }, 0);
  if (P.yaw || P.pitch) t.add(P, { yaw: 0, pitch: 0, duration: now ? 1 : move * 0.6 }, lead);
  if (P.dial || to === 'works') t.add(P, { dial: to === 'works' ? 1 : 0, duration: now ? 1 : move, ease: 'inOut(1.6)' }, lead);
  if (to === 'index' && !now) t.add(P, { press: [{ to: 1, duration: 110, ease: 'out(3)' }, { to: 0, duration: 420, ease: 'out(3)' }] }, 0);
  if (was === 'works' && A.set) {
    // the closed core carries its own six again
    t.call(() => hold(0), lead + move * 0.9).add(P, { grow: 1, duration: ms(500), ease: 'out(3)' }, lead + move * 0.92);
  }
  // 3  the new words arrive
  t.call(() => {
    for (const e of fresh) e.style.opacity = 0;
    show(to, true);
  }, Math.max(1, late));
  if (to === 'index' && !now) t.add('#index', { opacity: [0, 1], duration: ms(260), ease: 'out(2)' }, late);
  t.add(fresh, { opacity: [0, 1], ...(to === 'home' ? {} : { y: [10, 0] }), duration: ms(420), ease: 'out(3)', delay: now ? 0 : stagger(calm ? 0 : 26) }, Math.max(2, late + (now ? 0 : ms(60))));
  if (to === 'about') t.set('#calls', { opacity: 1 }, late).add('#calls path', { strokeDashoffset: [1, 0], duration: ms(520), delay: stagger(calm ? 0 : 60), ease: 'out(3)' }, late).add('#calls circle', { opacity: [0, 1], duration: ms(200), delay: stagger(calm ? 0 : 60) }, late);
  t.call(() => body.classList.remove('moving'), late + ms(300));
  if (now) t.complete();
}

// ---------- the other device: the research recorder ----------
const ROLE = ['Product designer', 'HCI researcher'],
  sides = $('#sides'),
  tabs = $$('#sides [data-side]');
const picked = (to) =>
  tabs.forEach((b, i) => {
    b.setAttribute('aria-selected', i === to);
    b.tabIndex = i === to ? 0 : -1;
  });
let lab = null,
  coming = null,
  busy = false,
  ends = null; // the name over the first device and over the second: [scale, top]
/** Loads the recorder the first time it is wanted, or before that while nothing moves. */
const fetchLab = () =>
  (coming ??= import('./research/app.js').then(async (m) => {
    const other = await m.mount({ ...stage.lend(), title: name, held });
    if (!stage.isFlat()) await stage.welcome(other);
    return (lab = other);
  }));
function name(s, top) {
  $('#title').style.setProperty('--s', s.toFixed(4));
  $('#title').style.top = top.toFixed(1) + 'px';
}
function between() {
  const m = Math.min(1, Math.max(0, P.swap * 1.6 - 0.3)),
    k = m * m * (3 - 2 * m);
  $('#title').style.setProperty('--m', k.toFixed(4));
  if (ends?.[1]) name(...ends[0].map((a, i) => a + (ends[1][i] - a) * k));
}
/** Runs through the letters of one line into those of the other. */
function letters(e, a, b, t) {
  const n = Math.max(a.length, b.length),
    set = 'ABCDEFGHIKLMNOPRSTUVXYZ/';
  e.textContent = Array.from({ length: n }, (_, i) => (t * (n + 5) > i + 5 ? b[i] || '' : t * (n + 5) > i ? set[(i * 7 + Math.floor(t * 40)) % set.length] : a[i] || '')).join('');
}
const facing = (on) => {
  if (on) body.dataset.device = 'research';
  else delete body.dataset.device;
  $('#role').textContent = ROLE[+on];
  picked(+on);
};
/** The device on the page comes apart round the amber ball, outwards, and the other one is put together from outside in. */
async function rebuild(now) {
  if (busy || !solid) return;
  busy = true;
  sides.setAttribute('aria-busy', true);
  const to = lab?.on ? 0 : 1;
  picked(to);
  try {
    await fetchLab();
  } catch (e) {
    console.warn(e);
    coming = null;
    busy = false;
    picked(1 - to);
    return sides.removeAttribute('aria-busy');
  }
  if (to) {
    go('home', true);
    home?.cancel();
    P.dx = P.dy = P.open = P.dial = 0;
    const [i, j] = [stage.place(172, 480), stage.place(1172, 480)];
    ends = phone() || stage.isLow() ? null : [[Math.min(1.35, (j[0] - i[0]) / 1000), parseFloat($('#title').style.top)]];
  }
  const flat = stage.isFlat(),
    there = flat ? null : stage.part();
  if (ends && !there) ends = null;
  else if (ends) ends[1] = there;
  if (!to) lab.leave();
  $('#title').style.opacity = 1;
  const done = () => {
    P.swap = to;
    facing(!!to);
    if (to) {
      stage.frame(true);
      between();
      lab.enter();
    } else {
      stage.size();
      if (!flat) stage.mood(0);
      between();
    }
    $('main').querySelectorAll('#notes').forEach((e) => (e.style.display = to ? 'none' : ''));
    $('#bar').inert = !!to;
    if (!to) animate([...$$('#notes .link'), '#bar'], { opacity: [0, 1], duration: ms(420), delay: stagger(calm ? 0 : 30), ease: 'out(3)' });
    setHash(to ? 'recorder' : '');
    document.title = TITLE[+to];
    busy = false;
    sides.removeAttribute('aria-busy');
    $('#say').textContent = ROLE[to];
  };
  if (now || calm) return done();
  const t = createTimeline({ onComplete: done });
  if (to) t.add([...$$('#notes .link'), '#bar'], { opacity: 0, duration: 220, ease: 'out(2)' }, 0);
  if (flat) return void t.add('#flat', { opacity: to ? 0 : [0, 1], scale: to ? [1, 1.12] : [1.12, 1], duration: 420, ease: to ? 'in(2)' : 'out(3)' }, 0); // no 3D: the drawing leaves towards the viewer
  t.add(P, { swap: to, duration: 3000, ease: 'linear' }, to ? 60 : 0);
  const w = { t: 0 };
  t.add(w, { t: 1, duration: 900, ease: 'linear', onUpdate: () => letters($('#role'), ROLE[1 - to], ROLE[to], w.t) }, 1050);
}
const side = (to) => to !== +!!lab?.on && rebuild();
tabs.forEach((b, i) => b.addEventListener('click', () => side(i)));
sides.addEventListener('keydown', (e) => {
  const to = { ArrowLeft: 0, ArrowRight: 1, Home: 0, End: 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  e.stopPropagation();
  tabs[to].focus();
  side(to);
});

// ---------- the memory dial ----------
function face() {
  const r = list()[A.sel];
  $('#now').innerHTML = `<p class="n">${A.sel + 1} of ${list().length}</p><h2>${mark(r.code)}${esc(r.title)}</h2><p class="by">${esc(r.org)}, ${esc(r.year)}</p><button type="button" class="btn on" data-open>Open project</button>`;
  const two = (n) => String(n).padStart(2, '0');
  $('#dial .tl').textContent = 'Selected works';
  $('#dial .tr').innerHTML = `Rec ${two(A.sel + 1)} / ${two(list().length)}<br>${esc(KINDS.find((k) => k.records.includes(r)).name)}, ${esc(r.year)}`;
  $('#say').textContent = A.view === 'works' ? `${r.title}, ${r.org}, ${r.year}` : '';
}
/** Puts a section in the orbs, at rest. */
function hold(n, sel = 0) {
  A.set = n;
  A.sel = sel;
  $('#orbs').innerHTML = list().map((r, i) => `<button type="button" data-orb="${i}" aria-label="${esc(r.title)}"></button>`).join('');
  if (!solid) return;
  P.ang = sel * ((Math.PI * 2) / list().length);
  P.grow = 0;
  stage.fill(list());
  stage.show(list()[sel]);
  P.mix = 1;
}
/** Gets the device of a project ready once the choice has rested on it for a moment. */
let hush = 0;
const soon = (r) => {
  clearTimeout(hush);
  if (!held && solid && !navigator.connection?.saveData) hush = setTimeout(() => !A.page && !dive && inside(r) && opening.prepare(r.code), 380);
};
/** From the archives or About me: through the picture into the device, where it is ready in time. */
let asked = null;
function visit(set, i) {
  const r = SETS[set].records[i],
    mine = (asked = {});
  if (calm || !solid || !inside(r)) return open(set, i);
  opening.ready(r.code, 600).then((ok) => mine === asked && !A.page && open(set, i, false, ok && 'push'));
}
let spin = null,
  dive = null; // on the way from the ball into a project
function pick(i, quick) {
  if (dive) return;
  const n = list().length,
    s = stage.slice();
  A.sel = i = mod(i, n);
  spin?.cancel();
  const to = P.ang + (mod(i * s - P.ang + Math.PI, Math.PI * 2) - Math.PI);
  spin = animate(P, { ang: to, duration: ms(quick ? 380 : 720), ease: 'out(4)' });
  const fresh = stage.show(list()[i]);
  if (P.idle === 1) P.mix = 1; // no icon to turn into this one
  else if (fresh) animate(P, { mix: 1, duration: ms(560), ease: 'linear' });
  if (P.idle && A.view !== 'works') animate(P, { idle: 0, duration: ms(700), ease: 'inOut(2)' });
  if (A.view !== 'works') return;
  soon(list()[i]);
  face();
  animate('#now > *', { opacity: [0, 1], y: [8, 0], duration: ms(340), delay: stagger(calm ? 0 : 30), ease: 'out(3)' });
}
// ---------- the archives ----------
const ix = $('#index');
ix.innerHTML = `<div class="tabs" role="tablist" aria-label="Sections">${KINDS.map((k, i) => `<button type="button" role="tab" id="tab${i + 1}" aria-controls="ix-main" data-tab="${i + 1}">${esc(k.name)}<i>${k.records.length}</i></button>`).join('')}</div>
<div id="ix-main" role="tabpanel" tabindex="-1"></div><aside id="peek" aria-live="polite"></aside>`;
function tab(n) {
  A.tab = n;
  A.row = 0;
  $$('#index [data-tab]').forEach((b) => {
    const on = +b.dataset.tab === n;
    b.setAttribute('aria-selected', on);
    b.classList.toggle('on', on);
    b.tabIndex = on ? 0 : -1;
  });
  const main = $('#ix-main');
  main.setAttribute('aria-labelledby', 'tab' + n);
  main.innerHTML = `<ul>${SETS[n].records.map((r, i) => `<li><button type="button" data-row="${i}"><b>${mark(r.code, true) || '<svg class="mark"></svg>'}${esc(r.title)}</b><span>${esc(r.org)}</span><i>${esc(r.year)}</i></button></li>`).join('')}</ul>`;
  peek(0);
  main.scrollTop = 0;
}
/** A project's picture, or the contour map grown from its code. */
function art(r, w = 960, h = 600) {
  if (r.img) return Object.assign(new Image(), { src: `media/${r.img}.webp`, alt: '' });
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }),
    g = c.getContext('2d');
  g.fillStyle = '#1d2026';
  g.fillRect(0, 0, w, h);
  contours(g, w / 2, h / 2, h * 0.62, r.code, 0, { fg: 'rgba(255,190,120,.75)', dim: 'rgba(226,230,238,.28)' });
  return c;
}
function peek(i) {
  const r = SETS[A.tab].records[i];
  A.row = i;
  $$('#ix-main [data-row]').forEach((b, j) => b.toggleAttribute('data-on', j === i));
  $('#peek').innerHTML = `<div class="art tint"></div>${r.big ? `<p class="fig"><b>${esc(r.big)}</b> ${esc(r.bigL)}</p>` : ''}<p>${esc(r.big ? r.role || '' : r.line || r.role || r.org)}</p>`;
  $('#peek .art').append(art(r));
  if (A.view === 'index') soon(r);
}
/** Lays the list, or the words of the dial, in the glass of the device. */
function fit() {
  const put = (s, p) => ['left', 'top', 'width', 'height'].forEach((k) => (s[k] = p ? p[k] + 'px' : ''));
  body.toggleAttribute('data-full', stage.isFull());
  put(ix.style, solid && !phone() && stage.pane());
  put($('#dial').style, solid && !stage.isFull() && stage.pane());
}
tab(1);

// ---------- a project, as a full page ----------
const page = $('#page');
let turn = null,
  opener = null;
const say = (s) => esc(s).replace(/\[\[(\w+)\|(.+?)\]\]/g, '<button type="button" class="to" data-to="$1">$2</button>'); // [[CC4|text]] leads to another project
document.head.append(Object.assign(document.createElement('style'), { textContent: SCREEN + screenCss + aromaCss }));
const shot = ([f, cap, alt]) => {
  if (SCREENS[f]) return `<figure class="${SCREENS[f].w / SCREENS[f].h < 1.05 ? 'tall' : ''}">${screen(f, esc(alt))}<figcaption>${esc(cap)}</figcaption></figure>`;
  const film = VIDEO[f],
    [w, h] = film || SIZE[f],
    size = `width="${w}" height="${h}"`;
  return `<figure class="${w / h < 1.05 ? 'tall' : ''}">${film ? `<video src="media/study/${f}.mp4" poster="media/study/${f}.jpg" ${size} muted loop playsinline preload="none" ${calm ? 'controls' : ''} aria-label="${esc(alt)}"></video>` : `<img src="media/study/${f}.webp" ${size} loading="lazy" alt="${esc(alt)}">`}<figcaption>${esc(cap)}</figcaption></figure>`;
};
const no = (n) => String(n).padStart(2, '0');
const part = (s, n) => `<section class="part${s.pics?.length === 1 ? ' one' : ''}"><h2><i>${no(n + 1)}</i>${esc(s.h)}</h2><div class="text">${s.p.map((t) => `<p>${say(t)}</p>`).join('')}${s.list ? `<ul>${s.list.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('')}</ul>` : ''}</div>${s.pics ? `<div class="pics${s.pics.length === 3 ? ' three' : ''}">${s.pics.map(shot).join('')}</div>` : ''}</section>`;
// films run only while they are in view
const seen = new IntersectionObserver((all) => all.forEach(({ target: v, isIntersecting: on }) => (on ? v.play().catch(() => {}) : v.pause())), { root: $('#page'), threshold: 0.25 });
/** The side column marks the part being read, and a press goes to it. */
const reading = () => {
  const n = Math.max(0, $$('#sheet .part').findLastIndex((e) => e.getBoundingClientRect().top < innerHeight * 0.4));
  $$('#sheet [data-part]').forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
};
page.addEventListener('scroll', reading, { passive: true });
page.addEventListener('click', (e) => {
  const b = e.target.closest('[data-part]');
  if (b) $$('#sheet .part')[b.dataset.part].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
/** Whether a project opens inside its 3D device. Without WebGL it opens as the others do. */
const inside = (r) => opening.suits(r.code) && !stage.isFlat() && !query.has('flat');
function fillPage(r) {
  const all = SETS[A.page.set].records,
    i = all.indexOf(r),
    [a, b] = [all[mod(i - 1, all.length)], all[mod(i + 1, all.length)]],
    study = STUDIES[r.code] || {},
    facts = [['For', r.org], ['Year', r.year], ['Role', r.role], ...(study.facts || [])].filter(([, v]) => v),
    story = study.sections ? [] : [['Problem', r.problem], ['What I did', r.did], ['Result', r.result]].filter(([, v]) => v), // a full case study tells these itself
    more = [...(r.url ? [[r.link || 'Read the case study', r.url]] : []), ...(r.more || [])];
  page.setAttribute('aria-label', r.title);
  document.title = `${r.title}, Issac Ting`;
  const parts = study.sections || [],
    line = r.line || (parts.length && `${r.problem} ${r.did}`),
    figures = study.figures || (r.big ? [[r.big, r.bigL]] : []);
  const deep = inside(r),
    short = (deep && opening.HEROES[r.code].line) || line,
    name = `<div class="name"><p class="tag">${esc(KINDS.find((k) => k.records.includes(r)).name)}</p><h1 tabindex="-1"${r.title.length > 16 ? ' data-long' : ''}>${esc(r.title)}</h1>${mark(r.code)}${short ? `<p class="line">${esc(short)}</p>` : ''}</div>`,
    side = parts.length ? `<div class="side"><nav aria-label="On this page"><p class="tag">On this page</p>${parts.map((s, n) => `<button type="button" data-part="${n}"><span>${no(n + 1)}</span>${esc(s.h)}</button>`).join('')}</nav></div>
` : '',
    picture = r.img ? `<figure class="hero"${r.left ? ' data-left' : ''}${r.ground && !r.wide ? ' data-whole' : ''}${r.ground ? ` style="--ground:${r.ground}"` : ''}><div class="shot">${r.code === 'ARO' ? aroma : FILM[r.code] ? `<video src="${FILM[r.code][0]}" poster="${FILM[r.code][1]}" muted loop playsinline ${calm ? 'controls' : 'autoplay'} aria-label="${esc(r.title)}"></video>` : `<img src="media/${r.img}.webp" alt="${esc(r.title)}">`}<fui-tick-row count="81" major="10"></fui-tick-row></div></figure>` : '',
    list = `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  opening.unmount();
  $('#sheet').innerHTML = `${deep ? opening.stage(r.code, name) : ''}${side}<div class="main">${deep ? list : `<section class="lead">
${picture}
${name}
${list}
</section>`}
${figures.length ? `<ul class="figures">${figures.map(([n, l]) => `<li><b>${esc(n)}</b>${esc(l)}</li>`).join('')}</ul>` : ''}
${story.length ? `<div class="story">${story.map(([k, v]) => `<section><h2>${k}</h2><p>${esc(v)}</p></section>`).join('')}</div>` : ''}
${parts.map(part).join('')}
${more.length ? `<div class="links">${more.map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k)}${cap('out')}</a>`).join('')}</div>` : ''}
<nav aria-label="More projects"><button type="button" data-turn="-1">${cap('previous')}${mark(a.code)}<span>Previous<b>${esc(a.title)}</b></span></button><button type="button" data-turn="1"><span>Next<b>${esc(b.title)}</b></span>${mark(b.code)}${cap('next')}</button></nav></div>`;
  $('#where').textContent = `${SETS[A.page.set].name}, ${i + 1} of ${all.length}`;
  page.scrollTop = 0;
  if (deep) opening.mount(r.code), setTimeout(() => A.page?.r === r && [a, b].forEach((q) => opening.fetch(q.code)), held ? 0 : 1600);
  $('#sheet [data-part]')?.setAttribute('aria-current', 'true');
  seen.disconnect();
  if (!calm) $$('#sheet .part video').forEach((v) => seen.observe(v));
}
const clip = { t: 0, r: 0, b: 0, l: 0, c: 0 },
  cut = () => (page.style.clipPath = `inset(${clip.t}px ${clip.r}px ${clip.b}px ${clip.l}px round ${clip.c}px)`),
  hole = ({ x, y, w, h, c }) => ({ t: y, r: innerWidth - x - w, b: innerHeight - y - h, l: x, c });
/** Where a project comes from, and where it goes back to: its orb, its picture in the archives, or its row. */
function source(set, i) {
  const work = A.view === 'about' && $(`[data-work="${set},${i}"]`);
  if (work) {
    const b = work.getBoundingClientRect();
    return hole({ x: b.left - 8, y: b.top, w: b.width + 16, h: b.height, c: 8 });
  }
  if (A.view === 'index') {
    const e = phone() ? $('#ix-main [data-on]') : $('#peek .art'),
      b = (e || ix).getBoundingClientRect();
    return hole({ x: b.left, y: b.top, w: b.width, h: b.height, c: 8 });
  }
  if (!solid) return hole({ x: innerWidth / 2 - 40, y: innerHeight / 2 - 40, w: 80, h: 80, c: 40 });
  const o = stage.eye();
  return hole({ x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2, c: o.r });
}
const quiet = (on) => {
  $('main').inert = $('#bar').inert = on;
};
/** From the dial: the ball clears and grows until the project's picture stands in it, and the page opens out of that picture. */
function enter(set, i) {
  if (dive) return;
  if (calm || !solid || A.view !== 'works' || !SETS[set].records[i].img) return open(set, i);
  run?.complete();
  spin?.complete();
  roll?.cancel();
  lean?.cancel();
  const near = Math.round(P.yaw / Math.PI) * Math.PI;
  dive = createTimeline()
    .add(words('works'), { opacity: 0, duration: 240, ease: 'out(2)' }, 0)
    .add(P, { yaw: near, pitch: 0, lx: 0, ly: 0, duration: 420, ease: 'out(3)' }, 0)
    .add(P, { memo: 1, duration: 760, ease: 'inOut(1.7)' }, 0)
    .call(() => {
      const r = SETS[set].records[i],
        mine = dive;
      if (!inside(r)) return open(set, i, false, 'scan');
      opening.ready(r.code, 1500).then((ok) => mine === dive && open(set, i, false, ok && 'push')); // the ball waits for the device, not for long
    }, 740);
}
/**
 * The project's picture on its way into the case study: it fills the window, shrinks to the place of the opening picture (`.shot`) as a
 * print in greys, and a line runs down it and leaves the finished opening behind. It only needs the box of `.shot`, whatever is in it.
 */
function scanner(r) {
  const at = $('#sheet .shot'),
    b = at.getBoundingClientRect(),
    own = at.querySelector('img, video'),
    look = own && getComputedStyle(own),
    src = FILM[r.code]?.[1] ?? `media/${r.img}.webp`,
    e = document.createElement('div');
  e.className = 'scan';
  e.innerHTML = `<div><img src="${src}" alt=""><img src="${src}" alt=""></div><i></i>`;
  const [box, line] = e.children;
  box.style.background = getComputedStyle(at).background;
  for (const m of box.children) Object.assign(m.style, { objectFit: look?.objectFit ?? 'contain', objectPosition: look?.objectPosition ?? '' });
  const v = { t: 0, s: 0 }, // from the window to the opening, and down the opening
    put = () => {
      const q = 1 - v.t,
        h = b.height + (innerHeight - b.height) * q,
        y = b.top * v.t;
      Object.assign(e.style, { left: b.left * v.t + 'px', top: y + 'px', width: b.width + (innerWidth - b.width) * q + 'px', height: h + 'px' });
      box.style.clipPath = `inset(${(v.s * 100).toFixed(2)}% 0 0)`;
      line.style.transform = `translateY(${(v.s * h).toFixed(1)}px)`;
      line.style.opacity = Math.min(1, v.s * 14, (1 - v.s) * 14);
    };
  put();
  return { e, v, put, grey: box.lastChild };
}
function open(set, i, now, scanned) {
  const r = SETS[set].records[i];
  opener = document.activeElement;
  A.page = { set, i, r };
  fillPage(r);
  window.gtag?.('event', 'project_open', { project: r.code, project_title: r.title }); // only there on the live site
  const cover = $('#cover');
  if (!scanned) cover.replaceChildren(art(r, 1280, 800));
  turn?.cancel();
  page.hidden = false;
  page.style.opacity = 1;
  quiet(true);
  setHash(key(r), !now);
  const parts = [$('#page header'), ...$('#sheet').children];
  Object.assign(clip, source(set, i));
  cut();
  if (scanned === 'push') {
    // through the ball stands the device; the camera goes on into its screen
    const v = { k: -0.12 },
      rest = [parts[0], $('#sheet .stage .name')];
    const far = A.view !== 'works'; // out of a picture, not out of the ball
    cover.replaceChildren(...(far ? [art(r, 1280, 800)] : []));
    opening.camera(v.k);
    turn = createTimeline({
      onComplete: () => {
        page.style.clipPath = '';
        P.memo = P.yaw = 0;
        dive = null;
        opening.camera(null);
      },
    })
      .set(rest, { opacity: 0 }, 0)
      .set(cover, { display: far ? 'block' : 'none', opacity: 1 }, 0)
      .add(clip, { t: 0, r: 0, b: 0, l: 0, c: 0, duration: 520, ease: 'inOut(2.6)', onUpdate: cut }, 0)
      .add(cover, { opacity: 0, duration: 260, ease: 'linear' }, 200)
      .set(cover, { display: 'none' }, 470)
      .add(v, { k: 1, duration: 1050, ease: 'inOut(3)', onUpdate: () => opening.camera(v.k) }, 240)
      .add(rest[0], { opacity: [0, 1], duration: 420, ease: 'out(2)' }, 1060)
      .add(rest[1], { opacity: [0, 1], y: [60, 0], duration: 560, ease: 'out(4)' }, 1060)
      .call(() => $('#sheet h1').focus({ preventScroll: true }), 1080);
    return;
  }
  if (scanned) {
    const { e, v, put, grey } = scanner(r),
      rest = [parts[0], ...$$('#sheet > .side, #sheet .lead > :not(.hero), #sheet .main > :not(.lead)')];
    cover.replaceChildren(e);
    turn = createTimeline({
      onComplete: () => {
        page.style.clipPath = '';
        P.memo = P.yaw = 0;
        dive = null;
      },
    })
      .set(rest, { opacity: 0 }, 0)
      .set(cover, { opacity: 1, display: 'block' }, 0)
      .add(clip, { t: 0, r: 0, b: 0, l: 0, c: 0, duration: 480, ease: 'inOut(2.6)', onUpdate: cut }, 0)
      .add(grey, { opacity: [0, 1], duration: 360, ease: 'linear' }, 160)
      .add(v, { t: 1, duration: 560, ease: 'inOut(3)', onUpdate: put }, 400)
      .add(v, { s: 1, duration: 760, ease: 'inOut(1.4)', onUpdate: put }, 960)
      .add(rest, { opacity: [0, 1], y: [18, 0], duration: 520, delay: stagger(45), ease: 'out(4)' }, 860)
      .call(() => $('#sheet h1').focus({ preventScroll: true }), 870)
      .set(cover, { display: 'none' }, 1740);
    return;
  }
  turn = createTimeline({ onComplete: () => (page.style.clipPath = '') })
    .set(parts, { opacity: 0 }, 0)
    .set(cover, { opacity: 1, display: 'block' }, 0)
    .add(clip, { t: 0, r: 0, b: 0, l: 0, c: 0, duration: ms(680), ease: 'inOut(3.4)', onUpdate: cut }, 0)
    .add(cover, { opacity: 0, duration: ms(320), ease: 'linear' }, ms(400))
    .add(parts, { opacity: [0, 1], y: [22, 0], duration: ms(560), delay: stagger(calm ? 0 : 45), ease: 'out(4)' }, ms(470))
    .set(cover, { display: 'none' }, ms(740))
    .call(() => $('#sheet h1').focus({ preventScroll: true }), ms(480));
  if (now) turn.complete();
}
/** Closing always comes back to the device: to the archives in its glass, or to the device itself. */
function close(back) {
  if (!A.page) return;
  const { set, r } = A.page,
    cover = $('#cover');
  $$('#page video').forEach((v) => v.pause());
  A.page = dive = null;
  opening.unmount();
  document.title = TITLE[0];
  turn?.cancel();
  $$('#sheet .lead > *, #sheet .stage .name, #sheet .main > *').forEach((e) => (e.style.opacity = ''));
  if (A.view === 'works') {
    go('home', true);
    engine.update(tick);
    stage.frame(true);
    overlay();
  } else if (A.view === 'index' && set === A.tab) peek(SETS[set].records.indexOf(r));

  setHash(LINK[A.view] ?? A.view);
  if (!back && history.state?.page) {
    skip = true;
    history.back();
  }
  cover.replaceChildren(art(r, 1280, 800));
  Object.assign(clip, { t: 0, r: 0, b: 0, l: 0, c: 0 });
  turn = createTimeline({
    onComplete: () => {
      page.hidden = true;
      page.style.clipPath = '';
    },
  })
    .set(cover, { display: 'block' }, 0)
    .add(cover, { opacity: [0, 1], duration: ms(200), ease: 'linear' }, 0)
    .add(clip, { ...source(set, SETS[set].records.indexOf(r)), duration: ms(620), ease: 'inOut(3.4)', onUpdate: cut }, ms(90))
    .add(page, { opacity: 0, duration: ms(180), ease: 'linear' }, ms(620));
  quiet(false);
  (opener?.isConnected && opener.checkVisibility?.() ? opener : A.view === 'index' ? $('#ix-main [data-on]') || $('#ix-main') : marks[0]).focus({ preventScroll: true });
}
let skip = false;
function leaf(d) {
  swap(A.page.set, mod(A.page.i + d, SETS[A.page.set].records.length), d);
}
/** From a link inside a case study to another project. */
function jump(code) {
  const set = SETS.findIndex((s, n) => n && s.records.some((r) => r.code === code));
  swap(set, SETS[set].records.findIndex((r) => r.code === code), 1);
}
function swap(set, i, d) {
  dive = null;
  const all = SETS[set].records,
    parts = [...$('#sheet').children];
  turn?.complete();
  page.style.clipPath = '';
  turn = createTimeline()
    .add(parts, { opacity: 0, x: -24 * d, duration: ms(180), ease: 'in(2)' })
    .call(() => {
      Object.assign(A.page, { set, i, r: all[i] });
      fillPage(all[i]);
      setHash(key(all[i]));
      $('#sheet h1').focus({ preventScroll: true });
      const deep = !calm && inside(all[i]) && $('#sheet .stage'),
        now = A.page;
      animate('#sheet > *', { opacity: [0, 1], x: [36 * d, 0], duration: ms(480), delay: stagger(calm ? 0 : 40), ease: 'out(4)' });
      if (!deep) return;
      // the next device comes in, and the camera goes on into its screen
      const v = { k: -0.06 },
        box = deep.querySelector('.world');
      box.style.opacity = 0;
      opening.ready(all[i].code, 1200).then((ok) => {
        if (A.page !== now || now.i !== i || now.set !== set || !box.isConnected) return;
        if (ok) opening.camera(v.k);
        turn = createTimeline({ onComplete: () => opening.camera(null) }).add(box, { opacity: [0, 1], duration: 320, ease: 'linear' }, 0);
        if (ok) turn.add(v, { k: 1, duration: 1000, ease: 'inOut(3)', onUpdate: () => opening.camera(v.k) }, 160);
      });
    });
}
addEventListener('popstate', () => {
  if (skip) return void (skip = false);
  if (A.page) close(true);
  else route(false);
});

// ---------- links: #works, #archives, #about, or a project's code ----------
function route(now) {
  const h = here();
  if ((h === 'recorder') !== !!lab?.on && !busy) {
    if (h === 'recorder') return rebuild(now);
    rebuild(true).then(() => route(now));
    return;
  }
  if (h === 'recorder') return;
  if (h === 'archives' || h in boxes) return go(h === 'archives' ? 'index' : h, now);
  for (let s = 1; s < SETS.length; s++) {
    if (SETS[s].id === h) {
      tab(s);
      return go('index', now);
    }
    const i = SETS[s].records.findIndex((r) => key(r) === h);
    if (i >= 0) return open(s, i, now);
  }
  if (!h) go('home', now);
}

// ---------- pressing, dragging, keys ----------
document.addEventListener('click', (e) => {
  const at = (k) => e.target.closest?.(`[data-${k}]`)?.dataset[k];
  let v;
  if ((v = at('go')) != null) v === 'turn' ? pick(A.sel + 1) : go(v);
  else if ((v = at('orb')) != null) +v === A.sel ? enter(A.set, A.sel) : pick(+v);
  else if (at('open') != null) enter(A.set, A.sel);
  else if ((v = at('work')) != null) visit(...v.split(',').map(Number));
  else if ((v = at('tab')) != null) {
    tab(+v);
    animate('#ix-main li, #ix-main > :not(ul), #peek > *', { opacity: [0, 1], y: [8, 0], duration: ms(320), delay: stagger(calm ? 0 : 18), ease: 'out(3)' });
  } else if ((v = at('row')) != null) {
    peek(+v);
    visit(A.tab, +v);
  } else if ((v = at('to')) != null) jump(v);
  else if ((v = at('turn')) != null) leaf(+v);
  else if (at('close') != null) close();
});
for (const n of ['pointerover', 'focusin'])
  ix.addEventListener(n, (e) => {
    const b = e.target.closest('[data-row]');
    if (!b || +b.dataset.row === A.row || (n === 'pointerover' && e.pointerType !== 'mouse')) return;
    peek(+b.dataset.row);
    animate('#peek > *', { opacity: [0.2, 1], duration: ms(240), ease: 'out(2)' });
  });
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || lab?.on || busy) return;
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
    v = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'Escape') return A.page ? close() : go('home');
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('#notes .link')) {
    e.preventDefault();
    return e.target.dataset.go === 'turn' ? pick(A.sel + 1) : go(e.target.dataset.go);
  }
  if (A.page) return d && leaf(d);
  if (A.view === 'works' && d) pick(A.sel + d);
  if (A.view !== 'index') return;
  if (d && e.target.role !== 'tabpanel') {
    const o = KINDS.map((k, i) => i + 1);
    tab(o[mod(o.indexOf(A.tab) + d, o.length)]);
    $(`#tab${A.tab}`).focus();
  }
  if (v && A.tab) {
    e.preventDefault();
    $(`#ix-main [data-row="${mod(A.row + v, SETS[A.tab].records.length)}"]`).focus();
  }
});
const cv = $('#gl');
const knob = (n) => n === 'knobA' || n === 'knobB';
let grab = null,
  home = null,
  roll = null, // the ball, coming to rest
  lean = null;
const onBall = (e) => (A.view === 'home' || A.view === 'works') && !stage.isFlat() && Math.hypot(...stage.reach(e.clientX, e.clientY)) < 1;
/** The ball turns its face a little towards the pointer. */
function leaning(e) {
  const [x, y] = e ? stage.reach(e.clientX, e.clientY) : [0, 0],
    near = e && Math.hypot(x, y) < 2.4 && (A.view === 'home' || A.view === 'works');
  if (calm || (!near && !P.lx && !P.ly)) return;
  lean?.cancel();
  lean = animate(P, { lx: near ? x * 0.13 : 0, ly: near ? y * 0.13 : 0, duration: 420, ease: 'out(3)' });
}
const poke = (on) => animate(P, { poke: +on, duration: ms(on ? 120 : 620), ease: on ? 'out(3)' : calm ? 'linear' : 'outElastic(1,.5)' });
cv.addEventListener('pointerdown', (e) => {
  if (!solid || e.button) return;
  grab = { x: e.clientX, y: e.clientY, on: stage.under(e), far: 0, v: 0, t: e.timeStamp };
  cv.setPointerCapture(e.pointerId);
  if (onBall(e)) {
    grab.ball = { r: stage.eye().r, x: 0 };
    roll?.cancel();
    poke(true);
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!solid) return;
  if (!grab && e.pointerType === 'mouse') leaning(e);
  if (!grab) return void (cv.dataset.on = e.pointerType === 'mouse' ? stage.under(e)?.replace(/\d/, '') || '' : '');
  const x = e.clientX - grab.x,
    y = e.clientY - grab.y;
  grab.far += Math.abs(x) + Math.abs(y);
  if (grab.far < 6) return;
  cv.dataset.on = 'held';
  if (grab.ball) {
    const { ball } = grab,
      dt = Math.max(8, e.timeStamp - grab.t);
    P.yaw += x / ball.r;
    P.pitch = Math.min(1.3, Math.max(-1.3, P.pitch + y / ball.r));
    ball.x = ball.x * 0.5 + (x / ball.r / dt) * 0.5;
    return void Object.assign(grab, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  }
  spin?.cancel();
  if (A.view === 'works' || knob(grab.on)) {
    const c = stage.spot(0, 0, 1.3),
      a = knob(grab.on) ? (x - y) * 0.012 : mod(Math.atan2(grab.y - c[1], grab.x - c[0]) - Math.atan2(e.clientY - c[1], e.clientX - c[0]) + Math.PI, Math.PI * 2) - Math.PI;
    P.ang += a;
    grab.v = a / Math.max(8, e.timeStamp - grab.t);
  } else {
    home?.cancel();
    P.dx = Math.min(46, Math.max(-46, P.dx - x * 0.22));
    P.dy = Math.min(34, Math.max(-8, P.dy + y * 0.16));
  }
  Object.assign(grab, { x: e.clientX, y: e.clientY, t: e.timeStamp });
});
let tapped = null; // acts on click, not on lift: otherwise the same tap also lands on whatever just opened under the finger
const drop = () => {
  if (!grab) return;
  tapped = grab.far < 6 ? grab.on : null;
  if (grab.ball) poke(false);
  if (grab.far >= 6) {
    // the ball rolls on and comes to rest with an icon in front: there is one on its back too
    if (grab.ball) roll = animate(P, { yaw: Math.round((P.yaw + grab.ball.x * 520) / Math.PI) * Math.PI, pitch: 0, duration: ms(1500), ease: 'out(4)' });
    else if (A.view === 'works' || knob(grab.on)) pick(Math.round((P.ang + grab.v * 140) / stage.slice()));
    else home = animate(P, { dx: 0, dy: 0, ease: calm ? 'linear' : spring({ bounce: 0.18, duration: 700 }), duration: 1, delay: ms(500) });
  }
  cv.dataset.on = '';
  grab = null;
};
cv.addEventListener('pointerup', drop);
cv.addEventListener('pointerleave', () => leaning());
cv.addEventListener('pointercancel', drop);
cv.addEventListener('click', () => {
  const h = tapped;
  tapped = null;
  if (!h) return;
  if (knob(h)) pick(A.sel + (h === 'knobA' ? 1 : -1));
  else if (h === 'core') go(A.view === 'about' ? 'home' : 'works');
  else if (h === 'clip') go(A.view === 'about' ? 'home' : 'about');
  else if (h === 'orb') enter(A.set, A.sel);
  else if (h.startsWith('lens')) {
    const i = +h[4];
    if (A.view !== 'works') {
      if (i !== A.sel) pick(i);
      go('works');
    } else if (i === A.sel) enter(A.set, i);
    else pick(i);
  } else go(h);
});
let wheel = 0;
cv.addEventListener('wheel', (e) => {
  if (A.view !== 'works') return;
  e.preventDefault();
  wheel += e.deltaY;
  if (Math.abs(wheel) > 60) {
    pick(A.sel + Math.sign(wheel), true);
    wheel = 0;
  }
}, { passive: false });

// ---------- the words that stand on the device move with it ----------
const lines = $$('#calls path'),
  dots = $$('#calls circle'),
  names = $$('#about li');
/** Where the name stands on the page, for the metal one in the 3D. */
const heading = $('#title h1');
function caption() {
  const t = $('#title').style;
  if (t.display === 'none' || body.classList.contains('lab-in')) return null;
  const b = heading.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height * 0.492, size: b.height, o: +(heading.style.opacity || 1) }; // .492: the middle of the capitals
}
stage.onPose(
  () => (lab?.on || overlay(), caption()),
  () => $('#title').style.cssText + heading.style.opacity + body.classList.contains('lab-in'),
);
function overlay() {
  if (P.swap) return between();
  if (A.view === 'home') {
    const [o, i, j] = [stage.place(172, 480), stage.place(1172, 480), stage.place(172, 180)],
      a = (i[0] - o[0]) / 1000,
      b = (i[1] - o[1]) / 1000,
      c = (o[0] - j[0]) / 300,
      d = (o[1] - j[1]) / 300;
    $('#notes').style.transform = `matrix(${[a, b, c, d, o[0] - a * 172 - c * 480, o[1] - b * 172 - d * 480].map((x) => +x.toFixed(5)).join()})`;
    $('#notes').style.setProperty('--k', Math.max(1, 1 / a).toFixed(3)); // never smaller than 13 px
    if (!P.dx && !phone() && !stage.isLow()) {
      $('#title').style.setProperty('--s', Math.min(1.35, a).toFixed(3));
      $('#title').style.top = Math.max(20, stage.place(672, 84)[1]).toFixed(1) + 'px';
    }
  }
  if (A.view === 'works') {
    const n = list().length,
      box = $('#dial');
    $$('#orbs button').forEach((b, i) => {
      const t = (i * Math.PI * 2) / n - P.ang,
        [x, y] = stage.pod(t);
      b.style.transform = `translate(${(x - box.offsetLeft).toFixed(1)}px,${(y - box.offsetTop).toFixed(1)}px) translate(-50%,-50%)`;
    });
  }
  if (A.view === 'about') {
    const at = stage.joints(),
      box = $('#about'),
      left = box.offsetLeft;
    HOLDS.forEach((n, i) => {
      const [x, y] = at[n],
        h = names[i].offsetTop - box.scrollTop + 24,
        seen = h > 0 && h < box.clientHeight; // a row scrolled out of sight loses its line
      lines[i].setAttribute('d', seen ? `M${left - 8} ${h + box.offsetTop}h-38L${x.toFixed(1)} ${y.toFixed(1)}` : '');
      dots[i].setAttribute('cx', x);
      dots[i].setAttribute('cy', y);
    });
  }
}
$('#about').addEventListener('scroll', () => solid && overlay(), { passive: true });
names.forEach((n, i) => {
  const lit = (on) => () => [lines[i], dots[i]].forEach((e) => e.toggleAttribute('data-on', on));
  for (const e of ['pointerenter', 'focusin']) n.addEventListener(e, lit(true));
  for (const e of ['pointerleave', 'focusout']) n.addEventListener(e, lit(false));
});
addEventListener('resize', () => {
  if (solid) {
    stage.size();
    fit();
  }
  bar();
});

// ---------- the clock ----------
let tick = performance.now(),
  last = tick,
  slow = 0,
  rest = 0,
  moves = 0, // pictures drawn one after another
  best = 1; // the sharpness this machine can move at
function loop(t) {
  requestAnimationFrame(loop);
  const took = t - last;
  last = tick = t;
  engine.update(t);
  if (!solid || (A.page && turn?.completed)) return;
  // a new sharpness clears the canvas, so it is set before the drawing, never after it, and only once something is moving
  if (moves > 1 && stage.quality() !== best) stage.size(best);
  if (lab?.on ? lab.frame(Math.min(0.05, took / 1000)) : stage.frame()) {
    rest = 0;
    moves++;
    // drop some sharpness while moving if the machine can't keep up; at rest the picture is drawn once more in full
    slow = took > 26 && took < 2500 ? slow + (took > 60 ? 3 : 1) : Math.max(0, slow - 0.5);
    if (slow > 8 && best > 0.45) {
      best = Math.max(0.45, best * (took > 60 ? 0.6 : 0.78));
      slow = 0;
    }
  } else if (((moves = 0), ++rest === 12) && stage.quality() !== 1) {
    stage.size(1);
    if (lab?.on) {
      lab.frame(0);
      lab.V.dirty = 0; // that was the last picture: another would start at the lower sharpness again
    } else stage.frame();
    rest = 13;
  }
}

// ---------- start ----------
for (const v in boxes) show(v, v === 'home');
hold(0);
bar();
face();
/** The device in SVG, where the 3D does not start or stops on the way. */
function sketch() {
  body.classList.add('flat');
  body.classList.remove('lit');
  stage.sketch($('#flat'), list());
}
cv.addEventListener('webglcontextlost', () => {
  if (stage.isFlat()) return;
  sketch();
  if (busy) P.swap = +(document.body.dataset.device === 'research');
  ends = null;
  lab?.plain();
  if (solid) stage.frame(true);
});
/** Waits for the line drawing of the loading page: building the 3D holds up the page, and would stop the pen half way. */
const traced = () => (calm || held || here() ? null : Promise.race([Promise.all($('#trace').getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === 1).map((a) => a.finished)), new Promise((r) => setTimeout(r, 2000))]).catch(() => {}));
const ready = (async () => {
  try {
    await Promise.race([Promise.all(['300 88px "Chakra Petch"', '400 88px "Chakra Petch"', '500 12px "JetBrains Mono"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    await traced();
    if (query.has('flat')) throw 'drawn in SVG, as asked';
    await stage.start(cv);
    await stage.warm(SETS[0].records);
  } catch (e) {
    console.warn(e);
    sketch(); // no WebGL
  }
  solid = true;
  hold(0);
  P.grow = 1;
  route(true);
  if (solid) stage.frame(true); // the first picture is slow (shaders): make it before anything is seen
  body.classList.add('ready');
  body.classList.toggle('lit', solid && !stage.isFlat());
  setTimeout(() => $('#trace').remove(), 1500); // the lines have turned into the device
  if (!solid) return;
  if (!here() && !calm && !held) {
    // the device stands where its line drawing was, and its core runs up
    P.ang = -Math.PI;
    animate(P, { ang: 0, duration: 2200, ease: 'inOut(3)' });
    animate('#notes .link', { opacity: [0, 1], duration: 600, delay: stagger(90, { start: 500 }), ease: 'out(2)' });
  }
  // the other pictures go to the graphics card one by one, while nothing moves
  const queue = navigator.connection?.saveData ? [] : [...ALL];
  const prepare = () => {
    const r = list()[A.sel];
    if (!A.page && inside(r) && !navigator.connection?.saveData) opening.prepare(r.code);
  };
  const next = () => {
    if (!queue.length) return void prepare();
    if (document.hidden || rest < 12) return void setTimeout(next, 300);
    stage.upload(queue.shift());
    setTimeout(next, 60);
  };
  if (!held) setTimeout(next, 1500);
  // then the other device, so that the switch answers at once
  const ahead = () => (queue.length || document.hidden || rest < 12 || busy ? setTimeout(ahead, 500) : fetchLab().catch(() => (coming = null)));
  if (!held && !navigator.connection?.saveData) setTimeout(ahead, 2500);
})();
if (!held) requestAnimationFrame((t) => ((last = t), loop(t)));
window.portfolio = {
  ready,
  A,
  P,
  go,
  pick,
  open,
  close,
  find: (n) => (lab?.on ? lab.find(n) : stage.find(n)),
  swap: rebuild,
  stage,
  get lab() {
    return lab;
  },
  opening,
  get busy() {
    return busy;
  },
  info: stage.info,
  // runs the clock forward and draws the last frame
  step(n, d = 16) {
    for (let i = 0; i < n; i += d) engine.update((tick += d));
    if (lab?.on) lab.run(n);
    else if (solid) stage.frame(!A.page);
  },
};
