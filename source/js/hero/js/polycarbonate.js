// The polycarbonate itself, apart from any one device: its finishes, and what is moulded into it. Any page that has the kit can use it:
//   dress('clear'); const G = new THREE.Group(), T = new Build(); shell(G, T, outline, [openings]); insert(T, x, y); G.add(T.done());
import * as THREE from 'three';
import { MAT, PALETTES, at, circle, hoop, move, rod, setPalette, slab, soft, teeth } from '../kit/js/kit.js';

/** How thick a shell is. */
export const DEEP = .92;
export const box = (w, h, r) => soft([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r, 16);
export const flat = (r, h, x, y, z, n = 40) => at(rod(r, h, n), x, y, z, Math.PI / 2);

// ---------- the finish: the same clear white for every project ----------
// shell: the colour of the plastic, thin and (deep) where it is thick. frost: how much it blurs what lies behind it, 0 to 1. rib: the ribs moulded inside it.
// rimTone and rim: the dark line of its edges and how strong that is. metal: the inserts, brass ('gold') or brushed ('steel').
export const finish = (shell, deep, far, frost, rib, rimTone, rim, metal = 'gold') => ({ shell, deep, far, frost, rib, rimTone, rim, metal });
export const FINISHES = {
  clear: finish('#fdfefe', '#d2d7da', 2.2, .22, '#cdd2d5', '#434a51', .44),
};
export let F = FINISHES.clear; const EDGE = new THREE.Color(); // the colour of the plastic where it turns away
for (const k of ['poly', 'rim']) { const first = MAT[k].onBeforeCompile; MAT[k].onBeforeCompile = (s, R) => { first(s, R); s.uniforms.uEdge.value = EDGE; }; }
/** Puts a finish on the plastic. The materials belong to the kit, and one hero shows at a time. */
export function dress(name) {
  F = FINISHES[name] || FINISHES.clear; const sheet = (thickness, k) => ({ color: F.shell, roughness: F.frost * k, transmission: .97, thickness, attenuationColor: F.deep, attenuationDistance: F.far });
  PALETTES.hero = { ...PALETTES.clear, poly: sheet(.42, 1), rim: sheet(.3, .4) }; setPalette('hero'); MAT.poly.ior = MAT.rim.ior = 1.58; EDGE.set(F.deep).lerp(new THREE.Color(F.rimTone), F.rim > .5 ? .35 : .25); MAT.poly.envMapIntensity = MAT.rim.envMapIntensity = 1; MAT.poly.clearcoatRoughness = .16;
  // what lies inside is pale in a pale shell: it is seen through plastic, not laid on it
  const flat = (k, color, roughness = .7, metalness = 0, fade = 0) => { MAT[k] ||= new THREE.MeshStandardMaterial(); MAT[k].color.set(color).lerp(new THREE.Color(F.shell), fade); MAT[k].roughness = roughness; MAT[k].metalness = metalness; }, dark = F.rim > .5, fade = dark ? .06 : .28;
  flat('rib', F.rib); flat('board', dark ? '#1c2b26' : '#2d6350', .7, 0, fade); flat('chip', '#1b1e22', .5, 0, fade * .7); flat('flex', '#ec8420', .5, 0, fade * .8); flat('trace', '#c98f3c', .5, .2, fade * .5); flat('well', dark ? '#17181a' : '#3b4047', .55); flat('foot', dark ? '#55524e' : '#f3f5f6', .35);
}

/** The soft dark edge that thick plastic has: a band along an outline that fades towards d. */
export function shade(G, line, d, z, dark, tone = F.rimTone) {
  const a = line, b = grow(line, d), n = a.length, P = [], C = [], I = [], c = new THREE.Color(tone); for (let i = 0; i <= n; i++) { const p = a[i % n], q = b[i % n]; for (const [t, o] of [[0, 1], [.35, .42], [1, 0]]) { P.push(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z); C.push(c.r, c.g, c.b, dark * o); } if (i < n) for (const k of [0, 1]) { const v = i * 3 + k; I.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, toneMapped: false })); m.renderOrder = 7; G.add(m);
}

