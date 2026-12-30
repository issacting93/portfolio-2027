// One device goes into the amber ball and the other comes out of it. What is farthest from the ball leaves first and arrives last, so the
// old device closes from its edge inwards and the new one grows from the ball outwards: a ring of light runs over the plates, which stay where they
// are, and the small parts are drawn into the ball. Every piece carries a number (`aI`), and a small table
// on the graphics card says where that piece is and when it leaves, so the whole flight is one number per device, and the devices keep their
// few drawings at rest.
import * as THREE from 'three';
import { clamp } from './kit.js';

const COLS = 2, // the middle and when it leaves; the turn on the way
  LATE = 0.58, // how long after the first piece the last one leaves
  RING = 0.88, // when the ring has closed on the ball
  GONE = 0.47; // when the first device is in the ball; the second begins to come out as long before the end
const v = new THREE.Vector3(),
  rnd = (n) => {
    const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return s - Math.floor(s);
  };

const HEAD = `attribute float aI; uniform float uT; uniform vec3 uO; uniform highp sampler2D uP; varying vec3 vRing;
vec4 bC, bS; float bK; mat3 bR; bool bOn;
void burst() {
  bOn = uT > 0.; if (!bOn) return;
  int i = int(max(aI, 0.) + .5); bC = texelFetch(uP, ivec2(0, i), 0); bS = texelFetch(uP, ivec2(1, i), 0);
  float t = clamp((uT - bC.w) / ${(1 - LATE).toFixed(2)}, 0., 1.); bK = t * t * (1.6 - .6 * t);
  if (bS.w == 0.) { bR = mat3(1.); return; }
  float n = length(bS.xyz), a = n * bK, s = sin(a), c = cos(a); vec3 u = bS.xyz / max(n, 1e-4);
  bR = mat3(c + u.x*u.x*(1.-c), u.x*u.y*(1.-c)+u.z*s, u.x*u.z*(1.-c)-u.y*s, u.x*u.y*(1.-c)-u.z*s, c+u.y*u.y*(1.-c), u.y*u.z*(1.-c)+u.x*s, u.x*u.z*(1.-c)+u.y*s, u.y*u.z*(1.-c)-u.x*s, c+u.z*u.z*(1.-c));
}
vec3 fly(vec3 p) { // round the ball and into it; a plate stays
  vRing = vec3(p.xy - uO.xy, bS.w); if (bS.w == 0.) return p;
  float a = bS.w * bK, s = sin(a), c = cos(a); vec3 r = bC.xyz - uO; r.xy = mat2(c, s, -s, c) * r.xy; r *= 1. - bK; r.z += .55 * sin(3.14159 * bK);
  return uO + r + bR * (p - bC.xyz) * (1. - smoothstep(.10, 1., bK));
}`;
const RIM = `uniform float uT, uR; varying vec3 vRing;
float rim() { if (uT <= 0. || vRing.z != 0.) return 0.; float d = uR - length(vRing.xy); if (d < 0.) discard; return smoothstep(.05, 0., d) + .35 * smoothstep(.45, 0., d) * smoothstep(.45, 0., d); }
`;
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
    s.fragmentShader = RIM + s.fragmentShader.replace('void main() {', 'void main() {\nfloat edge_ = rim();').replace(/}\s*$/, 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1., .66, .28), min(1., edge_));\n}');
  };
  m.customProgramCacheKey = () => key + '|flies';
}

/**
 * Numbers the pieces of a device. Call it before still parts are joined. The groups in `whole` stay in one piece. The answer goes to `ready()`.
 */
