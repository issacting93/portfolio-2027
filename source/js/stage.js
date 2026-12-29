// The device in 3D: its studio, its camera and its mechanism. It holds no clock of its own. app.js moves the numbers in `P` with anime.js
// and calls `frame()`; a frame is drawn only when one of those numbers has changed, so a page at rest costs nothing.
import * as THREE from 'three';
import { build, U } from './device.js';
import { fly, measure, pair } from './burst.js';
import { backdrop, memory } from './dial.js';
import { drawing } from './flat.js';
import { D, TAU, mix, clamp, ease, pol } from './kit.js';

export const P = {
  cam: 1, // 0..1 from the last pose of the camera to the one of the view
  open: 0, // the core, slid apart
  dial: 0, // the core, opened into the memory dial
  ang: 0, // the rotor
  grow: 1, // the orbs of a section, out of their rings
  mix: 1, // the large orb, from the last project to this one
  press: 0, // the Index plate
  swap: 0, // 0 this device, 1 the research recorder; between them everything is in pieces
  dx: 0, // looking round the device by hand
  dy: 0,
};
export const view = { name: 'home', sel: 0 };
const FRONT = 0.62; // the front of the acrylic
const OUT = [0.12, 0.75, 1.4, 2.05, 2.7]; // how far each layer of the core slides
/** The open dial: how large it is and how far it rises. It lies in the glass, or fills the window where that would be too small (`full`). */
const dial = () => (full ? { k: 1, z: 0.95 } : { k: 0.76, z: 0.5 });
export const isFull = () => full;
/** Phones, and tablets held upright: words above or under the device, never beside it. */
export const upright = (w = innerWidth, h = innerHeight) => w <= 760 || (w <= 1100 && h > w);
/** A phone on its side: the name stands beside the device. */
export const isLow = () => !phone && H <= 520;
export const LAYERS = [1.71, 1.33, 0.84, 0.5, 0.26];

let flat = null; // the drawing that stands in for the 3D
let R, cam, scene, dev, back, key, lamp, ember, floor, walls, lab, there, W, H, phone, full;
let list = [], // the projects in the orbs
  big = null,
  from = null,
  pose = null,
  sharp = 1, // lowered on a machine that cannot keep up
  was = '';
const v3 = new THREE.Vector3();

/** Draws the device in SVG from now on. Everything else on the page works as before. */
export function sketch(host, records) {
  flat = drawing(host);
  scene = R = null;
  size();
  fill(records);
  if (big) flat.show(big);
  frame(true);
}
export const isFlat = () => !!flat;

/** Builds the device in 3D. Throws where there is no WebGL. */
export async function start(canvas) {
  R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.transmissionResolutionScale = 0.5; // what shows through the acrylic is blurred by it anyway
  R.toneMapping = THREE.NeutralToneMapping;
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(20, 1, 1, 80);
  studio();
  dev = build([]);
  scene.add(dev.root);
  back = backdrop(dev.root, dev.glass);
  R.localClippingEnabled = true;
  targets();
  size();
}
/** Compiles every material and uploads every picture before they are needed, so that the first move does not stutter. */
export async function warm(records) {
  fill(records);
  back.set(1, 0, true);
  dev.core.orb.visible = true;
  dev.core.pods.forEach((p) => (p.visible = p.userData.orb.visible = true));
  await R.compileAsync(scene, cam);
  was = '';
}
export const upload = (r) => R?.initTexture(memory(r, wake));
let wake = () => {};
export const onNeed = (f) => (wake = () => ((was = ''), f()));

