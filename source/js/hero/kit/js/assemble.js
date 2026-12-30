// How parts stand on each other, and how a part is painted.
import * as THREE from 'three';
import { HUES, MAT, PALETTES, PLASTIC } from './kit.js';
import { info, model } from './library.js';
const M4 = THREE.Matrix4, V = (a) => new THREE.Vector3(...a), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const basis = (p, out, ref, m) => { const x = V(out).normalize(), y = V(ref); y.addScaledVector(x, -y.dot(x)).normalize(); const z = x.clone().cross(y); if (m) z.negate(); return new M4().makeBasis(x, y, z).setPosition(...p); };
/** Where a part joins on. A part with a foot stands on its lower edge, wherever its size puts that. */
export const plugsOf = (id) => { const { part: p, h } = info(id); return [].concat(p.plug).map((q) => { const out = q.out || [0, 0, 1]; return { r: .3, ref: Math.abs(out[2]) > .7 ? [0, 1, 0] : Math.abs(out[1]) > .7 ? [0, 0, 1] : [0, 1, 0], ...q, out, p: p.foot ? [q.p[0], -h / 2, q.p[2]] : q.p }; }); };
// a part may be able to stand in more than one way: take the one that keeps it closest to its natural pose
export const plugFor = (id, out, m) => { const o = m ? [-out[0], out[1], out[2]] : out; return plugsOf(id).reduce((a, b) => dot(b.out, o) > dot(a.out, o) + .01 ? b : a); };
/** Where a part goes, seen from the part it stands on. Every part is drawn to one scale, so nothing is sized on the way. */
export function place(q, sock) { const g = plugFor(q.part, sock.n, sock.m); return basis(sock.p, sock.n, sock.ref, sock.m).multiply(basis(g.p, g.out, g.ref).invert()); }
// paint: a plastic of its own, a colour for the piece you touch, or both: 'smoke', 'blue', 'smoke+blue'
export const isPaint = (p) => typeof p === 'string' && p.split('+').every((k) => PALETTES[k] || HUES[k]);
export const canPaint = (id) => { const S = new Set(); model(id).group.traverse((o) => o.isMesh && S.add(o.userData.slot)); return { plastic: PLASTIC.some((k) => S.has(k)), hue: ['you', 'blush', 'glow'].some((k) => S.has(k)) }; };
const skin = (o, p) => { for (const k of (p || '').split('+')) { const m = MAT[k + ':' + o.userData.slot]; if (m) return m; } return o.material; };
// a copy that shares its shapes with every other copy
function copy(o, p, run) { const c = o.isMesh ? new THREE.Mesh(o.geometry, skin(o, p)) : new THREE.Group(); if (o.isMesh) { c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; c.renderOrder = o.renderOrder; c.userData.slot = o.userData.slot; } c.name = o.name; c.matrixAutoUpdate = o.matrixAutoUpdate; o.matrixAutoUpdate ? (c.position.copy(o.position), c.quaternion.copy(o.quaternion), c.scale.copy(o.scale)) : c.matrix.copy(o.matrix); for (const k of o.children) c.add(copy(k, p, run)); if (o.userData.run) run.push([c, o.userData.run]); return c; }
/** One part by itself: { group, run }, where run(t) moves what moves. */
export function piece(id, p) { const L = [], group = copy(model(id).group, p, L); return { group, run: (t) => { for (const [g, f] of L) f(g, t); } }; }

// the outermost points of a part, enough to find how low or wide it is at any angle
const far = new Map(); export function ends(id) {
  if (far.has(id)) return far.get(id); const N = [], g = model(id).group; for (let i = 0; i < 90; i++) { const y = 1 - (i + .5) / 45, r = Math.sqrt(1 - y * y), a = i * 2.39996; N.push([Math.cos(a) * r, y, Math.sin(a) * r]); } for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) N.push(v, v.map((x) => -x)); const best = N.map(() => [-1e9, null]), v = new THREE.Vector3(); g.updateMatrixWorld(true);
  g.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 1 + (P.count > 6000)) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); N.forEach((n, k) => { const d = n[0] * v.x + n[1] * v.y + n[2] * v.z; if (d > best[k][0]) best[k] = [d, [v.x, v.y, v.z]]; }); } }); const L = best.map((b) => V(b[1])); far.set(id, L); return L;
}
/** A composition from the canvas ("Build file") in any other page: { root, run(t) }. */
export function compose(doc) { const root = new THREE.Group(), L = []; for (const c of doc.parts) { if (!info(c.part)) continue; const { group, run } = piece(c.part, c.paint), h = new THREE.Group(), m = model(c.part).box.getCenter(new THREE.Vector3()).negate(); h.applyMatrix4(new M4().compose(V(c.p), new THREE.Quaternion(...c.q), V([c.m ? -c.s : c.s, c.s, c.s])).multiply(new M4().makeTranslation(...m))); h.add(group); root.add(h); L.push(run); } return { root, run: (t) => { for (const f of L) f(t); } }; }
