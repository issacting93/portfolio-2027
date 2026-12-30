// The library: every part under one name, at any size it can have.
import * as THREE from 'three';
import { Build } from './kit.js';
import { CASES } from './cases.js';
import { BAYS } from './bays.js';
import { CONTROLS } from './controls.js';
import { LIGHTS } from './lights.js';
import { DIALS } from './dials.js';
import { PIPES } from './pipes.js';
import { FIXINGS } from './fixings.js';
const SETS = { 'Cases and sheets': CASES, Bays: BAYS, Controls: CONTROLS, 'Screens and lights': LIGHTS, 'Dials and gears': DIALS, 'Pipes and wires': PIPES, Fixings: FIXINGS };
export const GROUPS = Object.keys(SETS);
export const PARTS = GROUPS.flatMap((g) => SETS[g].map((p) => Object.assign(p, { group: g })));
export const byId = Object.fromEntries(PARTS.map((p) => [p.id, p]));
const snap = (v, [, lo, hi]) => Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100;
/** A part's id holds its size: "bay" is a window bay as drawn, "bay:3x2.5" one 3 wide and 2.5 high. */
export function info(id) { const m = /^([a-z-]+)(?::([\d.]+)(?:x([\d.]+))?)?$/.exec(id || ''), p = m && Object.hasOwn(byId, m[1]) ? byId[m[1]] : null; if (!p) return null; const s = p.size || {}; if (m[2] && !s.w) return null; const w = s.w && snap(+m[2] || s.w[0], s.w), h = s.h && snap(+m[3] || s.h[0], s.h); return { part: p, w, h, sizes: [w, h].filter((v) => v !== undefined) }; }
/** The id of a part at a size; within its limits, and without the size when it is as drawn. */
export function sized(id, w, h) { const { part: p } = info(id), s = p.size; if (!s) return p.id; w = snap(w, s.w); if (s.h) h = snap(h, s.h); return w === s.w[0] && (!s.h || h === s.h[0]) ? p.id : `${p.id}:${w}${s.h ? 'x' + h : ''}`; }
const made = new Map();
/** { group, socks, box } of a part. Copies share it. */
export function model(id) {
  if (made.has(id)) return made.get(id); const { part, sizes } = info(id), T = new Build(); part.build(T, ...sizes); const m = { group: T.done(), socks: T.socks }; m.group.name = id; m.group.updateMatrixWorld(true);
  m.box = new THREE.Box3(); m.group.traverse((o) => { if (o.isMesh && !/^halo/.test(o.userData.slot)) m.box.expandByObject(o); }); // a glow does not count as size
  if (made.size > 220) for (const [k, o] of made) if (k.includes(':')) { made.delete(k); o.group.traverse((q) => q.geometry?.dispose()); break; } made.set(id, m); return m;
}