function studio() {
  const s = new THREE.Scene(),
    panel = (c, k, w, h, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  // white walls, and dark flags that draw the edges of the acrylic
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#b9bcc0', side: THREE.BackSide })));
  for (const p of [['#ffffff', 4.2, 16, 9, 0, 14, 5], ['#ffffff', 2.6, 5, 16, -15, 4, 8], ['#ffffff', 1.6, 3, 16, 16, 3, 6], ['#17181b', 1, 4, 22, -9, 0, 14], ['#17181b', 1, 3, 22, 10, 0, 14], ['#2a2c30', 1, 20, 5, 0, -5, 15], ['#6f7277', 1, 16, 7, 0, 3, 17], ['#ffffff', 2.4, 7, 2, -7, 7, 14], ['#ffffff', 1.1, 40, 30, 0, 4, -18], ['#ffffff', 1.6, 30, 30, 0, -14, 0]]) panel(...p);
  scene.environment = walls = new THREE.PMREMGenerator(R).fromScene(s, 0.015, 0.1, 100).texture;
  scene.environmentIntensity = 0.85;
  const paint = (w, h, f) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
    f(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  scene.background = paint(16, 512, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 512);
    for (const [a, c] of [[0, '#ebecec'], [0.6, '#f0f0f0'], [0.8, '#e9e9ea'], [1, '#f1f1f1']]) g.addColorStop(a, c);
    x.fillStyle = g;
    x.fillRect(0, 0, 16, 512);
  });
  const shadow = paint(1024, 512, (x) => {
    for (const [b, c, ...r] of [[34, 'rgba(52,56,64,.42)', 180, 214, 670, 60], [70, 'rgba(60,64,72,.3)', 200, 210, 630, 110], [7, 'rgba(30,33,40,.5)', 206, 238, 120, 17], [7, 'rgba(30,33,40,.5)', 698, 238, 120, 17], [7, 'rgba(30,33,40,.2)', 320, 240, 384, 12]]) {
      x.filter = `blur(${b}px)`;
      x.fillStyle = c;
      x.fillRect(...r);
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 6.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, toneMapped: false }));
  m.position.set(0.08, U(0, 716)[1], 0.2);
  m.renderOrder = -5;
  scene.add((floor = m));
  key = new THREE.DirectionalLight('#ffffff', 2.1);
  key.position.set(-5, 9, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 2, far: 26 });
  lamp = new THREE.PointLight('#fff6ec', 0.22, 2.2, 1.6);
  ember = new THREE.PointLight('#ff9438', 0.16, 1.4, 1.8);
  ember.position.set(...U(330, 310), 0.35);
  scene.add(key, lamp, ember);
}

