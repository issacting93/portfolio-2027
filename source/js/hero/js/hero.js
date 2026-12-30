// The hero of a case study: one clear polycarbonate device, seen straight on, that shows the project's screens one after the other.
//   const hero = await createHero(element, { shape: 'desktop' | 'phone', finish: one of FINISHES in device.js, sheets: [{ src, alt, ground, fit }] });
// The screens are slides in a projector: left or right on the device's touch strip (or a swipe, or the arrow keys) pushes one out of the light and
// the next one in, in its white mount, out of focus until it sits. Press the device to look closer: it fills the page, and Escape, the cross or
// another press brings it back. While it is close, <html> carries data-hero-near, so that the page can fade its words.
// fit: how a picture that has other proportions sits on the screen. 'all' shows all of it on its ground colour, 'top' fills the width and shows the top, 'page' shows all of it from the top down, 'fill' fills the screen.
// grain: 0 to 1, how much the device looks drawn in pencil; hero.grain(v) changes it. The screens stay clean.
// onLost is called when the graphics card drops the picture: destroy this hero and make a new one.
// hero.dive(t) steers the camera from outside: 0 is the device in its place, 1 is its screen filling the window exactly, and anything between.
// It moves nothing by itself. hero.hold(true) stops the hero's own drawing; hero.draw() then draws one frame. See the README.
// A frame is drawn only when something changes. hero.destroy() gives everything back.
import * as THREE from 'three';
import { room } from '../kit/js/kit.js';
import { SHAPES } from './device.js';
import { pencil } from './grain.js';
import { HALO, SMALL } from './icons.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mod = (i, n) => ((i % n) + n) % n;
export const PAPER = '#eeefef';
const FOV = 16, PITCH = .035, GAP = .8, MOUNT = .24, FITS = { all: 0, fill: 1, top: 2, page: 3 };

