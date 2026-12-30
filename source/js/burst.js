// One device comes apart and the other is put together, as a machine would do it. The large plates are cut into panels, and each panel is a
// module: it unlatches, swings open on the hinge at its outer edge and leaves the window outwards, with the screws and small parts that sit on
// it. The outer shell goes first. The other device is the same film run backwards: its modules come in from outside, unfold and lock, what is
// nearest the amber ball first and the shell last. Every piece carries a number (`aI`), and a small table on the graphics card says how its
// module moves, so the whole flight is one number per device, and the devices keep their few drawings at rest.
import * as THREE from 'three';
import { D, mix, clamp } from './kit.js';

const COLS = 3, // the hinge and when it leaves; the way out; the fold
  LATE = 0.62, // how long after the first module the last one leaves
  SHARE = 0.63; // each device has a little more than half of the time, so that they pass each other in the air
const v = new THREE.Vector3(),
  rnd = (n) => {
    const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  };

const HEAD = `attribute float aI; attribute vec3 aE; // aE: the faces that close a cut are folded up into a point, and this unfolds them
 uniform float uT; uniform highp sampler2D uP; varying float vLock;
vec4 bH, bW, bF; float bT, bGo, bUp; mat3 bR; bool bOn, bEnd;
mat3 about(vec3 u, float a) { float s = sin(a), c = cos(a), k = 1. - c;
  return mat3(c + u.x*u.x*k, u.x*u.y*k+u.z*s, u.x*u.z*k-u.y*s, u.x*u.y*k-u.z*s, c+u.y*u.y*k, u.y*u.z*k+u.x*s, u.x*u.z*k+u.y*s, u.y*u.z*k-u.x*s, c+u.z*u.z*k); }
float servo(float a, float b, float t) { t = clamp((t - a) / (b - a), 0., 1.); return t * t * t * (t * (t * 6. - 15.) + 10.); }
void burst() {
  bOn = uT > 0.; bEnd = dot(aE, aE) > 0.; vLock = 0.; if (!bOn) return;
  int i = int(max(aI, 0.) + .5); bH = texelFetch(uP, ivec2(0, i), 0); bW = texelFetch(uP, ivec2(1, i), 0); bF = texelFetch(uP, ivec2(2, i), 0);
  bT = clamp((uT - bH.w) / ${(1 - LATE).toFixed(2)}, 0., 1.);
  bUp = servo(0., .16, bT); bGo = clamp((bT - .38) / .62, 0., 1.); bGo = bGo * bGo * (1.5 - .5 * bGo);
  float open = .62 * servo(.12, .42, bT) + .38 * servo(.46, .74, bT);
  bR = about(vec3(bW.xy, 0.), bF.y * servo(.5, .95, bT)) * about(vec3(-bW.y, bW.x, 0.), -bF.x * open);
  vLock = smoothstep(0., .03, bT) * smoothstep(.30, .12, bT) * (bEnd ? 1. : .05); // a short amber light in the seams while a module is let go or locks
}
vec3 fly(vec3 p) { return bT >= 1. || (bEnd && bT <= 0.) ? vec3(0., 0., -90.) : bH.xyz + bR * (p - bH.xyz) + vec3(bW.xy * bW.z * bGo, bF.z * bUp + bW.w * bGo); }`;
/** Adds the flight to a material, once. `flight` holds the numbers that all pieces of one device share. */
function patch(m, flight) {
  if (m.userData.flies || m.isShaderMaterial || m.isSpriteMaterial) return;
  m.userData.flies = true;
  const old = m.onBeforeCompile,
    key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    old.call(m, s, r);
    Object.assign(s.uniforms, flight);
    s.vertexShader = s.vertexShader
      .replace('void main() {', HEAD + '\nvoid main() {\nburst();')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nif (bOn) transformedNormal = mat3(viewMatrix) * (bR * (transpose(mat3(viewMatrix)) * transformedNormal));')
      .replace('#include <project_vertex>', `vec4 mvPosition = vec4(bOn ? transformed + aE : transformed, 1.), flown;
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
if (bOn) { flown = modelMatrix * mvPosition; flown.xyz = fly(flown.xyz); mvPosition = viewMatrix * flown; } else mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
if (bOn) worldPosition = flown;
#endif`);
    s.fragmentShader = 'varying float vLock;\n' + s.fragmentShader.replace(/}\s*$/, 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .60, .20), vLock);\n}');
  };
  m.customProgramCacheKey = () => key + '|flies';
}