// ---------- where the camera stands ----------
function goal(v) {
  const fit = (h, w) => Math.max(h, w / (W / H)) / 2 / Math.tan(10 * D);
  if (v === 'works' && full) {
    const h = Math.max(9.4, 4.75 / (W / H));
    return phone ? { a: 0, e: 0, x: 0, y: -0.135 * h, z: 1.3, d: h / 2 / Math.tan(10 * D) } : { a: 0, e: 0, x: 0, y: -0.2, z: 1.3, d: fit(5.35, 9.6) };
  }
  const wide = W > 760 ? 8.4 : 5.6; // a tablet shows the whole device over the words
  if (v === 'about') return phone ? { a: -40, e: 14, x: 0.5, y: -0.23 * Math.max(6, wide / (W / H)), z: 1.4, d: fit(6, wide) } : { a: -44, e: 13, x: 0.9, y: -0.1, z: 1.1, d: fit(6.4, 9.6) };
  if (v === 'works' || (v === 'index' && !phone)) return { a: 0, e: 0, x: 0, y: 0.02, z: 0.45, d: fit(6, 8.7) };
  if (!phone && H > 520) {
    // from the name (54) to the label under the core (748), in pixels of Zac's picture, above the menu
    const k = Math.min((H - 104) / 694, (W - 40) / 1190),
      foot = H - 84 - (H - 104 - 694 * k) / 2;
    return { a: 0, e: 2.4, x: 0, y: (480 - 748 + (foot - H / 2) / k) / 100, z: 0, d: H / (200 * k * Math.tan(10 * D)) + 0.62 };
  }
  if (phone) return { a: 0, e: 3, x: 0, y: 0.1, z: 0, d: fit(6, 8.9) };
  // on its side: the device to the right of the name, above the menu
  const k = Math.min((H - 72) / 560, (W - 280) / 1080);
  return { a: 0, e: 2.4, x: -140 / (100 * k), y: (20 - 31 / k) / 100, z: 0, d: H / (200 * k * Math.tan(10 * D)) + 0.62 };
}
/** From here on, `P.cam` 0..1 leads from where the camera is now to its place in this view. */
export function look(name) {
  from = pose && { ...pose };
  P.cam = 0;
  view.name = name;
}
/** A place on the device, in the window. */
export function spot(x, y, z) {
  if (flat) return flat.spot(x, y, z);
  v3.set(x, y, z).project(cam);
  return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H];
}
export const place = (x, y, z = FRONT) => spot(...U(x, y), z); // in the pixels of Zac's picture
/** The glass, in the window, with the camera at its place in the index. */
export function pane() {
  const g = goal('index'),
    u = H / (2 * Math.tan(10 * D) * (g.d - 0)),
    [x0, y0] = U(312, 292),
    [x1, y1] = U(1038, 664);
  return { left: W / 2 + (x0 - g.x) * u, top: H / 2 - (y0 - g.y) * u, width: (x1 - x0) * u, height: (y0 - y1) * u };
}
/** The large orb, or the lens of the closed core: a circle in the window. */
export function eye() {
  const works = P.dial > 0.5,
    { k } = dial(),
    z = works ? 0.92 * k + dial().z + 0.1 : 1,
    [x, y] = spot(0, 0, z),
    r = works ? 0.64 * k : 0.27;
  return { x, y, r: spot(r, 0, z)[0] - x };
}

/** The middle of a small orb, in the window; `a` is its angle from the top. */
export function pod(a) {
  const { k, z } = dial();
  return spot(Math.sin(a) * 1.322 * k, Math.cos(a) * 1.322 * k, z + 0.45 * k);
}

// ---------- the orbs ----------
export const slice = () => TAU / list.length;
export function fill(records) {
  list = records;
  was = '';
  if (flat) return flat.fill(records);
  dev.core.pods.forEach((p, i) => {
    const f = p.userData,
      m = records[i] && memory(records[i], wake);
    if (!m) return;
    f.u.a.value = f.u.b.value = m;
    if (!f.face.map) f.face.needsUpdate = true;
    f.face.map = m;
  });
  was = '';
}
/** Puts a project in the large orb; `P.mix` 0..1 then turns the old one into it. */
export function show(r) {
  if (big === r) return false;
  if (flat) flat.show(r);
  else {
    const u = dev.core.orb.material.uniforms,
      m = memory(r, wake);
    u.a.value = big ? u.b.value : m;
    u.b.value = m;
  }
  P.mix = big ? 0 : 1;
  big = r;
  return true;
}

