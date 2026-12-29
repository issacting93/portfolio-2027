// Taking one device apart and putting the other together from its pieces. Every piece carries a number (`aI`), and a small table on the
// graphics card says where that piece goes, so the whole flight is one number per device, and the devices keep their few drawings at rest.
import * as THREE from 'three';
import { TAU, mix, clamp } from './kit.js';

const COLS = 3, // the middle, the way out, the spin
  LATE = 0.24; // how long after the first piece the last one leaves
const v = new THREE.Vector3(),
  rnd = (n) => {
    const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  };

const HEAD = `attribute float aI; uniform float uT; uniform float uB; uniform highp sampler2D uP;
vec4 bC, bO, bS; float bK, bV; mat3 bR; bool bOn;
void burst() {
  bOn = uT > 0.; if (!bOn) return;
  int i = int(max(aI, 0.) + .5); bC = texelFetch(uP, ivec2(0, i), 0); bO = texelFetch(uP, ivec2(1, i), 0); bS = texelFetch(uP, ivec2(2, i), 0);
  float t = clamp((uT - bC.w) / ${(1 - LATE).toFixed(2)}, 0., 1.), k = uB > .5 ? 2. - 2. * t : 2. * t; bV = uB > .5 ? step(.5, t) : 1. - step(.5, t);
  k = clamp(k, 0., 1.); bK = k * k * (3. - 2. * k);
  float n = length(bS.xyz), a = n * bK * (uB > .5 ? -1. : 1.), s = sin(a), c = cos(a); vec3 u = bS.xyz / max(n, 1e-4);
  bR = mat3(c + u.x*u.x*(1.-c), u.x*u.y*(1.-c)+u.z*s, u.x*u.z*(1.-c)-u.y*s, u.x*u.y*(1.-c)-u.z*s, c+u.y*u.y*(1.-c), u.y*u.z*(1.-c)+u.x*s, u.x*u.z*(1.-c)+u.y*s, u.y*u.z*(1.-c)-u.x*s, c+u.z*u.z*(1.-c));
}
vec3 fly(vec3 p) {
  float lift = 1. - (1. - bK) * (1. - bK), side = bK * smoothstep(0., .7, bK), size = mix(1., bO.w, smoothstep(.35, 1., bK)) * bV;
  return bC.xyz + bR * (p - bC.xyz) * size + vec3(bO.xy * side, bO.z * lift);
}`;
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
      .replace('#include <project_vertex>', `vec4 mvPosition = vec4(transformed, 1.), flown;
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
if (bOn) { flown = modelMatrix * mvPosition; flown.xyz = fly(flown.xyz); mvPosition = viewMatrix * flown; } else mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
if (bOn) worldPosition = flown;
#endif`);
  };
  m.customProgramCacheKey = () => key + '|flies';
}

/** Cuts a large part along straight lines, so that it can come apart too. At rest the cuts do not show. */
function shatter(geo, xs, ys) {
  const g = geo.index ? geo.toNonIndexed() : geo,
    names = Object.keys(g.attributes),
    size = names.map((n) => g.attributes[n].itemSize),
    at = names.indexOf('position'),
    out = names.map(() => []),
    cell = [],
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
  for (let i = 0; i < N; i += 3) {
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
          }
  }
  const r = new THREE.BufferGeometry();
  names.forEach((n, j) => r.setAttribute(n, new THREE.Float32BufferAttribute(out[j], size[j])));
  return [r, cell];
}

/**
 * Numbers the pieces of a device. Call it before still parts are joined. The groups in `whole` stay in one piece; parts wider than `wide` are
 * cut at the lines `xs` and `ys`. The answer goes to `pair()`.
 */
export function pieces(root, { whole = [], skip = [], wide = 4.6, xs = [], ys = [] } = {}) {
  const flight = { uT: { value: 0 }, uB: { value: 0 }, uP: { value: null } },
    list = [], // the middle of each piece, in the space of the group that carries it
    near = new Map(), // small parts that touch, such as a screw and its washer, fly as one
    glow = [],
    kept = new Set(whole),
    out = new Set(skip); // not on show, so nothing should turn into them
  root.updateMatrixWorld(true);
  const put = (home, box, small, slab) => {
      const c = box.getCenter(new THREE.Vector3()),
        r = box.getSize(v).length() / 2,
        w = home.localToWorld(c.clone());
      if (small && r < 0.2) {
        const k = [home.uuid, Math.round(w.x / 0.13), Math.round(w.y / 0.13)].join();
        if (near.has(k)) return near.get(k);
        near.set(k, list.length);
      }
      return list.push({ home, c, r, w, slab }) - 1;
    },
    boxOf = (m, home) => {
      const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position);
      return b.applyMatrix4(new THREE.Matrix4().copy(home.matrixWorld).invert().multiply(m.matrixWorld));
    };
  const mark = (m, id) => m.geometry.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count).fill(id), 1));
  const walk = (o, one) => {
    if (out.has(o)) one = -1;
    else     if (kept.has(o)) {
      const b = new THREE.Box3();
      o.traverse((m) => m.isMesh && !m.isInstancedMesh && !m.material.isShaderMaterial && m.material.visible !== false && b.union(boxOf(m, o)));
      one = put(o, b);
    }
    if (o.isSprite) glow.push([o, o.scale.clone()]);
    if (o.isMesh && !o.material.isShaderMaterial) {
      const home = o.parent,
        many = Array.isArray(o.material);
      [o.material].flat().forEach((m) => patch(m, flight));
      const g = o.geometry;
      if (o.isInstancedMesh) {
        o.geometry = Object.assign(new THREE.BufferGeometry(), { index: g.index });
        for (const n in g.attributes) o.geometry.setAttribute(n, g.attributes[n]);
        for (const { start, count, materialIndex } of g.groups) o.geometry.addGroup(start, count, materialIndex);
        const ids = new Float32Array(o.count),
          b0 = new THREE.Box3().setFromBufferAttribute(g.attributes.position),
          M = new THREE.Matrix4();
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M);
          ids[i] = one ?? put(home, b0.clone().applyMatrix4(M).applyMatrix4(o.matrix), true);
        }
        o.geometry.setAttribute('aI', new THREE.InstancedBufferAttribute(ids, 1));
      } else {
        const b = boxOf(o, home),
          s = b.getSize(new THREE.Vector3());
        if (one == null && !many && Math.max(s.x, s.y) > wide && !o.position.x && !o.position.y) {
          const [q, cell] = shatter(g, xs, ys),
            p = q.attributes.position,
            ids = new Map(),
            a = new Float32Array(cell.length);
          for (const c of new Set(cell)) {
            const bb = new THREE.Box3();
            cell.forEach((d, i) => d === c && bb.expandByPoint(v.fromBufferAttribute(p, i)));
            ids.set(c, put(home, bb.applyMatrix4(o.matrix), false, true));
          }
          cell.forEach((c, i) => (a[i] = ids.get(c)));
          q.setAttribute('aI', new THREE.BufferAttribute(a, 1));
          o.geometry = q;
        } else {
          o.geometry = g.clone();
          mark(o, one ?? put(home, b, true));
        }
      }
    }
    for (const c of o.children) walk(c, one);
  };
  walk(root);
  return { root, list, flight, glow };
}

