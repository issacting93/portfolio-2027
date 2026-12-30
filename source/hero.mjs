// Takes the case study hero device over from sites/hero-device:   node source/hero.mjs <folder of sites/hero-device>
// Copies its scripts and its part of the kit to js/hero/ and the screens of the projects in js/opening.js to media/hero/, and adds
// `view`: the camera led from outside, for the push into the screen and back out, and `show`: other screens in the same device. Stops if hero.js no longer has the lines it changes.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const from = process.argv[2] + '/source',
  to = new URL('./js/hero', import.meta.url).pathname,
  media = new URL('./media/hero', import.meta.url).pathname,
  CODES = ['cc4', 'ioi', 'emb', 'hcv', 'stp', 'fui', 'rel', 'frg', 'bik'];
rmSync(to, { recursive: true, force: true });
mkdirSync(to + '/kit/js', { recursive: true });
mkdirSync(to + '/kit/lib', { recursive: true });
rmSync(media, { recursive: true, force: true });
mkdirSync(media, { recursive: true });
cpSync(from + '/js', to + '/js', { recursive: true, filter: (f) => !f.endsWith('page.js') });
cpSync(from + '/kit/js', to + '/kit/js', { recursive: true });
cpSync(from + '/kit/lib/BufferGeometryUtils.js', to + '/kit/lib/BufferGeometryUtils.js');
cpSync(from + '/hero.css', to + '/hero.css');
for (const d of ['screens', 'posters']) for (const f of readdirSync(`${from}/${d}`)) if (CODES.some((c) => (d === 'posters' ? f === c + '.webp' : f.startsWith(c + '-')))) cpSync(`${from}/${d}/${f}`, `${media}/${d === 'posters' ? 'still-' : ''}${f}`);

let s = readFileSync(to + '/js/hero.js', 'utf8');
const put = (a, b) => {
  if (s.split(a).length !== 2) throw new Error('hero.js has changed here: ' + a);
  s = s.replace(a, () => b);
};
put('flat = diving ?', 'flat = led ? clamp((led.k - .8) / .2) : diving ?');
// led: { k, box, fill } from view()
put('  let unit = 1, seated = -1;', `  // k: 0 shows all of the device in the middle of \`box\`, 1 lays its screen over \`fill\`, from the top left corner (\`ax\` .5: from the middle of the top); both in px of the hero. In between the camera moves in a straight line.
  let led = null, asleep = false, slow = 0, soft = 1, rested = 0;
  const lead = V(0, 0, 0);
  function push(yaw, pitch) {
    const { k, box: q, fill: f } = led, b = dev.box, s0 = fitTo(b, q.w * Math.max(.7, 1 - 28 / q.w), q.h - 36), s1 = Math.max(f.w / w, f.h / h), c = Math.max(0, k), y0 = (b[1] + b[3]) / 2, x1 = (f.w / 2 / s1 - w / 2) * (1 - 2 * (led.ax || 0)), y1 = h / 2 - f.h / 2 / s1;
    unit = s0 * (s1 / s0) ** k; const m = (unit - s0) / (s1 - s0), t = clamp(m), sx = (q.x + q.w / 2 - (0 - x1) * s0) * (1 - m) + (f.x + f.w / 2) * m, sy = (q.y + q.h / 2 + (y0 - y1) * s0) * (1 - m) + (f.y + f.h / 2) * m;
    lead.set(x1 * t, y0 + (y1 - y0) * t, .4 + (z - .4) * t); const px = sx - (x1 - lead.x) * unit, py = sy + (y1 - lead.y) * unit; aimAt.copy(lead); aimAt.y -= dev.low;
    yaw *= 1 - c; pitch *= 1 - c; const far = H / (2 * TAN * unit); cam.position.set(Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far).add(aimAt); cam.lookAt(aimAt); cam.setViewOffset(W, H, W / 2 - px, H / 2 - py, W, H); cam.updateMatrixWorld();
    seat(); const p0 = spot.set(-w / 2, h / 2, z).applyMatrix4(dev.group.matrixWorld).project(cam).clone(), p1 = spot.set(w / 2, -h / 2, z).applyMatrix4(dev.group.matrixWorld).project(cam); onSeat?.({ k, x: ((p0.x + 1) / 2) * W, y: ((1 - p0.y) / 2) * H, w: ((p1.x - p0.x) / 2) * W, h: ((p0.y - p1.y) / 2) * H, r: r * unit * (1 - clamp((k - .8) / .2)) });
    const on = k > .5; if (el.hasAttribute('data-full') !== on) { el.toggleAttribute('data-full', on); face.setAttribute('aria-label', on ? 'Step back to the device' : 'Look closer'); }
  }
  /** While the camera moves on a slow machine the picture is less sharp; once it rests it is drawn in full again. */
  function ease_(ms) { slow = ms > 26 && ms < 400 ? slow + 1 : Math.max(0, slow - .5); if (slow > 3 && soft > .5) { soft = Math.max(.5, soft * .7); slow = 0; sharpen(); } clearTimeout(rested); rested = setTimeout(() => { if (soft < 1 && !dead) { soft = 1; slow = 0; sharpen(); wake(); } }, 220); }
  const sharpen = () => { R.setPixelRatio(Math.min(devicePixelRatio, W < 600 ? 3 : 2) * soft); R.setSize(W, H, false); };
  let moved = false;
  function view(v) { led = v; moved = true; if (v) { const b = el.getBoundingClientRect(); if (b.width && (b.width !== W || b.height !== H)) resize(); } wake(); }
  let unit = 1, seated = -1;`);
put('  function look(y, p) {\n', '  function look(y, p) {\n    if (led) return push(y, p);\n');
put('raf = 0; const dt =', 'raf = 0; if (asleep) return; if (moved) { moved = false; ease_(t - last); } const dt =');
put("addEventListener('click', () => { if (!swiped) closer(!wantNear); });", "addEventListener('click', () => { if (!swiped) onFace ? onFace() : closer(!wantNear); });");
put('  for (int j = 0; j < 2; j++) {', '  for (int j = 0; j < 2; j++) { if (n < 1.5) break; // one screen: no keys\n   ');
put('onChange, onLost }', 'onChange, onLost, onFace, onSeat }');
put('const move = (e) => { if (drag)', 'const move = (e) => { if (asleep) return; if (drag)');
put('const pics = got.filter(Boolean), n = pics.length;', 'let pics = got.filter(Boolean), n = pics.length;');
put('  const say = document', `  /** Other screens in the same device. False if none of them arrived, or others were asked for since. */
  let asked = 0;
  async function show(list) {
    const mine = ++asked, all = await Promise.all(list.map((s) => load(s.src))), next = all.filter(Boolean); if (dead || mine !== asked || !next.length) { next.forEach((t) => t.dispose()); return false; }
    const gone = pics; sheets = list.filter((s, i) => all[i]); pics = next; n = pics.length; M.n.value = n; pos = goal = speed = 0; drag = null; pics.forEach((t) => R.initTexture(t)); B.forEach((b) => (b.hidden = n < 2)); tell(true); cancelAnimationFrame(raf); frame((last = performance.now())); gone.forEach((t) => t.dispose()); return true;
  }
  const say = document`);
put('return { go, to, now, closer,', 'return { go, to, now, closer, view, show, sleep(v) { asleep = v; if (!v) wake(); },');
writeFileSync(to + '/js/hero.js', s);