/**
 * Cuts a large part along straight lines, so that it can come apart too. The panels are closed where
 * they are cut. At rest the cuts do not show. Answers the new shape, the panel each corner belongs to, and how the ends of the cuts unfold. */
function shatter(geo, xs, ys) {
  const g = geo.index ? geo.toNonIndexed() : geo,
    names = Object.keys(g.attributes),
    size = names.map((n) => g.attributes[n].itemSize),
    at = names.indexOf('position'),
    out = names.map(() => []),
    cell = [],
    ends = [],
    marks = [],
    seams = new Map(),
    N = g.attributes.position.count;
  let from = 0;
  for (const n of names.slice(0, at)) from += g.attributes[n].itemSize;
  const cutBy = (poly, axis, c) => {
    const lo = [],
      hi = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length],
        a = p[from + axis] - c,
        b = q[from + axis] - c;
      if (a <= 0) lo.push(p);
      if (a >= 0) hi.push(p);
      if (a * b < 0) {
        const t = a / (a - b),
          m = p.map((x, j) => x + (q[j] - x) * t);
        lo.push(m);
        hi.push(m);
      }
    });
    return [lo, hi];
  };
  const split = (poly, axis, cuts, c = 0) => {
    if (!cuts.length) return [[poly, c]];
    const [lo, hi] = cutBy(poly, axis, cuts[0]);
    return [...(lo.length > 2 ? [[lo, c]] : []), ...(hi.length > 2 ? split(hi, axis, cuts.slice(1), c + 1) : [])];
  };
  let group = 0;
  for (let i = 0; i < N; i += 3) {
    while (g.groups[group] && i >= g.groups[group].start + g.groups[group].count) group++;
    const tri = [0, 1, 2].map((k) => names.flatMap((n, j) => Array.from({ length: size[j] }, (_, s) => g.attributes[n].array[(i + k) * size[j] + s])));
    for (const [a, cx] of split(tri, 0, xs))
      for (const [b, cy] of split(a, 1, ys))
        for (let k = 1; k < b.length - 1; k++)
          for (const p of [b[0], b[k], b[k + 1]]) {
            let o = 0;
            names.forEach((n, j) => {
              for (let s = 0; s < size[j]; s++) out[j].push(p[o++]);
            });
            cell.push(cx + cy * 16);
            ends.push(0, 0, 0);
            marks.push(g.groups[group]?.materialIndex ?? 0);
            for (const [axis, cuts, c] of [[0, xs, cx], [1, ys, cy]])
              for (const n of [c - 1, c]) {
                if (cuts[n] === undefined || Math.abs(p[from + axis] - cuts[n]) > 1e-5) continue;
                const id = [cx + cy * 16, axis, n, n === c ? 1 : -1].join(),
                  [q, z] = [p[from + 1 - axis], p[from + 2]],
                  e = seams.get(id) ?? { p, mat: marks.at(-1), box: [q, q, z, z] };
                e.box = [Math.min(e.box[0], q), Math.max(e.box[1], q), Math.min(e.box[2], z), Math.max(e.box[3], z)];
                seams.set(id, e);
              }
          }
  }
  for (const [id, { p, mat, box }] of seams) {
    const [c, axis, n, side] = id.split(',').map(Number),
      [a, b, z0, z1] = box;
    if ((b - a) * (z1 - z0) < 1e-4) continue;
    const corners = [[a, z0], [b, z0], [b, z1], [a, z0], [b, z1], [a, z1]];
    if ((side > 0) === (axis === 1)) corners.reverse();
    for (const [q, z] of corners) {
      const mid = axis ? [(a + b) / 2, ys[n], (z0 + z1) / 2] : [xs[n], (a + b) / 2, (z0 + z1) / 2],
        at = axis ? [q, ys[n], z] : [xs[n], q, z];
      let o = 0;
      names.forEach((name, j) => {
        for (let s = 0; s < size[j]; s++, o++) out[j].push(name === 'position' ? mid[s] : name === 'normal' ? (s === axis ? side : 0) : p[o]);
      });
      cell.push(c);
      ends.push(...at.map((x, s) => x - mid[s]));
      marks.push(mat);
    }
  }
  const r = new THREE.BufferGeometry();
  names.forEach((n, j) => r.setAttribute(n, new THREE.Float32BufferAttribute(out[j], size[j])));
  if (g.groups.length) marks.forEach((m, i) => (i && m === marks[i - 1] ? r.groups.at(-1).count++ : r.addGroup(i, 1, m)));
  return [r, cell, ends];
}