// ---------- a frame ----------
let shade = '';
export function frame(force) {
  const now = [...Object.values(P), view.name, view.sel, list.length, W, H, sharp].join();
  if (now === was && !force) return false;
  was = now;
  const g = goal(view.name),
    t = P.cam;
  pose = {};
  for (const q in g) pose[q] = from ? mix(from[q], g[q], t) : g[q];
  const a = (pose.a + P.dx) * D,
    e = clamp(pose.e + P.dy, -6, 60) * D,
    c = Math.cos(e);
  if (P.swap > 0 && !flat) return change();
  if (flat) {
    flat.stand(pose, a, e, W, H);
    flat.draw(P, { N: list.length, full, dial: dial(), OUT });
    return true;
  }
  cam.position.set(pose.x + Math.sin(a) * c * pose.d, pose.y + Math.sin(e) * pose.d, pose.z + Math.cos(a) * c * pose.d);
  cam.lookAt(pose.x, pose.y, pose.z);
  cam.updateMatrixWorld();

  const { core, knobs, index } = dev,
    q = ease(clamp((P.dial - 0.12) / 0.8)),
    N = list.length;
  core.L.forEach((l, i) => (l.position.z = OUT[i] * P.open));
  core.rotor.rotation.z = P.ang;
  core.turn.rotation.z = -P.ang * 1.6;
  core.wind.rotation.z = P.ang * 0.5;
  core.iris.rotation.z = -P.ang * 2.4;
  lamp.position.set(0, 0, OUT[4] * P.open + 0.95);
  knobs[0].rotation.x = -P.ang * 2;
  knobs[1].rotation.x = -P.ang * 2;
  index.position.z = -0.14 * P.press;
  // the core opens into the dial: it rises off the board, its rings spread, the lenses fill with glass and the lamp swells into the orb
  core.root.position.z = dial().z * q;
  core.root.scale.setScalar(mix(1, dial().k, q));
  core.faceMat.opacity = clamp(q * 1.6 - 0.5);
  core.facePlate.visible = core.faceMat.opacity > 0;
  core.facePlate.scale.setScalar(mix(0.86, 1, q));
  core.L[0].scale.setScalar(1 + 0.3 * q);
  core.rotor.scale.setScalar(1 + 0.13 * q);
  core.L[2].scale.setScalar(1 + 0.2 * q);
  core.L[3].scale.setScalar(1 + 0.62 * q);
  core.L[4].scale.setScalar(1 + 0.72 * q);
  core.spokes.visible = q < 0.5;
  core.spokes.scale.setScalar(1 - 0.5 * q);
  const lit = mix(0.1 + 0.45 * clamp(P.open), 1, q),
    step = slice(),
    turned = -P.ang / step;
  core.pods.forEach((p, i) => {
    p.visible = i < N;
    if (!p.visible) return;
    const f = p.userData,
      a = i * step,
      off = Math.abs(((((i + turned + N / 2) % N) + N) % N) - N / 2), // places away from the top
      foc = clamp(1 - off) * q,
      g0 = ease(clamp(P.grow * 1.6 - (Math.min(i, N - i) / N) * 1.2));
    p.position.set(Math.sin(a) * 1.17, Math.cos(a) * 1.17, 0.33);
    p.rotation.z = -P.ang;
    p.scale.setScalar(mix(1, (1.42 + 0.2 * foc) * (N > 7 ? 0.9 : 1), q) * Math.max(0.001, g0) * (N === 6 ? 1 : q));
    f.face.color.setScalar(lit);
    f.eye.opacity = clamp(1 - lit * 2);
    f.orb.visible = q > 0.02;
    f.orb.scale.setScalar(Math.max(0.01, ease(clamp(q * 1.5))));
    f.flat.forEach((m) => (m.visible = q < 0.6));
    f.u.foc.value = foc;
    f.u.near.value = 0.75;
    f.u.cut.value = 0.5;
    f.u.yaw.value = i * 0.17;
  });
  const orb = core.orb,
    u = orb.material.uniforms,
    mx = ease(P.mix);
  orb.visible = q > 0.001 && !!big;
  orb.scale.setScalar(mix(0.135, 0.64, q) * (1 - 0.1 * Math.sin(mx * Math.PI)));
  orb.position.z = mix(0.55, 0.92, q) + OUT[4] * P.open;
  u.m.value = mx;
  u.foc.value = clamp(q * 2 - 0.8);
  u.yaw.value = (mx - 1) * 0.5;
  u.near.value = 0.4;
  core.halo.material.opacity = 0.3 * (1 - q);
  lamp.intensity = 0.22 * (1 - q);
  back.set(P.dial, P.ang, full);
  dev.ember.material.opacity = 0.75 * (1 - clamp(P.dial * 4));
  dev.body.visible = !full || P.dial < 0.55; // hidden behind the dark by then

  // the shadows are drawn again only when the core changes its shape
  const s = [P.open.toFixed(2), q.toFixed(2), N, P.press.toFixed(1)].join();
  if (s !== shade) {
    shade = s;
    R.shadowMap.needsUpdate = true;
  }
  R.render(scene, cam);
  return true;
}

