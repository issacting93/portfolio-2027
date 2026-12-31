// The device in 3D: its studio, its camera and its mechanism. It holds no clock of its own. app.js moves the numbers in `P` with anime.js
// and calls `frame()`; a frame is drawn only when one of those numbers has changed, so a page at rest costs nothing.
import * as THREE from 'three';
import { BALL, build, U } from './device.js';
import { fly, measure, ready } from './burst.js';
import { ETCH, backdrop, memory } from './dial.js';
import { orbMaterial } from './glass.js';
import { sign } from './sign.js';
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
  swap: 0, // 0 this device, 1 the research recorder; between them only the amber ball stays whole
  dx: 0, // looking round the device by hand
  dy: 0,
  yaw: 0, // the ball in the middle, turned by hand
  pitch: 0,
  lx: 0, // and leaning towards the pointer
  ly: 0,
  poke: 0, // pressed in
  idle: 1, // nothing chosen: the ball carries no icon
  memo: 0, // clear and grown, with the project's picture in it
};
export const view = { name: 'home', sel: 0 };
const FRONT = 0.62; // the front of the acrylic
const OUT = [0.12, 0.75, 1.4, 2.05, 2.7]; // how far each layer of the core slides
/** The open dial: how large it is and how far it rises. It lies in the glass, or fills the window where that would be too small (`full`). */
const dial = () => (full ? { k: 1, z: 0.95 } : { k: 0.84, z: 0.5 });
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
  old = null, // the project before it
  from = null,
  pose = null,
  sharp = 1, // lowered on a machine that cannot keep up
  was = '';
const v3 = new THREE.Vector3();
let plate = null, // the name in metal
  along = () => null,
  told = () => '';
/** `f` lays the words of the page once the camera stands, and answers where the name is; `key` changes when the name does. */
export const onPose = (f, key) => ((along = f), (told = key));
const settle = () => {
  const s = along();
  plate?.userData.place(cam, s, W, H);
};

/** Draws the device in SVG from now on. Everything else on the page works as before. */
export function sketch(host, records) {
  flat = drawing(host);
  scene = R = plate = null;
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
  R.debug.checkShaderErrors = new URLSearchParams(location.search).has('hold'); // asking for them holds up the page: only in tests
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(20, 1, 1, 80);
  studio();
  await breath();
  dev = build([]);
  await breath();
  scene.add(dev.root, (plate = sign()));
  back = backdrop(dev.root, dev.glass, dev.core.orb.material.userData.u);
  R.localClippingEnabled = true;
  targets();
  size();
}
/** Compiles what is in `root` beside the page, not in its way: once for the window, and the solid parts once more for what shows through the acrylic. */
async function compile(root) {
  const solid = [];
  root.traverse((o) => o.isMesh && ![o.material].flat().some((m) => m.transparent || m.transmission) && solid.push(o));
  R.compile(root, cam, scene);
  const seen = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }),
    tone = R.toneMapping;
  R.setRenderTarget(seen);
  R.toneMapping = THREE.NoToneMapping;
  R.compile({ traverse: (f) => solid.forEach(f), traverseVisible() {} }, cam, scene);
  R.toneMapping = tone;
  R.setRenderTarget(null);
  seen.dispose();
  const end = performance.now() + 20000;
  while (R.info.programs.some((p) => !p.isReady()) && performance.now() < end) await breath(16);
  // where the browser cannot compile beside the page, the wait comes here: one program at a time, so that the page can answer in between
  let since = performance.now();
  for (const p of [...R.info.programs]) {
    p.getUniforms();
    if (performance.now() - since > 40) await breath(), (since = performance.now());
  }
}
const breath = (ms = 0) => new Promise((r) => setTimeout(r, ms));
/** Compiles every material and uploads every picture before they are needed, so that the first move does not stutter. */
export async function warm(records) {
  fill(records);
  back.set(1, 0, true);
  await compile(scene);
  was = '';
}
export const upload = (r) => [false, true].forEach((lens) => R?.initTexture(memory(r, wake, lens)));
const wake = () => (was = ''); // a picture has arrived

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
  lamp = new THREE.PointLight('#fff6ec', 0.12, 2.2, 1.6);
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
/** The ball in the middle: its size and how far its centre stands off the board. */
function ball() {
  const q = ease(clamp((P.dial - 0.12) / 0.8)),
    k = mix(1, dial().k, q) * (1 + 0.13 * q),
    grown = ease(clamp(P.memo));
  return { r: BALL * k * mix(1, 1.72, grown) * (1 - 0.045 * P.poke), z: dial().z * q + (0.4 - 0.05 * P.poke) * k + OUT[4] * P.open + 0.55 * grown };
}
/** The same, as a circle in the window. */
export function eye() {
  const { r, z } = ball(),
    [x, y] = spot(0, 0, z);
  return { x, y, r: spot(r, 0, z)[0] - x };
}
/** How far a place in the window is from the middle of the ball; 1 is its rim. */
export function reach(px, py) {
  const { x, y, r } = eye();
  return [(px - x) / r, (py - y) / r];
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
    if (records[i]) p.userData.relief.value = memory(records[i], wake, true);
  });
  was = '';
}
/** Puts a project in the large orb; `P.mix` 0..1 then turns the old one into it. */
export function show(r) {
  if (big === r) return false;
  if (flat) flat.show(r);
  else {
    const u = dev.core.orb.material.userData.u,
      m = memory(r, wake),
      e = memory(r, wake, 'cut');
    u.a.value = big ? u.b.value : m;
    u.b.value = m;
    u.ea.value = big ? u.eb.value : e;
    u.eb.value = e;
  }
  P.mix = big ? 0 : 1;
  old = big;
  big = r;
  return true;
}