export function pieces(root, { whole = [], skip = [] } = {}) {
  const flight = { uT: { value: 0 }, uR: { value: 99 }, uO: { value: new THREE.Vector3() }, uP: { value: null } },
    list = [], // the middle of each piece, in the space of the group that carries it
    near = new Map(), // small parts that touch, such as a screw and its washer, fly as one
    glow = [],
    kept = new Set(whole),
    out = new Set(skip); // not on show, so nothing should turn into them
  root.updateMatrixWorld(true);
  const put = (home, box, small) => {
      const c = box.getCenter(new THREE.Vector3()),
        r = box.getSize(v).length() / 2,
        w = home.localToWorld(c.clone());
      if (small && r < 0.2) {
        const k = [home.uuid, Math.round(w.x / 0.13), Math.round(w.y / 0.13)].join();
        if (near.has(k)) return near.get(k);
        near.set(k, list.length);
      }
      return list.push({ home, c, r, w }) - 1;
    },
    boxOf = (m, home) => {
      const b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position);
      return b.applyMatrix4(new THREE.Matrix4().copy(home.matrixWorld).invert().multiply(m.matrixWorld));
    };
  const mark = (m, id) => m.geometry.setAttribute('aI', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count).fill(id), 1));
  const walk = (o, one) => {
    if (out.has(o)) one = -1;
    else if (kept.has(o)) {
      const b = new THREE.Box3();
      o.traverse((m) => m.isMesh && !m.isInstancedMesh && !m.material.isShaderMaterial && m.material.visible !== false && b.union(boxOf(m, o)));
      one = put(o, b);
    }
    if (o.isSprite) glow.push([o, o.scale.clone()]);
    if (o.isMesh && !o.material.isShaderMaterial) {
      const home = o.parent;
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
        o.geometry = g.clone();
        mark(o, one ?? put(home, boxOf(o, home), true));
      }
    }
    for (const c of o.children) walk(c, one);
  };
  walk(root);
  return { root, list, flight, glow };
}

/** Gives every piece its turn on the way, and makes room for the table. */
export function ready(...devices) {
  for (const X of devices) {
    X.list.forEach((p, i) => {
      const small = 1 - clamp(p.r / 0.95); // the smaller, the more it tumbles; 0 round: a plate, which stays
      p.round = p.r > 0.8 ? 0 : 0.75 + 0.35 * rnd(i + 0.4);
      p.spin = new THREE.Vector3((rnd(i + 0.1) - 0.5) * 3 * small, (rnd(i + 0.2) - 0.5) * 3 * small, p.round);
      p.jit = (rnd(i + 0.9) - 0.5) * 0.1;
    });
    X.table = new Float32Array(X.list.length * COLS * 4);
    X.flight.uP.value = Object.assign(new THREE.DataTexture(X.table, COLS, X.list.length, THREE.RGBAFormat, THREE.FloatType), { needsUpdate: true });
  }
}
/** Reads where the pieces are now, and how far from the ball at `o`: the core may have been turned since the last time. */
export function measure(X, o) {
  X.root.updateMatrixWorld(true);
  X.flight.uO.value.copy(o);
  const at = X.list.map((p) => p.home.localToWorld(v.copy(p.c)).clone()),
    far = at.map((q) => Math.hypot(q.x - o.x, q.y - o.y)),
    most = Math.max(...far.map((d, i) => d + X.list[i].r));
  X.most = most;
  X.list.forEach((p, i) => X.table.set([...at[i], LATE * clamp(1 - far[i] / most + p.jit), ...p.spin, p.round], i * COLS * 4));
  X.flight.uP.value.needsUpdate = true;
}
/** `t` 0..1: from the first device whole to the second device whole. */
export function fly(A, B, t) {
  const on = t > 0 && t < 1,
    a = clamp(t / GONE),
    b = clamp((1 - t) / GONE);
  A.flight.uT.value = on ? Math.max(a, 1e-5) : 0;
  B.flight.uT.value = on ? Math.max(b, 1e-5) : 0;
  for (const [X, k] of [[A, a], [B, b]]) X.flight.uR.value = X.most * (1 - k / RING);
  A.root.visible = t < GONE;
  B.root.visible = t > 1 - GONE;
  for (const [X, k] of [[A, 1 - t * 9], [B, t * 9 - 8]]) for (const [s, size] of X.glow) s.scale.copy(size).multiplyScalar(clamp(k) || 1e-4);
}