// ---------- from this device to the research recorder ----------
/** What the recorder borrows. */
export const lend = () => ({ R, scene, cam, sun: key });
/** Takes the finished recorder in, and pairs its pieces with the pieces of this device. */
export async function welcome(other) {
  lab = other;
  lab.dev.root.visible = false; // compiling takes a while, and the page may be drawn in the middle of it
  scene.add(lab.dev.root);
  pair(dev.flying, lab.flying);
  await R.compileAsync(scene, cam);
}
/** Call it before `P.swap` leaves 0 or 1. */
export function part() {
  there = lab.home();
  const c = Math.cos(there.e * D);
  cam.position.set(there.x, there.y + Math.sin(there.e * D) * there.d, there.z + c * there.d);
  cam.lookAt(there.x, there.y, there.z);
  lab.view(cam);
  cam.updateMatrixWorld();
  measure(dev.flying);
  measure(lab.flying);
  was = '';
  return lab.title(); // how large the name is there, and where it stands
}
/** A frame between the two: the camera swings round while the pieces of one become the pieces of the other. */
function change() {
  const t = P.swap,
    k = ease(clamp((t - 0.1) / 0.8)),
    g = { ...goal('home'), h: H, top: 0 },
    p = {};
  for (const q in g) p[q] = mix(g[q], there[q], k);
  const s = Math.sin(t * Math.PI),
    a = (p.a - 24 * s) * D,
    e = (p.e + 9 * s) * D,
    d = p.d * (1 + 0.16 * s),
    c = Math.cos(e);
  cam.position.set(p.x + Math.sin(a) * c * d, p.y + Math.sin(e) * d, p.z + Math.cos(a) * c * d);
  cam.lookAt(p.x, p.y, p.z);
  lab.view(cam, p.h, p.top);
  cam.updateMatrixWorld();
  mood(t);
  if (t === 1) R.shadowMap.needsUpdate = true; // the last picture of the shadows was taken with pieces in the air
  R.render(scene, cam);
  return true;
}
/** Everything that belongs to one of the two: which pieces show, light, reflections and the shadows on the ground. */
export function mood(t) {
  fly(dev.flying, lab.flying, t);
  scene.environment = t < 0.5 ? walls : lab.air;
  lamp.intensity = 0.22 * clamp(1 - t * 8);
  ember.intensity = 0.16 * clamp(1 - t * 8);
  const out = clamp(1 - t * 5),
    into = clamp(t * 5 - 4);
  floor.material.opacity = out;
  floor.visible = out > 0;
  lab.floor.material.opacity = into;
  lab.floor.visible = into > 0;
  // the pieces throw no shadows in flight; those of a whole device fade out and in
  const half = t < 0.5,
    at = [0.2, 0.5, 0.8, 1].filter((x) => t >= x).length + !t;
  if (at !== mood.at) {
    mood.at = at;
    R.shadowMap.needsUpdate = true;
  }
  key.shadow.intensity = half ? out : into;
}
export function size(k = sharp) {
  sharp = k;
  W = innerWidth;
  H = innerHeight;
  phone = upright();
  full = phone || H <= 520;
  was = '';
  if (flat) return;
  R.setPixelRatio(Math.min(devicePixelRatio, 2) * sharp);
  R.setSize(W, H, false);
  cam.aspect = W / H;
  cam.clearViewOffset();
  cam.updateProjectionMatrix();
  was = '';
  if (P.swap === 1) lab.size();
}
export const quality = () => sharp;