// ---------- a frame ----------
let shade = '';
const turned = new THREE.Matrix4(),
  records = (i, r) => +(list[i] === r);
export function frame(force) {
  const now = [...Object.values(P), view.name, view.sel, list.length, W, H, sharp, told()].join();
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
    settle();
    flat.draw(P, { N: list.length, full, dial: dial(), OUT, ball: ball() });
    return true;
  }
  cam.position.set(pose.x + Math.sin(a) * c * pose.d, pose.y + Math.sin(e) * pose.d, pose.z + Math.cos(a) * c * pose.d);
  cam.lookAt(pose.x, pose.y, pose.z);
  cam.updateMatrixWorld();
  settle();

  const { core, knobs, index } = dev,
    q = ease(clamp((P.dial - 0.12) / 0.8)),
    N = list.length;
  core.L.forEach((l, i) => (l.position.z = OUT[i] * P.open));
  core.rotor.rotation.z = P.ang;
  core.turn.rotation.z = -P.ang * 1.6;
  core.wind.rotation.z = P.ang * 0.5;
  lamp.position.set(0, 0, OUT[4] * P.open + 1.15);
  knobs[0].rotation.x = -P.ang * 2;
  knobs[1].rotation.x = -P.ang * 2;
  index.position.z = -0.14 * P.press;
  // in Works the dial is the one on Home, lifted off the board and a little larger: the same rings, coils and lamp, with a project's icon in each glass orb
  core.root.position.z = dial().z * q;
  core.root.scale.setScalar(mix(1, dial().k, q));
  core.L.forEach((l) => l.scale.setScalar(1 + 0.13 * q));
  core.spokes.visible = q < 0.5 || N === 6; // there are six of them
  const lit = mix(0.9, 1, q),
    step = slice(),
    placed = -P.ang / step,
    lights = ease(clamp(P.mix * 1.8));
  core.pods.forEach((p, i) => {
    p.visible = i < N;
    if (!p.visible) return;
    const f = p.userData,
      a = i * step,
      off = Math.abs(((((i + placed + N / 2) % N) + N) % N) - N / 2), // places away from the top
      foc = clamp(1 - off) * q,
      g0 = ease(clamp(P.grow * 1.6 - (Math.min(i, N - i) / N) * 1.2));
    p.position.set(Math.sin(a) * 1.17, Math.cos(a) * 1.17, 0.33);
    p.rotation.z = -P.ang;
    p.scale.setScalar(mix(1, (1.22 + 0.34 * foc) * (N > 7 ? 0.92 : 1), q) * Math.max(0.001, g0) * (N === 6 ? 1 : q));
    f.lit.value = lit * (1 - 0.6 * clamp(P.memo));
    f.near.value = foc;
    f.on.value = Math.max(records(i, big) * lights, records(i, old) * (1 - lights)) * (1 - P.idle); // the chosen one is lit; the last one goes out
  });
  // the ball: its etching belongs to the chosen project
  const { orb } = core,
    u = orb.material.userData.u,
    size = ball();
  u.m.value = P.mix;
  u.memo.value = P.memo;
  u.idle.value = P.idle;
  u.poke.value = P.poke;
  orb.scale.setScalar(size.r / core.L[4].scale.x / core.root.scale.x);
  orb.position.z = ((size.z - core.root.position.z) / core.root.scale.x - core.L[4].position.z) / core.L[4].scale.x;
  orb.rotation.set(P.pitch + P.ly, P.yaw + P.lx, 0);
  orb.updateMatrix();
  u.spin.value.setFromMatrix4(turned.extractRotation(orb.matrix));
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
export const lend = () => ({ R, scene, cam, sun: key, settle });
/** Takes the finished recorder in, and makes the ball that stands between the two devices. */
export async function welcome(other) {
  lab = other;
  lab.dev.root.visible = false; // compiling takes a while, and the page may be drawn in the middle of it
  scene.add(lab.dev.root);
  ready(dev.flying, lab.flying);
  orb = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), orbMaterial(ETCH));
  orb.material.userData.u.idle.value = 1;
  scene.add(orb);
  await compile(scene);
  // one picture with everything in it, drawn over at once: the shapes and pictures go to the graphics card now, not in the middle of the switch
  lab.dev.root.visible = true;
  R.render(scene, cam);
  lab.dev.root.visible = orb.visible = false;
  frame(true);
}
let orb, ends; // the ball on its way, and its two places: middle, radius, turn
const seat = (o, r) => ({ p: o.getWorldPosition(new THREE.Vector3()), r: r * o.getWorldScale(v3).x, q: o.getWorldQuaternion(new THREE.Quaternion()) });
/** Call it before `P.swap` leaves 0 or 1. */
export function part() {
  if (!P.swap) frame(true); // the ball where it is with nothing chosen
  there = lab.home();
  const c = Math.cos(there.e * D);
  cam.position.set(there.x, there.y + Math.sin(there.e * D) * there.d, there.z + c * there.d);
  cam.lookAt(there.x, there.y, there.z);
  lab.view(cam);
  cam.updateMatrixWorld();
  dev.root.updateMatrixWorld(true);
  lab.dev.root.updateMatrixWorld(true);
  ends = [seat(dev.core.orb, 1), seat(lab.dev.orb, lab.dev.orb.geometry.parameters.radius)];
  const see = (g, h = Math.tan(10 * D) * g.d * 1.15) => ({ half: [(h * W) / g.h, h], mid: [g.x, g.y] }); // a little more than the window, for the parts that come nearer
  measure(dev.flying, ends[0], see({ ...goal('home'), h: H }));
  measure(lab.flying, ends[1], see(there));
  was = '';
  const title = lab.title();
  if (!P.swap) lens(); // the first frames still show this device
  return title; // how large the name is there, and where it stands
}
/** The ball between the two: it stays while one device leaves it, and glides to its place while the other closes round it. */
function carry(t) {
  const [a, b] = ends,
    k = ease(clamp((t - 0.42) / 0.17)),
    bare = Math.sin(Math.PI * clamp((t - 0.25) / 0.5)) ** 2, // it stands alone
    u = orb.material.userData.u;
  orb.position.lerpVectors(a.p, b.p, k);
  orb.position.z += 0.3 * bare;
  orb.scale.setScalar(mix(a.r, b.r, k) * (1 + 0.12 * bare));
  orb.quaternion.setFromAxisAngle(UP, TAU * ease(t)).multiply(turn.slerpQuaternions(a.q, b.q, k)); // once round
  orb.updateMatrix();
  u.spin.value.setFromMatrix4(turned.extractRotation(orb.matrix));
  u.scale.value = k;
}
const UP = new THREE.Vector3(0, 1, 0),
  turn = new THREE.Quaternion();