/** The same outline moved outwards by d everywhere (inwards when d is below 0), so that a rim keeps one width round its corners. */
export const grow = (l, d) => { const n = l.length, turn = l.reduce((a, p, i) => { const q = l[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? -1 : 1; return l.map((p, i) => { let a, b, k = 1; do a = l[(i + n - k) % n]; while (Math.hypot(a[0] - p[0], a[1] - p[1]) < 1e-5 && ++k < n); k = 1; do b = l[(i + k) % n]; while (Math.hypot(b[0] - p[0], b[1] - p[1]) < 1e-5 && ++k < n); const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), x = u[1] / lu + v[1] / lv, y = -u[0] / lu - v[0] / lv, m = Math.hypot(x, y) || 1; return [p[0] + (x / m) * d * turn, p[1] + (y / m) * d * turn]; }); };
/** A skin along an outline. Each run is a list of [how far out, z] and is smooth in itself; where two runs meet there is a crisp edge. */
export function loft(line, ...runs) {
  const n = line.length, out = []; for (const run of runs) { const R = run.map(([d, z]) => grow(line, d).map(([x, y]) => [x, y, z])), g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + ((k + 1) % n); I.push(a, b, a + n, b, b + n, a + n); } g.setAttribute('position', new THREE.Float32BufferAttribute(R.flat(2), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(R.length * n * 2), 2)); g.setIndex(I); g.computeVertexNormals(); out.push(g); } return out;
}
export const arc = (d0, z0, d1, z1, bulge, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, c = bulge ? Math.sin((t * Math.PI) / 2) : 1 - Math.cos((t * Math.PI) / 2), e = bulge ? 1 - Math.cos((t * Math.PI) / 2) : Math.sin((t * Math.PI) / 2); return [d0 + (d1 - d0) * e, z0 + (z1 - z0) * c]; });
export const cap = (line, z, holes) => { const v = (l) => l.map(([x, y]) => new THREE.Vector2(x, y)), h = new THREE.Shape(v(line)); h.holes = holes.map((q) => new THREE.Path(v(q))); return new THREE.ShapeGeometry(h).translate(0, 0, z); };
/** The moulded shell with its openings: a rounded back, a wall, a step that runs round the front, and a small raised lip at every opening. */
export function shell(G, T, out, holes) {
  const S = DEEP - .075; T.add('poly', ...loft(out, arc(-.16, 0, 0, .16, false), [[0, .16], [0, DEEP * .44]], [[-.004, DEEP * .44], [-.004, S - .12]], arc(-.004, S - .12, -.1, S, true), [[-.1, S], [-.15, S]], arc(-.15, S, -.2, DEEP, true, 5)), cap(grow(out, -.16), 0, []), cap(grow(out, -.2), DEEP, holes.map((q) => grow(q, .045))));
  for (const q of holes) T.add('rim', ...loft(q, arc(.05, DEEP - .01, .02, DEEP + .03, true, 4), [[.02, DEEP + .03], [-.004, DEEP + .03]], arc(-.004, DEEP + .03, -.028, DEEP + .006, true, 4), [[-.028, DEEP + .006], [-.028, .5]]));
  // light and dark side by side at every turn of the plastic: the outer wall, the step, the inner wall, the openings
  T.line('edge', out, DEEP * .3, .009).line('dark', grow(out, .002), DEEP * .44, .005).line('lip', grow(out, -.125), S + .004, .009);
  for (const q of holes) T.line('lip', grow(q, .012), DEEP + .032, .005);
  shade(G, out, -.13, S + .006, F.rim); shade(G, grow(out, -.13), .05, S + .007, F.rim * .5); shade(G, grow(out, -.2), -.22, DEEP + .004, F.rim * .5); for (const q of holes) shade(G, grow(q, .05), .1, DEEP + .004, F.rim * .5);
}
/** A knurled brass insert pressed into its boss, in a dark bore, with the screw in it. */
export function insert(T, x, y, r = .075, z = DEEP) {
  T.add('rib', at(new THREE.CylinderGeometry(r * 2.3, r * 2.5, .3, 40, 1, true), x, y, .55, Math.PI / 2)).add('black', flat(r * 1.36, .012, x, y, z + .002)); T.add(F.metal, slab(move(teeth(r * 1.12, 30, r * .16), x, y), .02, .003, [move(circle(r * .72, 40)(0), x, y)]).translate(0, 0, z + .004)); T.line('lip', move(circle(r * 1.4, 48)(0), x, y), z + .006, .004);
  T.add('black', flat(r * .74, .01, x, y, z + .006)); T.screw(x, y, z - .004, r * .58, F.metal);
}
/** The small pressed fixings along the rim. */
export const dimple = (T, x, y, r = .034) => { T.add('rib', at(hoop(r, .008, 28), x, y, DEEP + .004)).add('dark', flat(r * .42, .008, x, y, DEEP + .003, 6)); };