// ---------- what the pointer is on ----------
const ray = new THREE.Raycaster(),
  hits = [];
function targets() {
  const none = new THREE.MeshBasicMaterial(),
    r = dev.root,
    c = dev.core,
    hit = (geo, name, x, y, z, parent) => {
      const m = new THREE.Mesh(geo, none);
      m.visible = false;
      m.position.set(x, y, z);
      m.userData.hit = name;
      parent.add(m);
      hits.push(m);
    };
  hit(new THREE.CylinderGeometry(0.5, 1, 3.2, 40).rotateX(Math.PI / 2), 'core', 0, 0, 1.6, c.L[1]);
  hit(new THREE.SphereGeometry(1, 24, 16), 'orb', 0, 0, 0, c.orb);
  c.pods.forEach((p, i) => hit(new THREE.SphereGeometry(0.21, 16, 10), 'lens' + i, 0, 0, 0.1, p));
  hit(new THREE.BoxGeometry(1.2, 0.6, 0.5), 'index', ...U(367, 248), 0.5, r);
  ['knobA', 'knobB'].forEach((n, i) => hit(new THREE.BoxGeometry(0.42, 0.62, 0.7), n, ...U(286, i ? 420 : 331), 0.14, r));
  hit(new THREE.BoxGeometry(0.42, 1.05, 0.7), 'clip', ...U(1058, 367), 0.4, r); // the metal clip on the right side
}
export function under(e) {
  if (flat) {
    // the parts one can press, from the front to the back: [name, reach]
    const w = view.name === 'works',
      hits = [...list.map((_, i) => ['lens' + i, 0.26]), ...(w ? [['orb', 0.64]] : [['core', 0.95]]), ...(w && full ? [] : [['index', 0.6, 0.3], ['clip', 0.22, 0.52], ['knobA', 0.3, 0.32], ['knobB', 0.3, 0.32]])];
    for (const [n, rx, ry = rx] of hits) {
      const [x, y] = find(n),
        k = (spot(1, 0, 0.5)[0] - spot(0, 0, 0.5)[0]) * (w && ry === rx ? dial().k * (n === 'orb' ? 1 : 1.2) : 1);
      if (((e.clientX - x) / rx) ** 2 + ((e.clientY - y) / ry) ** 2 < k * k) return n;
    }
    return undefined;
  }
  const b = R.domElement.getBoundingClientRect(),
    w = view.name === 'works';
  ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam);
  return ray.intersectObjects(hits.filter(({ userData: { hit: n } }) => (w ? n === 'orb' || (n[0] === 'l' ? +n[4] < list.length : n !== 'core' && !full) : n !== 'orb' && (n[0] !== 'l' || +n[4] < 6))), false)[0]?.object.userData.hit;
}
/** For tests: the middle of a target, in the window. */
export function find(name) {
  if (flat) {
    const w = view.name === 'works', { k, z } = dial();
    if (name.startsWith('lens')) {
      const a = +name[4] * slice() - P.ang;
      return w ? pod(a) : spot(Math.sin(a) * 1.17, Math.cos(a) * 1.17, 0.4 + OUT[1] * P.open);
    }
    if (name === 'orb') return spot(0, 0, z + 0.92 * k);
    if (name === 'core') return spot(0, 0, 0.5 + OUT[2] * P.open);
    return spot(...U(...{ index: [367, 248], clip: [1058, 367], knobA: [286, 331], knobB: [286, 420] }[name]), 0.6);
  }
  const o = hits.find((h) => h.userData.hit === name);
  o.updateWorldMatrix(true, false);
  o.getWorldPosition(v3);
  return spot(v3.x, v3.y, v3.z);
}
/** The points the inspect view's leader lines start from. */
export const joints = () => LAYERS.map((r, i) => spot(...pol(r, (phone ? 28 : 40) * D), OUT[i] * P.open + 0.4));
export const info = () => R?.info.render;