/** A frame between the two: the camera swings round while one device leaves the ball in panels and the other closes round it. */
function change() {
  const t = P.swap,
    k = ease(clamp((t - 0.2) / 0.6)),
    g = { ...goal('home'), h: H, top: 0 },
    p = {};
  for (const q in g) p[q] = mix(g[q], there[q], k);
  const s = Math.sin(t * Math.PI),
    a = (p.a - 20 * s) * D,
    e = (p.e + 9 * s) * D,
    d = p.d * (1 + 0.12 * s),
    c = Math.cos(e);
  cam.position.set(p.x + Math.sin(a) * c * d, p.y + Math.sin(e) * d, p.z + Math.cos(a) * c * d);
  cam.lookAt(p.x, p.y, p.z);
  lab.view(cam, p.h, p.top);
  cam.updateMatrixWorld();
  settle();
  mood(t);
  if (t < 1) carry(t);
  if (t === 1) R.shadowMap.needsUpdate = true; // the last picture of the shadows was taken with pieces in the air
  R.render(scene, cam);
  return true;
}
/** Everything that belongs to one of the two: which pieces show, light, reflections and the shadows on the ground. */
export function mood(t) {
  fly(dev.flying, lab.flying, t);
  const away = t > 0 && t < 1;
  orb.visible = away;
  dev.core.orb.visible = lab.dev.orb.visible = !away;
  scene.environment = t < 0.5 ? walls : lab.air;
  lamp.intensity = 0.12 * clamp(1 - t * 8);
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
/** The camera sees the whole window; the recorder may use a part of it. */
function lens() {
  cam.aspect = W / H;
  cam.clearViewOffset();
  cam.updateProjectionMatrix();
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
  lens();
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
