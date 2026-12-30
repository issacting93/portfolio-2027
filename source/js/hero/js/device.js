// The two devices of a case study: a polycarbonate desktop computer and a polycarbonate phone, in the language of the device on the
// homepage (thick clear shell, dark wells with circuit parts, satin plates, amber light). Built from the Polycarbonate kit (../kit), in its scale and materials.
// Each gives back its group, its window (where the screens slide), its strip (the small touch screen with left and right), and `near`: the part that fills the page when you look closer.
import * as THREE from 'three';
import { Build, at, brick, hoop, move, rod, slab, soft } from '../kit/js/kit.js';
import { DEEP, F, box, dimple, dress, flat, grow, insert, shade, shell } from './polycarbonate.js';


/** A chip on its legs: w by h, legs above and below. */
function chip(T, x, y, z, w, h, legs) {
  T.add('chip', slab(move(box(w, h, .02), x, y), .07, .014).translate(0, 0, z + .02)); for (let i = 0; i < legs; i++) for (const s of [-1, 1]) T.add('trace', brick(.018, .05, .014).translate(x + ((i + .5) / legs - .5) * w * .92, y + s * (h / 2 + .018), z + .03)); T.add('rib', flat(.012, .004, x - w / 2 + .04, y + h / 2 - .04, z + .091, 12));
}
/** Two capacitors, seen from above. */
const cans = (T, l, y, z, r) => { for (const x of l) T.add('slate', flat(r * 1.12, .03, x, y, z + .02)).add('copper', flat(r, .1, x, y, z + .05)).add('dark', flat(r * .62, .102, x, y, z + .05)); };
/** Fine traces from one point to another, with a step of 45 degrees halfway. */
function traces(T, x0, x1, y, dy, n, gap, z) { for (let i = 0; i < n; i++) { const a = y + (i - (n - 1) / 2) * gap, m = (x0 + x1) / 2 + (i - (n - 1) / 2) * gap * .4, k = Math.abs(dy) / 2; for (const [u, v, w] of [[x0, m - k, a], [m + k, x1, a + dy]]) T.add('trace', brick(v - u, .009, .004).translate((u + v) / 2, w, z + .012)); if (dy) T.add('trace', at(brick(Math.abs(dy) * Math.SQRT2 + .006, .009, .004), m, a + dy / 2, z + .012, 0, 0, Math.sign(dy) * Math.PI / 4)); } }
/** Ribs moulded into the back of the shell: a grid, and the round marks of the pins that push it out of its mould. */
function ribs(T, x0, y0, x1, y1, nx, ny, z = .3) { for (let i = 0; i <= nx; i++) T.add('rib', brick(.022, y1 - y0, .24).translate(x0 + ((x1 - x0) * i) / nx, (y0 + y1) / 2, z)); for (let i = 0; i <= ny; i++) T.add('rib', brick(x1 - x0, .022, .24).translate((x0 + x1) / 2, y0 + ((y1 - y0) * i) / ny, z)); }
const pin = (T, x, y, r = .09) => T.add('rib', at(hoop(r, .012, 40), x, y, .62));
/** A circuit board with gold traces that run along it and turn off to their pads. */
function board(T, x0, y0, x1, y1, z, seed = 3) {
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), up = y1 - y0 > x1 - x0, L = up ? y1 - y0 : x1 - x0, B = up ? x1 - x0 : y1 - y0, put = (a, b, w, h, d, slot, r = 0) => { const g = r ? rod(r, d, 16).rotateX(Math.PI / 2) : up ? brick(h, w, d) : brick(w, h, d); T.add(slot, up ? g.translate(x0 + b, y0 + a, z + .04 + d / 2) : g.translate(x0 + a, y0 + b, z + .04 + d / 2)); };
  T.add('board', slab(move(box(x1 - x0, y1 - y0, .04), (x0 + x1) / 2, (y0 + y1) / 2), .05, .008).translate(0, 0, z)); const n = Math.max(2, Math.round(B / .07)); for (let k = 0; k < n; k++) { const b = (B * (k + 1)) / (n + 1); for (let a = .08; a < L - .3;) { const w = Math.min(L - .08 - a, .3 + rnd() * 1.5); put(a + w / 2, b, w, .016, .008, 'trace'); put(a, b, 0, 0, .01, 'trace', .024); put(a + w, b, 0, 0, .01, 'trace', .024); a += w + .12 + rnd() * .3; } }
  for (let a = .4 + rnd() * .3; a < L - .4; a += .6 + rnd() * .7) put(a, B * (.35 + .3 * rnd()), .12 + rnd() * .16, Math.min(.16, B * .5), .05, rnd() < .3 ? 'rib' : 'chip');
}
/** An amber ribbon cable along a line of points, with its conductors. */
function ribbon(T, pts, w, z) { const n = 5; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], up = a[0] === b[0], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.abs(up ? a[1] - b[1] : a[0] - b[0]) + w; T.add('flex', brick(up ? w : l, up ? l : w, .012).translate(...m, z + i * .013)); for (let k = 0; k < n; k++) { const o = ((k + .5) / n - .5) * w * .86; T.add('trace', brick(up ? w * .055 : l, up ? l : w * .055, .006).translate(m[0] + (up ? o : 0), m[1] + (up ? 0 : o), z + .01 + i * .013)); } } const e = pts[pts.length - 1]; T.add('chip', slab(move(box(w * 1.5, .1, .02), ...e), .07, .01).translate(0, 0, z)); }