// ---------- the screen ----------
const VERT = 'varying vec2 vP; uniform vec2 size; void main(){ vP = position.xy * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 0., 1.); }';
/** Two pictures side by side behind one window; `slide` says how far the first has left. Between them is the dark of the case. */
const FRAG = `varying vec2 vP; uniform sampler2D mapA, mapB; uniform vec2 size, picA, picB; uniform vec3 groundA, groundB; uniform float under_, fitA, fitB, radius, slide, gap, mount, power;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r; }
vec4 show(sampler2D map, vec2 pic, vec3 ground, float fit, vec2 p, float blur){ float o = abs(p.x) - size.x * .5; if (o > mount) return vec4(0.); if (o > 0.) return vec4(vec3(.80, .79, .76) * (1. - .35 * smoothstep(mount * .8, mount, o)) * mix(.8, 1., smoothstep(0., .03, o)), 1.);
  vec2 k = size / pic; float s = fit < .5 || fit > 2.5 ? min(k.x, k.y) : max(k.x, k.y); vec2 uv = p / (pic * s) + .5; if (fit > 1.5) uv.y = 1. - (size.y * .5 - p.y) / (pic.y * s);
  vec2 e = min(uv, 1. - uv); vec3 c = texture2D(map, clamp(uv, 0., 1.), blur).rgb; return vec4(e.x < 0. || e.y < 0. ? ground : c, 1.); }
void main(){ float d = box(vP, size * .5, radius), w = max(fwidth(d) * .8, .0001), a = 1. - smoothstep(-w, w, d); if (a < .01) discard; float step_ = size.x + gap, x = slide * step_;
  float away = smoothstep(.015, .5, .5 - abs(abs(slide) - .5)), blur = 5. * sqrt(away);
  vec4 A = show(mapA, picA, groundA, fitA, vP + vec2(x, 0.), blur), B = show(mapB, picB, groundB, fitB, vP + vec2(x - sign(slide) * step_, 0.), blur); vec3 c = mix(vec3(.006, .0065, .008), A.a > .5 ? A.rgb : B.rgb, max(A.a, B.a));
  vec2 q = vP / size; float under = box(vP + vec2(-.045, .085), size * .5, radius + .05); c *= 1. - .38 * under_ * smoothstep(-.17, .06, under); float light = mix(1., (.3 + .5 * (1. - smoothstep(.1, .75, length(q * vec2(1., .8))))), away); c *= light * mix(vec3(1.), vec3(1.06, .97, .84), away) * power; gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

// ---------- the touch strip ----------
/** Left and right in a row, then the same two as the set draws them for small sizes: the icon in red, the glow round it in green. */
function glyphs() {
  const S = 256, k = (S * .7) / 24, all = [...HALO, ...SMALL], c = Object.assign(document.createElement('canvas'), { width: S * all.length, height: S }), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, S); x.globalCompositeOperation = 'lighter';
  // the glow is the shadow of a copy drawn off the canvas: Safari has no canvas blur
  all.forEach((icon, i) => { x.save(); x.translate(i * S + S * .15, S * .15); x.scale(k, k); for (const [a, d] of icon) { const p = new Path2D(d); for (const [b, g] of [[20, .6], [7, .4]]) { x.save(); x.translate(-5000 / k, 0); x.shadowColor = `rgba(0,255,0,${g * a})`; x.shadowBlur = b * 2; x.shadowOffsetX = 5000; x.fillStyle = '#0f0'; x.fill(p); x.restore(); } x.fillStyle = `rgba(255,0,0,${a})`; x.fill(p); } x.restore(); });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
/** How far from the middle the two icons sit, as a part of the strip. */
const SEAT = .34;
const TOUCH = `varying vec2 vP; uniform sampler2D map; uniform vec2 size, hit, over; uniform float radius, n, at, small, power;
void main(){ vec2 q = abs(vP) - size * .5 + radius; float d = min(max(q.x, q.y), 0.) + length(max(q, 0.)) - radius, w = max(fwidth(d), .0001), a = 1. - smoothstep(-w, w, d); if (a < .01) discard;
  float k = size.y * 1.2; vec3 warm = vec3(1., .42, .09), c = vec3(.0065, .0075, .010) * (1. + .9 * smoothstep(-.5, .5, vP.y / size.y)); c += vec3(.02, .024, .03) * smoothstep(size.y * .47, size.y * .5, vP.y);
  for (int j = 0; j < 2; j++) { if (n < 1.5) break; // one screen: no keys
    float s = j == 0 ? -1. : 1., h = j == 0 ? hit.x : hit.y, o = j == 0 ? over.x : over.y; vec2 l = vec2(vP.x - s * size.x * ${SEAT}, vP.y), u = l / k + .5, f = l / vec2(size.y * 1.5, size.y * .6); vec4 g = texture2D(map, vec2((float(j) + small * 2. + clamp(u.x, .004, .996)) * .25, u.y)) * step(abs(l.x), k * .5) * step(abs(l.y), k * .5);
    c += warm * (.035 + .02 * o + .12 * h) * exp(-dot(f, f) * 1.5) + (warm * g.g * (.42 + .25 * o + .9 * h) + mix(warm, vec3(1., .80, .55), .45 + .15 * o + .4 * h) * g.r * (.72 + .2 * o + .5 * h)); }
  for (float i = 0.; i < n; i++) { float far = abs(mod(i - at + n * .5, n) - n * .5), on = clamp(1. - far, 0., 1.), e = length(vP - vec2((i - (n - 1.) * .5) * size.y * .34, 0.)) / size.y; float dot_ = 1. - smoothstep(.052, .052 + 1.5 * fwidth(e), e); c += mix(vec3(.055, .062, .072), vec3(1., .62, .30), on) * dot_ + warm * .16 * on * exp(-e * e * 90.); }
  gl_FragColor = vec4(c * mix(.12, 1., power), a);
  #include <colorspace_fragment>
}`;

// ---------- light in the plastic ----------
/** What the screen and the lit icon throw into the shell round them: strongest at the opening, gone before it reaches the edge. */
const BLEED = `varying vec2 vP; uniform sampler2D mapA, mapB; uniform vec2 win, bar, barAt, hit; uniform float slide, power, deep, low;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r; }
void main(){ float d = box(vP, win * .5, .1), e = box(vP - barAt, bar * .5, .15); if (d < 0. || e < 0.) discard; vec2 u = clamp(vP / win + .5, .06, .94); vec3 s = mix(textureLod(mapA, u, 8.5).rgb, textureLod(mapB, u, 8.5).rgb, slide); float k = max(s.r, max(s.g, s.b)), a = exp(-d * 9.) * k * mix(.22, .42, deep); s /= max(k, .001);
  float u0 = abs(vP.x - barAt.x + bar.x * ${SEAT}), u1 = abs(vP.x - barAt.x - bar.x * ${SEAT}), g = exp(-e * 7.) * min(1., exp(-u0 * u0 * 3.6) * (.75 + .6 * hit.x) + exp(-u1 * u1 * 3.6) * (.75 + .6 * hit.y)) * mix(.5, .72, deep); vec3 c = mix(s, vec3(1., .47, .12), g / max(a + g, .001));
  gl_FragColor = vec4(c, clamp(a + g, 0., 1.) * power * smoothstep(low + .02, low + .3, vP.y));
  #include <colorspace_fragment>
}`;
const get = (src) => new Promise((ok, no) => new THREE.TextureLoader().load(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => no(new Error('No picture at ' + src))));
/** A picture that does not arrive is asked for once more; after that the hero does without it. */
const load = (src) => get(src).catch(() => get(src)).catch(() => null);

/** The shadow on the floor: wide and soft, with a dark line where the foot stands. Drawn with gradients, because Safari has no canvas blur. */
function shadow(w, d, wide) {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 }), x = c.getContext('2d'), k = 1024 / (wide * 2.1);
  for (const [a, sx, sy, hard] of [[.2, wide * .8, wide * .36, 0], [.5, w * .72, d * .95, .3], [.6, w * .58, d * .62, .72]]) { x.setTransform((sx * k), 0, 0, sy * k, 512, 256); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const t = i / 8; g.addColorStop(hard + (1 - hard) * t, `rgba(48,53,61,${(a * (1 - t) ** 2).toFixed(4)})`); } x.fillStyle = g; x.fillRect(-1, -1, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(wide * 2.1, wide * 1.05).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(0, -.01, .5); return m;
}

export async function createHero(el, { shape = 'desktop', finish = 'clear', sheets = [], grain = .2, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, onChange, onLost, onFace, onSeat } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), lost = (e) => { e.preventDefault(); onLost?.(); }, quit = () => { R.domElement.removeEventListener('webglcontextlost', lost); R.dispose(); R.forceContextLoss(); R.domElement.remove(); };
  R.domElement.addEventListener('webglcontextlost', lost); R.transmissionResolutionScale = 1; el.classList.add('hero-device'); el.append(R.domElement); R.domElement.setAttribute('aria-hidden', 'true');
  const got = await Promise.all(sheets.map((s) => load(s.src))); sheets = sheets.filter((s, i) => got[i]); let pics = got.filter(Boolean), n = pics.length; if (!n) { quit(); throw new Error('none of the pictures arrived'); }
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 120), sun = room(R, scene); scene.environmentIntensity = 1; scene.background = new THREE.Color(PAPER);
  const dev = SHAPES[shape](finish), [x0, y0, x1, y1] = dev.box, floor = shadow(...dev.foot, x1 - x0), mid = V(0, (y0 + y1) / 2, .4); dev.group.position.y = -dev.low; mid.y -= dev.low; scene.add(dev.group, floor); scene.updateMatrixWorld(true);
  sun.aim(mid, 7); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  const { w, h, r, z } = dev.window, U = Object.fromEntries(Object.entries({ mapA: pics[0], mapB: pics[0], size: new THREE.Vector2(w, h), picA: new THREE.Vector2(), picB: new THREE.Vector2(), groundA: new THREE.Color(), groundB: new THREE.Color(), under_: 1, fitA: 0, fitB: 0, radius: r, slide: 0, gap: GAP, mount: MOUNT, power: 1 }).map(([k, value]) => [k, { value }]));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, toneMapped: false })); glass.frustumCulled = false; glass.position.z = z; dev.group.add(glass); scene.updateMatrixWorld(true); 
  const st = dev.strip, marks = glyphs(), M = Object.fromEntries(Object.entries({ map: marks, size: new THREE.Vector2(st.w, st.h), radius: st.r, n, at: 0, small: 0, hit: new THREE.Vector2(), over: new THREE.Vector2(), power: 1 }).map(([k, value]) => [k, { value }])), touch = new THREE.Mesh(glass.geometry, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: TOUCH, uniforms: M, transparent: true, toneMapped: false })); touch.frustumCulled = false; touch.position.set(st.x, st.y, st.z); dev.group.add(touch); scene.updateMatrixWorld(true);
  const box_ = dev.box, C = Object.fromEntries(Object.entries({ size: new THREE.Vector2(box_[2] - box_[0] - .1, h + 2.2), win: new THREE.Vector2(w, h), bar: new THREE.Vector2(st.w, st.h), barAt: new THREE.Vector2(st.x, st.y), deep: dev.warm ? 1 : 0, low: dev.edge }).map(([k, value]) => [k, { value }])), halo = new THREE.Mesh(glass.geometry, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BLEED, uniforms: { ...C, mapA: U.mapA, mapB: U.mapB, slide: U.slide, hit: M.hit, power: M.power }, transparent: true, depthWrite: false, toneMapped: false })); halo.frustumCulled = false; halo.renderOrder = 8; halo.position.z = dev.front; dev.group.add(halo); scene.updateMatrixWorld(true);
  const paper = pencil(R, dev.group, [{ mesh: glass, w, h, r }, { mesh: touch, w: st.w, h: st.h, r: st.r }], PAPER);
  const put = (k, i) => { const s = sheets[i], t = pics[i]; U['map' + k].value = t; U['pic' + k].value.set(t.image.width, t.image.height); U['ground' + k].value.set(s.ground || '#ffffff'); U['fit' + k].value = FITS[s.fit || 'all']; };
  pics.forEach((t) => R.initTexture(t));

  // `pos` counts screens and runs on for ever; the screen shown is pos modulo n
  let pos = 0, speed = 0, goal = 0, near_ = 0, wantNear = 0, diving = false, held = false, home = null, gap = null, still_ = [], busyNear = false, raf = 0, last = 0, dead = false, W = 1, H = 1, drag = null, power = calm ? 1 : 0; const press = [0, 0], tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  const wake = () => { if (!raf && !dead && !held) { last = performance.now(); raf = requestAnimationFrame(frame); } }, now = () => mod(Math.round(goal), n);
  function frame(t) {
    raf = 0; if (asleep) return; if (moved) { moved = false; ease_(t - last); } const dt = Math.min(.04, (t - last) / 1000); last = t; let busy = false; const near = (v, to, speed, stop = .0005) => { if (calm) return to; const q = v + (to - v) * (1 - Math.exp(-dt * speed)); if (Math.abs(to - q) < stop) return to; busy = true; return q; };
    if (!drag?.on) { if (calm) { pos = goal; speed = 0; } else if (pos !== goal || speed) { for (let k = 0; k < 4; k++) { speed += ((goal - pos) * 190 - speed * 19) * dt / 4; pos += speed * dt / 4; } if (Math.abs(goal - pos) < .0008 && Math.abs(speed) < .01) { pos = goal; speed = 0; } else busy = true; } } if (pos === goal && !drag?.on && Math.abs(goal) >= n) pos = goal = mod(goal, n); power = near(power, 1, 5, .004); tilt.x = near(tilt.x, tilt.tx, 5); tilt.y = near(tilt.y, tilt.ty, 5);
    const a = Math.floor(pos), f = pos - a; put('A', mod(a, n)); put('B', mod(a + 1, n)); U.slide.value = f; U.power.value = power;
    M.at.value = mod(pos, n); for (const [k, i] of [['x', 0], ['y', 1]]) M.hit.value[k] = near(M.hit.value[k], press[i], press[i] ? 40 : 6, .004); M.power.value = power;
    if (near_ !== wantNear) { near_ = calm ? wantNear : clamp(near_ + Math.sign(wantNear - near_) * dt / .62); if (near_ === wantNear) settle(); else busy = true; }
    look(tilt.x * .05 * (1 - near_ * .7), PITCH + tilt.y * .02 * (1 - near_ * .7)); const flat = led ? clamp((led.k - .8) / .2) : diving ? clamp((near_ - .8) / .2) : 0; // the last stretch of a dive: the picture comes forward, its corners square up and the shell's shadow leaves it
    U.radius.value = r * (1 - flat); U.under_.value = 1 - flat; glass.material.depthTest = !flat; glass.renderOrder = flat ? 9 : 0; R.render(scene, cam); paper.draw(cam, grain * (1 - flat)); if (busy) wake();
  }
  // Where the camera stands follows from how large a unit is on the page (px) and where the middle of what it frames lands.
  const TAN = Math.tan((FOV * Math.PI) / 360), aimAt = V(0, 0, .4), fitTo = ([a, b, c, d], w_, h_) => Math.min(w_ / (c - a), h_ / (d - b)), glide = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  function look(y, p) {
    if (led) return push(y, p);
    const b = dev.box, q = diving ? [-w / 2, -h / 2, w / 2, h / 2] : dev.near, t = diving ? near_ : glide(near_), rest = home || { x: W / 2, y: H / 2, w: W, h: H }, s0 = fitTo(b, rest.w * Math.max(.7, 1 - 28 / rest.w), rest.h - 36), s1 = diving ? Math.max(W / w, H / h) * 1.002 : fitTo(q, W - (W < 700 ? 8 : 48), H - (W < 700 ? 90 : 28)); unit = s0 * (s1 / s0) ** t;
    if (diving) { y *= 1 - t; p *= 1 - t; } aimAt.y = ((b[1] + b[3]) / 2) * (1 - t) + ((q[1] + q[3]) / 2) * t - dev.low; const far = H / (2 * TAN * unit) + .4; cam.position.set(Math.sin(y) * Math.cos(p) * far, Math.sin(p) * far, Math.cos(y) * Math.cos(p) * far).add(aimAt); cam.lookAt(aimAt); cam.setViewOffset(W, H, (W / 2 - rest.x) * (1 - t), (H / 2 - rest.y) * (1 - t), W, H); cam.updateMatrixWorld(); if (near_ !== seated) seat();
  }
  // k: 0 shows all of the device in the middle of `box`, 1 lays its screen over `fill`, from the top left corner (`ax` .5: from the middle of the top); both in px of the hero. In between the camera moves in a straight line.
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
  let unit = 1, seated = -1; const spot = V(0, 0, 0);
  /** Lays the page's own buttons over the icons and the screen. */
  function seat() {
    seated = near_; const put = (el_, x, y, z_, w_, h_, min) => { const a = spot.set(x - w_ / 2, y + h_ / 2, z_).applyMatrix4(dev.group.matrixWorld).project(cam).clone(), c = spot.set(x + w_ / 2, y - h_ / 2, z_).applyMatrix4(dev.group.matrixWorld).project(cam), bw = Math.max(min, ((c.x - a.x) / 2) * W), bh = Math.max(min, ((a.y - c.y) / 2) * H); Object.assign(el_.style, { left: ((a.x + c.x + 2) / 4) * W - bw / 2 + 'px', top: ((2 - a.y - c.y) / 4) * H - bh / 2 + 'px', width: bw + 'px', height: bh + 'px' }); };
    B.forEach((b, i) => put(b, st.x + (i ? 1 : -1) * st.w * SEAT, st.y, st.z, st.w * .32, st.h, 44)); M.small.value = st.h * unit < 38 ? 1 : 0; put(face, 0, 0, z, w, h, 44);
  }
  function resize() {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; H = b.height; if (home && gap) { const g = gap.getBoundingClientRect(); home = { x: g.left + g.width / 2, y: g.top + g.height / 2, w: g.width, h: g.height }; }
    cam.aspect = W / H; cam.updateProjectionMatrix(); R.setPixelRatio(Math.min(devicePixelRatio, W < 600 ? 3 : 2)); R.setSize(W, H, false); seated = -1; look(0, PITCH); if (held) draw(); else wake();
  }
  // ---------- looking closer ----------
  const root = document.documentElement, others = () => { const l = []; for (let e = el; e && e !== document.body; e = e.parentElement) for (const o of e.parentElement.children) if (o !== e && !o.inert && !/^(SCRIPT|STYLE|LINK)$/.test(o.tagName)) l.push(o); return l; };
  /** Takes the hero out of the page and lays it over the window, with the device where it was. */
  function lift() { const b = el.getBoundingClientRect(); home = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height }; gap = document.createElement('div'); gap.style.cssText = `width:${b.width}px;height:${b.height}px`; el.before(gap); el.toggleAttribute('data-near', true); }
  /** Brings the device up to fill the page (true), or puts it back (false). */
  function closer(on) {
    if (dead || diving || on === !!wantNear || busyNear) return; if (!on) { wantNear = 0; wake(); return; } busyNear = true; root.toggleAttribute('data-hero-near', true);
    setTimeout(() => { busyNear = false; if (dead || diving) return; lift(); still_ = others().filter((o) => o !== gap); still_.forEach((o) => (o.inert = true)); root.style.overflow = 'hidden'; close.hidden = false; face.setAttribute('aria-label', 'Step back'); wantNear = 1; resize(); }, calm ? 0 : 160);
  }
  /** Puts the camera at t between the device in its place (0) and its screen filling the window (1). */
  function dive(t) { if (dead) return; t = clamp(t); if (!diving) { if (!t || home || busyNear) return; diving = true; lift(); near_ = wantNear = t; resize(); } near_ = wantNear = t; if (!t) { settle(); diving = false; } seated = -1; wake(); }
  /** Stops the hero's own drawing (true) or gives it back (false). */
  function hold(on) { held = on; cancelAnimationFrame(raf); raf = 0; if (!on) wake(); }
  /** Draws one frame now. */
  function draw() { if (dead) return; cancelAnimationFrame(raf); frame(performance.now()); }
  function back() { el.removeAttribute('data-near'); gap?.remove(); gap = home = null; still_.forEach((o) => (o.inert = false)); still_ = []; root.style.overflow = ''; root.removeAttribute('data-hero-near'); close.hidden = true; face.setAttribute('aria-label', 'Look closer'); }
  function settle() { if (near_ === 0 && home) { const f = el.contains(document.activeElement); back(); if (f) face.focus({ preventScroll: true }); resize(); } }
  /** Other screens in the same device. False if none of them arrived, or others were asked for since. */
  let asked = 0;
  async function show(list) {
    const mine = ++asked, all = await Promise.all(list.map((s) => load(s.src))), next = all.filter(Boolean); if (dead || mine !== asked || !next.length) { next.forEach((t) => t.dispose()); return false; }
    const gone = pics; sheets = list.filter((s, i) => all[i]); pics = next; n = pics.length; M.n.value = n; pos = goal = speed = 0; drag = null; pics.forEach((t) => R.initTexture(t)); B.forEach((b) => (b.hidden = n < 2)); tell(true); cancelAnimationFrame(raf); frame((last = performance.now())); gone.forEach((t) => t.dispose()); return true;
  }
  const say = document.createElement('p'); say.className = 'hero-say'; say.setAttribute('aria-live', 'polite');
  const tell = (first) => { const i = now(); say.textContent = `${sheets[i].alt}, screen ${i + 1} of ${n}`; if (!first) onChange?.(i); };
  /** One screen on (1) or back (-1). */
  function go(d) { if (n < 2) return; goal = Math.round(goal) + d; if (Math.abs(goal - pos) > Math.abs(d) + .6) pos = goal - Math.sign(d) * (Math.abs(d) + .6); tell(); wake(); }
  /** Straight to screen i, the short way round. */
  function to(i) { const d = mod(i - now() + Math.floor((n - 1) / 2), n) - Math.floor((n - 1) / 2); if (d) go(d); }
  const face = document.createElement('button'), close = document.createElement('button'); face.type = close.type = 'button'; face.className = 'hero-face'; face.setAttribute('aria-label', 'Look closer'); face.addEventListener('click', () => { if (!swiped) onFace ? onFace() : closer(!wantNear); }); close.className = 'hero-close'; close.hidden = true; close.setAttribute('aria-label', 'Step back'); close.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'; close.addEventListener('pointerdown', (e) => e.stopPropagation()); close.addEventListener('click', () => closer(false)); el.append(face); let swiped = false;
  const B = ['Previous screen', 'Next screen'].map((name, i) => { const b = document.createElement('button'), k = i ? 'y' : 'x', set = (on) => { press[i] = on; wake(); }; b.type = 'button'; b.className = 'hero-icon'; b.setAttribute('aria-label', name); b.hidden = n < 2; b.addEventListener('click', () => { set(1); setTimeout(() => set(0), 140); go(i ? 1 : -1); }); b.addEventListener('pointerdown', (e) => { e.stopPropagation(); set(1); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, () => set(0)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { M.over.value[k] = 1; wake(); } }); b.addEventListener('pointerleave', () => { M.over.value[k] = 0; wake(); }); el.append(b); return b; }); el.append(close, say);
  const key = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } }, esc = (e) => { if (e.key === 'Escape' && wantNear) { e.preventDefault(); closer(false); } };
  const down = (e) => { swiped = false; if (e.button || n < 2) return; drag = { x: e.clientX, pos, on: false, t: performance.now() }; };
  const move = (e) => { if (asleep) return; if (drag) { const d = e.clientX - drag.x; if (Math.abs(d) > 6 && !drag.on) { drag.on = swiped = true; speed = 0; el.toggleAttribute('data-drag', true); } if (drag.on) { pos = drag.pos - clamp(d / ((w + GAP) * unit), -1, 1); wake(); } } else if (e.pointerType !== 'touch' && !calm) { const b = el.getBoundingClientRect(); tilt.tx = ((e.clientX - b.left) / b.width) * 2 - 1; tilt.ty = ((e.clientY - b.top) / b.height) * 2 - 1; wake(); } };
  const up = (e) => { if (!drag) return; const q = drag; drag = null; el.removeAttribute('data-drag'); if (!q.on) return; const d = pos - q.pos, quick = performance.now() - q.t < 350; goal = Math.round(q.pos) + (e.type !== 'pointercancel' && Math.abs(d) > (quick ? .06 : .3) ? Math.sign(d) : 0); tell(); wake(); }, leave = () => { tilt.tx = tilt.ty = 0; wake(); };
  el.addEventListener('keydown', key); el.addEventListener('pointerdown', down); el.addEventListener('pointerleave', leave); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', esc);
  const ro = new ResizeObserver(resize); ro.observe(el); resize(); tell(true); cancelAnimationFrame(raf); frame(last = performance.now());
  return { go, to, now, closer, view, show, sleep(v) { asleep = v; if (!v) wake(); }, dive, hold, draw, grain(v) { grain = clamp(v); wake(); }, sheets, renderer: R, still: () => !raf, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('keydown', key); el.removeEventListener('pointerdown', down); el.removeEventListener('pointerleave', leave); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', esc); if (home) back(); root.removeAttribute('data-hero-near'); face.remove(); close.remove(); pics.forEach((t) => t.dispose()); marks.dispose(); scene.environment?.dispose(); paper.free(); quit(); B.forEach((b) => b.remove()); say.remove(); } };
}