/**
 * Numbers the pieces of a device. Call it before still parts are joined. The groups in `whole` stay in one piece; parts wider than `wide` are
 * cut at the lines `xs` and `ys`, those in `rings` into quarters. The answer goes to `ready()`.
 */
export function pieces(root, { whole = [], skip = [], rings = [], wide = 4.6, xs = [], ys = [] } = {}) {
  const flight = { uT: { value: 0 }, uP: { value: null } },
    list = [], // the box of each piece, in the space of the group that carries it
    glow = [],
    kept = new Set(whole),
    out = new Set(skip); // not on show
  root.updateMatrixWorld(true);
  const put = (home, box) => list.push({ home, box }) - 1,
    boxOf = (m, home) => {
      const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position);
      return b.applyMatrix4(new THREE.Matrix4().copy(home.matrixWorld).invert().multiply(m.matrixWorld));
    },
    fill = (g, name, x, size = 1) => g.setAttribute(name, new THREE.BufferAttribute(Array.isArray(x) ? new Float32Array(x) : new Float32Array(g.attributes.position.count * size).fill(x), size));
  const walk = (o, one, ring) => {
    ring ||= rings.includes(o);
    if (out.has(o)) one = -1;
    else if (kept.has(o)) {
      const b = new THREE.Box3();
      o.traverse((m) => m.isMesh && !m.isInstancedMesh && !m.material.isShaderMaterial && m.material.visible !== false && b.union(boxOf(m, o)));
      one = put(o, b);
    }
    if (o.isSprite) glow.push([o, o.scale.clone()]);
    if (o.isMesh && !o.material.isShaderMaterial) {
      const home = o.parent,
        g = o.geometry;
      [o.material].flat().forEach((m) => patch(m, flight));
      if (o.isInstancedMesh) {
        o.geometry = Object.assign(new THREE.BufferGeometry(), { index: g.index });
        for (const n in g.attributes) o.geometry.setAttribute(n, g.attributes[n]);
        for (const { start, count, materialIndex } of g.groups) o.geometry.addGroup(start, count, materialIndex);
        const ids = new Float32Array(o.count),
          b0 = new THREE.Box3().setFromBufferAttribute(g.attributes.position),
          M = new THREE.Matrix4();
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M);
          ids[i] = one ?? put(home, b0.clone().applyMatrix4(M).applyMatrix4(o.matrix));
        }
        o.geometry.setAttribute('aI', new THREE.InstancedBufferAttribute(ids, 1));
        fill(o.geometry, 'aE', 0, 3);
      } else {
        const s = boxOf(o, home).getSize(v),
          straight = !o.position.x && !o.position.y && !o.rotation.x && !o.rotation.y && !o.rotation.z;
        if (one == null && straight && Math.max(s.x, s.y) > (ring ? 0.9 : wide)) {
          const [q, cell, ends] = shatter(g, ring ? [0] : xs, ring ? [0] : ys),
            ids = new Map(),
            p = q.attributes.position;
          for (const c of new Set(cell)) {
            const bb = new THREE.Box3();
            cell.forEach((d, i) => d === c && bb.expandByPoint(v.fromBufferAttribute(p, i)));
            ids.set(c, put(home, bb.applyMatrix4(o.matrix)));
          }
          fill(q, 'aI', cell.map((c) => ids.get(c)));
          fill(q, 'aE', ends, 3);
          o.geometry = q;
        } else {
          o.geometry = g.clone();
          fill(o.geometry, 'aI', one ?? put(home, boxOf(o, home)));
          fill(o.geometry, 'aE', 0, 3);
        }
      }
    }
    for (const c of o.children) walk(c, one, ring);
  };
  walk(root);
  return { root, list, flight, glow };
}