/** Finds for each piece of one device the piece of the other that it turns into, and a place in the air where they change over. */
export function pair(A, B) {
  const mate = (X, Y) => {
    const free = new Set(Y.list),
      o = [...X.list].sort((a, b) => b.r - a.r);
    for (const p of o) {
      let best = null,
        low = Infinity;
      for (const q of free) {
        const d = Math.abs(Math.log(p.r / q.r)) * 1.3 + Math.hypot(p.w.x - q.w.x, p.w.y - q.w.y) * 0.45 + (p.slab === q.slab ? 0 : 2.5);
        if (d < low) (low = d), (best = q);
      }
      if (!best) return;
      free.delete(best);
      p.mate = best;
      best.mate = p;
    }
  };
  A.list.length < B.list.length ? mate(A, B) : mate(B, A);
  let n = 0;
  for (const X of [A, B])
    for (const p of X.list) {
      if (p.air) continue;
      const q = p.mate,
        i = n++,
        r = q ? Math.min(p.r, q.r) * (p.slab ? 0.45 : 0.85) : 0.02,
        x = q ? mix(p.w.x, q.w.x, 0.5) : p.w.x,
        y = q ? mix(p.w.y, q.w.y, 0.5) : p.w.y,
        a = Math.atan2(y - 0.1, x) + (rnd(i) - 0.5) * 1.8 * (1 - 0.8 * clamp(p.r / 0.95)),
        big = clamp(p.r / 0.95), // plates part like the leaves of an exploded drawing, small parts scatter
        far = mix(0.3 + 4.2 * Math.sqrt(rnd(i + 0.3)), Math.hypot(x, y) * (1.12 + 0.22 * rnd(i + 0.6)), big),
        spin = new THREE.Vector3(rnd(i + 0.1) - 0.5, rnd(i + 0.2) - 0.5, (rnd(i + 0.4) - 0.5) * 0.7).normalize().multiplyScalar(mix(2.8, 0.38, clamp(p.r / 0.95))),
        at = { air: new THREE.Vector3(Math.cos(a) * far * 1.2, 0.1 + Math.sin(a) * far * 0.85, 0.5 + rnd(i + 0.8) * 3.4), late: LATE * clamp(0.65 * (far / 4.5) + 0.35 * rnd(i + 0.9)), spin };
      Object.assign(p, at, { small: r / p.r });
      if (q) Object.assign(q, at, { small: r / q.r });
    }
  for (const X of [A, B]) {
    X.table = new Float32Array(X.list.length * COLS * 4);
    X.flight.uP.value = Object.assign(new THREE.DataTexture(X.table, COLS, X.list.length, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true });
  }
  B.flight.uB.value = 1;
}
/** Reads where the pieces are now: the core may have been turned since the last time. */
export function measure(X) {
  X.root.updateMatrixWorld(true);
  X.list.forEach((p, i) => {
    v.copy(p.c);
    p.home.localToWorld(v);
    X.table.set([v.x, v.y, v.z, p.late, p.air.x - v.x, p.air.y - v.y, p.air.z - v.z, p.small, p.spin.x, p.spin.y, p.spin.z, 0], i * COLS * 4);
  });
  X.flight.uP.value.needsUpdate = true;
}
/** `t` 0..1: from the first device whole to the second device whole. */
export function fly(A, B, t) {
  const on = t > 0 && t < 1;
  A.flight.uT.value = B.flight.uT.value = on ? Math.max(t, 1e-5) : 0;
  A.root.visible = t < 0.5 + LATE / 2 + 0.01;
  B.root.visible = t > 0.5 * (1 - LATE) - 0.01;
  for (const [X, k] of [[A, 1 - t * 9], [B, t * 9 - 8]]) for (const [s, size] of X.glow) s.scale.copy(size).multiplyScalar(clamp(k) || 1e-4);
}