/** A dark bay behind an opening of the shell; gives the depth at which its floor lies. */
const bay = (T, q, deep = .4) => { T.add('well', slab(grow(q, .06), .05, .01).translate(0, 0, DEEP - deep)); return DEEP - deep + .06; };
/** The touch strip: a small dark screen that the hero fills with icons. */
const strip = (T, y, w, h) => { T.add('black', slab(move(box(w - .02, h - .02, h * .3), 0, y), .4, .02).translate(0, 0, .3)); return { x: 0, y, w: w - .1, h: h - .1, r: h * .3 - .05, z: .77 }; };
/** A camera with its ring. */
const lens = (T, x, y, r, z = DEEP) => T.add('satin', flat(r, .05, x, y, z + .02)).add('black', flat(r * .74, .056, x, y, z + .02)).add('chrome', at(hoop(r * .42, r * .07, 40), x, y, z + .05)).add('dark', flat(r * .3, .06, x, y, z + .02));

/** The stand: a bent sheet of the same plastic on a thin plate. Gives where the floor is. */
function stand(G, T, b, top, foot, half, tall, deep) {
  const low = b - tall, k = tall / .78, sheet = soft([[-top, b + .2], [top, b + .2], [foot, low + .1], [-foot, low + .1]], .05, 6); T.add('rim', slab(sheet, .1, .03).translate(0, 0, .1)).line('edge', sheet, .19, .007).line('lip', grow(sheet, -.03), .202, .005); shade(G, sheet, -.09, .204, F.rim * .7); T.add('dark', slab(move(box(top * .9, .045 * k, .02), 0, b - .1 * k), .01, .002).translate(0, 0, .195)).line('lip', move(box(top * .94, .06 * k, .028), 0, b - .1 * k), .204, .004);
  const plate = box(half * 2, deep, .3); T.add('foot', at(slab(plate, .085, .025), 0, low, .5, -Math.PI / 2)); return low;
}
/** A desktop computer: one wide screen, the strip in its chin between two bays of circuit parts, a clear foot. */
export function desktop(kind) {
  dress(kind);
  const G = new THREE.Group(), T = new Build(), W = 7.04, H = 4.4, x = W / 2 + .46, X = x + .13, t = H / 2 + .46, c = -H / 2 - .12, b = -H / 2 - 1.08, y = -H / 2 - .56;
  const line = (d) => soft([[-x + d, t - d, .46], [x - d, t - d, .46], [x - d, c, .12], [X - d, c - .24, .12], [X - d, b + d, .36], [-X + d, b + d, .36], [-X + d, c - .24, .12], [-x + d, c, .12]], .1, 12);
  const win = box(W + .16, H + .16, .18), well = move(box(3.3, .62, .19), 0, y), side = [-1, 1].map((s) => move(box(1.56, .62, .19), s * 2.62, y));
  shell(G, T, line(0), [win, well, ...side]); T.add('black', slab(grow(win, .004), .4, .01).translate(0, 0, .28));
  const z = bay(T, side[0]); bay(T, side[1]); 
  // left: a chip, its processor and a crystal; right: a chip, capacitors and a driver
  traces(T, -3.32, -2.98, y, .06, 4, .05, z); traces(T, -2.5, -2.2, y, -.05, 4, .05, z); chip(T, -3.12, y, z, .17, .24, 3); chip(T, -2.72, y, z, .44, .24, 8); T.add('satin', slab(move(box(.4, .17, .08), -2.17, y), .1, .03).translate(0, 0, z + .02));
  traces(T, 2.1, 2.5, y, .06, 4, .05, z); traces(T, 2.7, 3.2, y, -.05, 4, .05, z); chip(T, 2.1, y, z, .19, .26, 3); cans(T, [2.42, 3.12], y, z, .095); chip(T, 2.77, y, z, .27, .24, 5);
  // what shows through the frosted plastic: the board in the chin, the ribbon cable up the right side, the ribs and pin marks of the mould
  board(T, -X + .56, b + .16, X - .56, c - .02, .3, 11); ribbon(T, [[W / 2 + .19, t - .5], [W / 2 + .19, y + .02], [3.3, y + .02]], .12, .42); T.add('chip', slab(move(box(3.9, .05, .02), 0, t - .3), .05, .01).translate(0, 0, .55));
  for (const s of [-1, 1]) { ribs(T, ...(s < 0 ? [-X + .12, b + .12, -X + .5, c - .24] : [X - .5, b + .12, X - .12, c - .24]), 3, 5); for (const [u, v] of [[X - .37, b + .35], [x - .33, t - .33]]) insert(T, s * u, v, .07); for (let i = 0; i < 8; i++) T.add('rib', brick(.2, .018, .3).translate(s * (W / 2 + .21), -1.6 + i * .48, .4)); for (const v of [-1.2, .5]) dimple(T, s * (x - .27), v); dimple(T, s * (X - .37), y + .12); dimple(T, s * 1.75, b + .27, .03); dimple(T, s * 1.6, t - .28, .03); }
  lens(T, 0, t - .3, .055);
  // the foot: a clear neck round a metal core, on a thick plate
  const low = stand(G, T, b, 1.12, 1.4, 2.05, .78, 2);
  const st = strip(T, y, 3.3, .62); G.add(T.done());
  return { group: G, front: DEEP + .046, edge: b, warm: F.rim > .55, window: { w: W, h: H, r: .1, z: .79 }, strip: st, low, box: [-X, low, X, t], near: [-X, b - .1, X, t], foot: [4.1, 2] };
}
/** A phone: one tall screen, the strip under it, held in a clear dock. */
export function phone(kind) {
  dress(kind);
  const G = new THREE.Group(), T = new Build(), W = 2.76, H = 5.98, x = W / 2 + .38, t = H / 2 + .68, b = -H / 2 - .94, y = -H / 2 - .46, line = (d) => move(box(2 * (x - d), t - b - 2 * d, .7 - d), 0, (t + b) / 2);
  const win = box(W + .12, H + .12, .38), well = move(box(2.5, .52, .17), 0, y); shell(G, T, line(0), [win, well, move(box(1.6, .26, .13), 0, t - .36)]); T.add('black', slab(grow(win, .004), .4, .01).translate(0, 0, .28));
  board(T, -x + .3, b + .2, x - .3, -H / 2 - .1, .3, 11); ribbon(T, [[W / 2 + .17, 2.3], [W / 2 + .17, y + .3], [1.1, y + .3]], .08, .42); const eye = move(box(1.6, .26, .13), 0, t - .36); lens(T, -.63, t - .36, .08, DEEP - .16); const z = bay(T, eye, .3); for (let i = 0; i < 13; i++) T.add('dark', slab(move(box(.022, .1, .01), -.3 + i * .05, t - .36), .03, .004).translate(0, 0, z)); chip(T, .55, t - .36, z, .22, .1, 5);
  for (const s of [-1, 1]) { insert(T, s * (x - .37), t - .36, .055); ribs(T, s < 0 ? -x + .24 : .95, t - .5, s < 0 ? -.95 : x - .24, t - .22, 3, 2); for (let i = 0; i < 9; i++) T.add('rib', brick(.12, .014, .3).translate(s * (W / 2 + .19), -2.3 + i * .52, .4)); }
  T.add('satin', slab(box(.1, .62, .04), .3, .03).translate(x + .02, 1.5, .3), slab(box(.1, .4, .04), .3, .03).translate(-x - .02, 1.75, .3), slab(box(.1, .4, .04), .3, .03).translate(-x - .02, 1.2, .3));
  const low = stand(G, T, b, .82, 1, 1.4, .56, 1.7);
  const st = strip(T, y, 2.5, .52); G.add(T.done());
  return { group: G, front: DEEP + .046, edge: b, warm: F.rim > .55, window: { w: W, h: H, r: .32, z: .79 }, strip: st, low, box: [-x - .08, low, x + .08, t], near: [-x, b - .1, x, t], foot: [2.8, 1.7] };
}
export const SHAPES = { desktop, phone };