/** Makes room for the tables. */
export function ready(...devices) {
  for (const X of devices) {
    X.table = new Float32Array(X.list.length * COLS * 4);
    X.flight.uP.value = Object.assign(new THREE.DataTexture(X.table, COLS, X.list.length, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true });
  }
}
/**
 * Reads where the pieces are now (the core may have been turned since the last time) and plans how each leaves. `ball`: the amber ball,
 * { p, r }. `see`: the half width and half height of what the camera sees, and its middle.
 */
export function measure(X, ball, see) {
  X.root.updateMatrixWorld(true);
  const all = X.list.map((p, i) => {
      const b = p.box.clone().applyMatrix4(p.home.matrixWorld),
        h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
      return { i, b, c: b.getCenter(new THREE.Vector3()), h, r: Math.hypot(h.x, h.y) };
    }),
    modules = all.filter((m) => m.r > 0.3),
    whole = modules.reduce((b, m) => b.union(m.b), new THREE.Box3()),
    mid = whole.getCenter(new THREE.Vector3()),
    size = whole.getSize(new THREE.Vector3());
  for (const m of modules) {
    // the way out: up, down, left, right or at 45 degrees, as on rails
    const eighth = Math.round((Math.atan2((m.c.y - mid.y) * (size.x / size.y) * 0.8, m.c.x - mid.x) + (rnd(m.i) - 0.5) * 0.3) / (45 * D)),
      turn = (eighth === 2 ? (m.c.x > mid.x + (rnd(m.i + 0.4) - 0.5) * 0.4 ? 1 : 3) : eighth) * 45 * D, // never straight up: the name stands there
      d = [Math.cos(turn), Math.sin(turn)],
      reach = Math.abs(d[0]) * m.h.x + Math.abs(d[1]) * m.h.y, // from its middle to its outer edge
      away = Math.hypot(m.c.x - ball.p.x, m.c.y - ball.p.y),
      under = away < ball.r + Math.min(m.h.x, m.h.y) * 0.6, // it would swing through the ball: it slides out instead
      far = Math.min(...[0, 1].map((a) => (Math.abs(d[a]) < 0.1 ? 99 : (see.half[a] + m.r * 2.4 + Math.abs((a ? m.c.y : m.c.x) - see.mid[a]) * 0.2 + 0.6) / Math.abs(d[a])))),
      front = clamp((m.b.max.z - whole.min.z) / size.z),
      first = 0.68 * clamp(away / (size.x * 0.55)) + 0.32 * front;
    m.row = [
      ...[m.c.x + d[0] * reach, m.c.y + d[1] * reach, m.c.z, LATE * clamp(1 - first + (rnd(m.i + 0.5) - 0.5) * 0.12)],
      ...[...d, far, under ? 0.2 : mix(0.6, 2.4, rnd(m.i + 0.2))],
      ...(under ? [0, 0, 0, 0] : [mix(115, 165, rnd(m.i + 0.3)) * D, (rnd(m.i + 0.7) > 0.5 ? 1 : -1) * 90 * D, 0.16 + 0.2 * front, 0]),
    ];
  }
  // a small part rides on the module it sits on
  const gap = (b, c, k) => Math.max(b.min[k] - c[k], 0, c[k] - b.max[k]),
    seat = ({ c }) => modules.reduce((best, n) => ((n.q = Math.hypot(gap(n.b, c, 'x'), gap(n.b, c, 'y'), gap(n.b, c, 'z')) * 4 + n.r * 0.15), !best || n.q < best.q ? n : best), null);
  for (const m of all) X.table.set((m.row ? m : seat(m)).row, m.i * COLS * 4);
  X.flight.uP.value.needsUpdate = true;
}
/** `t` 0..1: from the first device whole to the second device whole. */
export function fly(A, B, t) {
  const on = t > 0 && t < 1,
    a = clamp(t / SHARE),
    b = clamp((1 - t) / SHARE);
  A.flight.uT.value = on ? Math.max(a, 1e-5) : 0;
  B.flight.uT.value = on ? Math.max(b, 1e-5) : 0;
  A.root.visible = a < 1;
  B.root.visible = b < 1;
  for (const [X, k] of [[A, 1 - t * 9], [B, t * 9 - 8]]) for (const [s, size] of X.glow) s.scale.copy(size).multiplyScalar(clamp(k) || 1e-4);
}
