// The acrylic device. Positions are read off Zac's picture (1344 x 756), so every x, y below is a pixel in it:
// U() turns them into scene units, 100 px = 1 unit, with the core at the origin. z is depth, towards the viewer.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pieces } from './burst.js';
import { orbMaterial } from './dial.js';
import { TAU, D, pol, mix, metal, group, mesh, many, round, turned, post, poly, circ, arcPts, bead, teeth, print, clamp } from './kit.js';

export const U = (x, y) => [(x - 672) / 100, (480 - y) / 100];
const P = (l) => l.map(([x, y]) => U(x, y)), px = (n) => n / 100;

// ---------- materials ----------
const steel = metal('#c9cbce', .3), satin = metal('#d4d5d6', .5), grey = metal('#8b8e94', .4), slate = metal('#5a5d65', .42), gun = metal('#33363d', .42, 'sun'), brass = metal('#cdb48c', .3), copper = metal('#98634a', .4), tab = metal('#97794c', .4);
satin.metalness = .55; grey.metalness = .8; slate.metalness = .8;
const black = new THREE.MeshPhysicalMaterial({ color: '#08090b', roughness: .32, clearcoat: 1, clearcoatRoughness: .12 });
const rubber = new THREE.MeshStandardMaterial({ color: '#0d0e11', roughness: .7 });
export const acrylic = new THREE.MeshPhysicalMaterial({ color: '#f1f4f6', roughness: .03, transmission: 1, thickness: .7, ior: 1.49, attenuationColor: '#dfe7ea', attenuationDistance: 4, specularIntensity: 1, envMapIntensity: 1.1 });
const liner = acrylic.clone(); liner.thickness = .2; liner.color.set('#eef2f5');
// a clear plate inside: faint on its face, bright along its cut edges
function ghost(color, face, edge, glow = .5) {
  const m = new THREE.MeshPhysicalMaterial({ color, transparent: true, depthWrite: false, roughness: .22, clearcoat: .6, clearcoatRoughness: .1, envMapIntensity: .8 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vNz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNz = abs(normal.z);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNz;').replace('#include <opaque_fragment>', `float e = smoothstep(.02, .5, 1. - vNz); diffuseColor.a = mix(${face.toFixed(3)}, ${edge.toFixed(3)}, e); outgoingLight += vec3(.8, .84, .9) * e * ${(glow * .35).toFixed(3)};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `ghost${face}${edge}${glow}`; return m;
}
const clear = ghost('#b9bec7', .26, .7, .6), frost = ghost('#cdd1d6', .5, .9, .9), faint = ghost('#a3a9b3', .14, .5, .5);

// ---------- shapes ----------
// a polygon with rounded corners; a corner may carry its own radius as a third number
function soft(l, r = 8, n = 7) {
  const o = [], N = l.length;
  l.forEach((c, i) => {
    const a = l[(i + N - 1) % N], b = l[(i + 1) % N], la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]), k = Math.min(c[2] ?? r, la * .48, lb * .48);
    const p = [mix(c[0], a[0], k / la), mix(c[1], a[1], k / la)], q = [mix(c[0], b[0], k / lb), mix(c[1], b[1], k / lb)];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; o.push([u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]); }
  });
  return P(o);
}
const box = (x0, y0, x1, y1, r) => soft([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
const cut = (out, holes, depth, bevel = .02, seg = 3) => { const g = new THREE.ExtrudeGeometry(poly(out, holes), { depth: Math.max(.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 1 }); g.translate(0, 0, bevel); return g; };
const annulus = (r0, r1, depth, bevel = .015) => cut(circ(px(r1), 180), [circ(px(r0), 180)], depth, bevel);
const sector = (r0, r1, a0, a1, depth, bevel = .015) => cut(arcPts(px(r0), px(r1), a0 * D, a1 * D, 40), [], depth, bevel);
const rod = (r, l) => new THREE.CylinderGeometry(px(r), px(r), px(l), 28);          // along y
const at = (parent, geo, mat, x, y, z, a = 0) => mesh(geo, mat, parent, ...U(x, y), z, a);

// ---------- screws ----------
const HEAD = turned([[1, 0], [1, .42], [.9, .56], [.56, .56], [.5, .3], [0, .3]].reverse(), 30), SOCKET = new THREE.CylinderGeometry(.5, .5, .02, 6).rotateX(Math.PI / 2).translate(0, 0, .33), WASHER = turned([[1.55, 0], [1.55, .12], [1.45, .2], [1, .2], [1, 0]].reverse(), 36);
function screws(g, list, r, wash) { const l = list.map(([x, y, z], i) => [x, y, z, i * 1.3, px(r)]); many(HEAD, steel, g, l); many(SOCKET, black, g, l); if (wash) many(WASHER, grey, g, l); }
const S = (l, z) => l.map(([x, y]) => [...U(x, y), z]);

// ---------- printed things ----------
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const W0 = 304, H0 = 284, W1 = 1046, H1 = 672, K = 4;
function screen(draw) { return canvas((W1 - W0) * K, (H1 - H0) * K, (x) => { x.scale(K, K); x.translate(-W0, -H0); x.lineCap = x.lineJoin = 'round'; draw(x); }); }
const TRACES = [[[330, 414], [348, 396], [348, 372], [372, 352], [398, 352]], [[354, 560], [354, 392], [368, 376], [400, 376]], [[360, 560], [360, 398], [372, 382], [396, 382]], [[372, 372], [372, 330], [384, 334], [408, 334]], [[378, 366], [378, 346], [388, 340], [412, 340]],
  [[508, 330], [542, 330]], [[512, 322], [512, 322]], [[985, 372], [966, 372]], [[985, 378], [972, 378]], [[985, 372], [1002, 372], [1014, 384], [1014, 402]], [[985, 378], [998, 378], [1008, 388], [1008, 402]], [[832, 582], [850, 600], [896, 600]], [[826, 590], [844, 608], [896, 608]], [[820, 640], [850, 612], [890, 612]], [[345, 560], [345, 590], [385, 590]], [[520, 640], [470, 590], [420, 590]], [[915, 330], [915, 300]], [[960, 300], [960, 402]]];
const DOTS = [[354, 350], [408, 334], [412, 340], [508, 330], [542, 330], [542, 322], [364, 372], [385, 590], [420, 590], [520, 640], [832, 582], [820, 640]];
const board = () => screen((x) => {
  const g = x.createLinearGradient(W0, 0, W1, 0); g.addColorStop(0, '#24262c'); g.addColorStop(.28, '#2c2e35'); g.addColorStop(.6, '#50535c'); g.addColorStop(1, '#62656e'); x.fillStyle = g; x.fillRect(W0, H0, W1 - W0, H1 - H0);
  x.fillStyle = '#0c0d10'; x.globalAlpha = .4; x.fillRect(W0, 620, W1 - W0, 60); x.globalAlpha = 1;
  const line = (l, w, c, dy = 0) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b + dy)); x.stroke(); };
  for (const t of TRACES) { line(t, 2.6, 'rgba(0,0,0,.5)', .8); line(t, 1.5, '#71757f'); line(t, .5, '#a9adb6', -.3); }
  for (const [a, b] of DOTS) { x.fillStyle = '#0b0c0f'; x.beginPath(); x.arc(a, b, 3.6, 0, TAU); x.fill(); x.strokeStyle = '#a3a7b0'; x.lineWidth = 1.2; x.stroke(); }
  x.fillStyle = 'rgba(190,195,205,.55)'; x.font = `5px ${MONO}`; ['IZ-26', 'R 04'].forEach((s, i) => x.fillText(s, 950, 368 + i * 9)); x.fillText('CORE BUS A', 325, 612); x.fillText('CORE BUS B', 325, 620);
  for (let i = 0; i < 15; i++) x.fillRect(1026, 500 + i * 6, i % 5 ? 3 : 6, .6);
});
const etched = () => screen((x) => {
  x.strokeStyle = 'rgba(232,235,240,.62)'; x.lineWidth = .8; const c = [672, 480];
  for (const r of [227, 294]) { x.beginPath(); x.arc(...c, r, 0, TAU); x.save(); x.stroke(); x.restore(); }
  const seg = (a, b, d, e) => { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); };
  for (const s of [-1, 1]) { const f = (v) => 672 + s * v, bow = (r, w) => { const m = s > 0 ? 0 : Math.PI; x.beginPath(); x.arc(...c, r, m - w * D, m + w * D); x.stroke(); }; seg(f(200), 480, f(324), 480); bow(262, 9); bow(312, 7.4); for (const k of [-1, 1]) { seg(f(236), 480 + k * 42, f(304), 480 + k * 34); }
    x.beginPath(); x.arc(f(227), 480, 3, 0, TAU); x.stroke(); x.beginPath(); x.arc(f(227), 480, 1, 0, TAU); x.fillStyle = '#fff'; x.fill();
    for (const [a, r] of [[57, 294], [123, 294], [40, 227], [140, 227]]) { const p = pol(1, a * D), n = r === 294 ? 18 : 5; seg(f(p[0] * (r - n)), 480 - p[1] * (r - n), f(p[0] * (r + n)), 480 - p[1] * (r + n)); } }
  seg(672, 640, 672, 672);
});

// ---------- the core, in five layers that slide apart ----------
function knurl(r, l, bump) { const g = new THREE.CylinderGeometry(px(r), px(r), px(l), 72, 1), c = new THREE.CylinderGeometry(px(r - 2), px(r), px(1.6), 72).translate(0, px(l / 2 + .8), 0), d = c.clone().rotateX(Math.PI); return [g, c, d]; }
const DIAMOND = canvas(256, 256, (x) => { x.fillStyle = '#777'; x.fillRect(0, 0, 256, 256); x.lineWidth = 9; for (let i = -8; i < 16; i++) { x.strokeStyle = '#000'; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 256, 256); x.moveTo(i * 32 + 256, 0); x.lineTo(i * 32, 256); x.stroke(); } }); DIAMOND.colorSpace = THREE.NoColorSpace; DIAMOND.wrapS = DIAMOND.wrapT = THREE.RepeatWrapping;
const grip = (u, v) => { const t = DIAMOND.clone(); t.repeat.set(u, v); return new THREE.MeshStandardMaterial({ color: '#8f9296', metalness: .9, roughness: .4, bumpMap: t, bumpScale: 9 }); };

// the core is silver in every view, but for the amber mark at the top
const silver = (m, to) => { const c = m.clone(); c.color.set(to); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
const own = { mark: new THREE.MeshStandardMaterial({ color: '#ffa03c', metalness: .3, roughness: .4 }), bright: silver(brass, '#d3d5d8'), coil: silver(copper, '#c4c6c9'), pale: silver(tab, '#dcdddf') };
function lensPod(R, map) {
  const g = new THREE.Group(), r = px(15.5);
  mesh(turned([[r * 1.02, 0], [r * 1.02, .2], [r * .8, .2], [r * .72, .1], [0, .1]].reverse(), 48), black, g);
  mesh(bead(r * 1.02, .022, 64), own.bright, g, 0, 0, .2); mesh(bead(r * .78, .01, 48), slate, g, 0, 0, .15); 
  const face = new THREE.MeshBasicMaterial({ map, color: '#16171a', toneMapped: false }), pic = mesh(new THREE.CircleGeometry(r * .8, 48), face, g, 0, 0, .125); pic.castShadow = false;
  const eye = mesh(new THREE.RingGeometry(r * .2, r * .24, 32), new THREE.MeshBasicMaterial({ color: '#5a5d63', transparent: true }), g, 0, 0, .13), eye2 = mesh(new THREE.RingGeometry(r * .44, r * .46, 40), eye.material, g, 0, 0, .13); eye.castShadow = eye2.castShadow = false;
  const dome = mesh(new THREE.SphereGeometry(r * 1.6, 36, 12, 0, TAU, 0, Math.asin(.6)).rotateX(Math.PI / 2).translate(0, 0, -r * 1.05), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .12, roughness: .04, clearcoat: 1, depthWrite: false }), g); dome.castShadow = false; dome.renderOrder = 40;
  const orb = mesh(new THREE.SphereGeometry(r * .92, 48, 32), orbMaterial(), g, 0, 0, r * .55); orb.castShadow = false; orb.visible = false; g.userData = { face, eye: eye.material, orb, u: orb.material.uniforms, flat: [pic, eye, eye2, dome] }; return g;
}

function core(root, maps) {
  const L = Array.from({ length: 5 }, () => group(root)), [dial, rotor, drum, coil, lamp] = L;
  // 1 dial ring: black, printed, with twelve pins
  const ink = print(1.75, (p) => {
    const ringText = (s, r, a, size) => { const st = size * .62 / r; [...s].forEach((ch, i) => { const b = a + i * st; p.text(ch, ...pol(r, b), size, b, MONO); }); };
    p.x.fillStyle = p.x.strokeStyle = '#a9adb5'; p.ticks(180, 1.385, 1.405, .004); p.ticks(36, 1.385, 1.43, .005);
    ringText('CORE 01 / ISSAC TING', 1.63, -62 * D, .05); ringText('ROTATE  0.5 DEG  SIX STATIONS', 1.56, -61 * D, .034); ringText('DIAL RING', 1.64, 18 * D, .036); ringText('KEEP CLEAR OF ROTOR', 1.6, 66 * D, .034); ringText('PRODUCT DESIGN', 1.62, 108 * D, .034); ringText('PRODUCT  SYSTEMS  RESEARCH  MAKING', 1.62, 206 * D, .036);
    p.x.lineWidth = .006 * p.k; p.x.beginPath(); p.x.arc(p.X(0), p.Y(0), 1.52 * p.k, 62 * D, 118 * D); p.x.stroke(); for (let i = -4; i <= 4; i++) p.line([pol(1.5, (180 + i * 6) * D), pol(1.54, (180 + i * 6) * D)], .006);
  }, { ground: '#15171c', px: 2048 });
  mesh(annulus(136, 171, .2, .03), [new THREE.MeshPhysicalMaterial({ map: ink, roughness: .38, clearcoat: .5, clearcoatRoughness: .25 }), black], dial, 0, 0, .2);
  mesh(bead(1.71, .012), grey, dial, 0, 0, .37); mesh(bead(1.36, .014), steel, dial, 0, 0, .39);
  many(new THREE.CylinderGeometry(.009, .009, .16, 10), own.bright, dial, round(12, 1.51, .41).slice(1)); many(new THREE.SphereGeometry(.018, 14, 10), own.bright, dial, round(12, 1.43, .41).slice(1));
  mesh(new THREE.CylinderGeometry(.011, .011, .19, 10), own.mark, dial, ...pol(1.525, 0), .41); mesh(new THREE.SphereGeometry(.02, 14, 10), own.mark, dial, ...pol(1.43, 0), .41);   // the one that marks the top
  // 2 rotor: clear ring, gear teeth, groove and six lenses
  mesh(annulus(107, 135, .07), clear, rotor, 0, 0, .22).renderOrder = 24;
  mesh(cut(teeth(1.315, 150, .05), [circ(1.24, 180)], .06, .006, 1), grey, rotor, 0, 0, .27); mesh(annulus(117, 125, .05, .01), satin, rotor, 0, 0, .27); mesh(annulus(109, 117, .06, .01), black, rotor, 0, 0, .24); mesh(bead(1.09, .016), steel, rotor, 0, 0, .3); mesh(bead(1.17, .008), steel, rotor, 0, 0, .32); mesh(bead(1.335, .012), steel, rotor, 0, 0, .32);
  const spokes = group(rotor); many(new THREE.CylinderGeometry(.018, .013, .3, 12), own.bright, spokes, round(6, .9, .36)); many(new THREE.SphereGeometry(.036, 18, 12), slate, spokes, round(6, .76, .36)); many(new THREE.CylinderGeometry(.03, .03, .05, 16), steel, spokes, round(6, .84, .36));
  many(new THREE.BoxGeometry(.022, .32, .03), grey, spokes, round(6, .93, .27, 30 * D));
  const pods = Array.from({ length: 9 }, (_, i) => { const g = lensPod(0, maps[i] ?? null); g.position.set(...pol(1.17, i * 60 * D), .33); rotor.add(g); return g; });
  // the brushed face of the open dial, which takes the place of the clear ring
  const brushed = print(1.6, (p) => {
    const g = p.x.createConicGradient(.4, p.X(0), p.Y(0)); [['#a4a6a9', 0], ['#dfe0e1', .12], ['#a9abae', .27], ['#c9cacc', .4], ['#8f9194', .52], ['#d6d7d9', .64], ['#a3a5a8', .78], ['#c6c7c9', .9], ['#a4a6a9', 1]].forEach(([q, k]) => g.addColorStop(k, q)); p.x.fillStyle = g; p.x.fillRect(0, 0, 4096, 4096);
    for (let r = .98; r < 1.56; r += .0035) { const n = Math.sin(r * 9973) * 43758.5; p.x.strokeStyle = (n - Math.floor(n)) > .5 ? 'rgba(255,255,255,.13)' : 'rgba(20,22,26,.12)'; p.ring(r, .002); }
    const cut = (r, w) => { p.x.strokeStyle = '#0c0d10'; p.ring(r, w); p.x.strokeStyle = 'rgba(255,255,255,.5)'; p.ring(r + w / 2 + .004, .004); };
    cut(1.335, .012); cut(1.255, .034); cut(1.09, .03); cut(1.045, .01); p.x.strokeStyle = '#2a2c31'; p.ticks(180, 1.29, 1.312, .004); p.ticks(36, 1.285, 1.32, .005);
    for (let i = 0; i < 12; i++) { const a = (i * 30 + 15) * D; p.x.strokeStyle = 'rgba(25,27,32,.55)'; p.line([pol(1.115, a - .1), pol(1.17, a - .07), pol(1.17, a + .07), pol(1.115, a + .1)], .005); p.line([pol(1.17, a), pol(1.235, a)], .005); p.x.fillStyle = '#26282d'; p.text(String(i * 30).padStart(3, '0'), ...pol(1.375, a + .13), .026, a + .13, MONO); }
  }, { ground: '#b9bbbe', px: 2048 });
  const facePlate = group(rotor), faceMat = new THREE.MeshStandardMaterial({ map: brushed, metalness: .45, roughness: .42, transparent: true, opacity: 0 });
  mesh(annulus(101, 154, .05, .012), faceMat, facePlate, 0, 0, .31).renderOrder = 26; screws(facePlate, round(12, 1.455, .355, 15 * D), 2.8); facePlate.visible = false;
  // the plate under the rotor
  const under = group(dial, 0, 0, .02), lobes = [35, 145, 215, 325].map((a) => mesh(annulus(6, 15, .06), clear, under, ...pol(.99, a * D), .1)); lobes.forEach((m) => { m.renderOrder = 23; });
  mesh(annulus(86, 103, .07), clear, under, 0, 0, .08).renderOrder = 23; for (const a of [18, 72, 108, 162, 200, 252, 288, 342]) mesh(cut(P([[668, 480 - 134], [676, 480 - 134], [675, 480 - 84], [669, 480 - 84]]), [], .05, .008), clear, under, 0, 0, .05, a * D).renderOrder = 23;
  screws(under, [35, 145, 215, 325].map((a) => [...pol(.99, a * D), .16]), 5);
  // 3 drum: stacked dark rings with cut segments
  mesh(annulus(50, 85, .1, .02), gun, drum, 0, 0, .2); mesh(bead(.845, .016), slate, drum, 0, 0, .31); mesh(annulus(76, 83, .05, .008), slate, drum, 0, 0, .3);
  const turn = group(drum); mesh(cut(teeth(.735, 120, .03), [circ(.68, 160)], .06, .004, 1), slate, turn, 0, 0, .3);
  for (const [r0, r1, a, b, z, m] of [[69, 75, 20, 78, .33, grey], [69, 75, 110, 160, .33, slate], [69, 75, 205, 262, .33, grey], [69, 75, 285, 340, .33, slate], [61, 67, -30, 48, .35, slate], [61, 67, 60, 142, .35, grey], [61, 67, 158, 236, .35, slate], [61, 67, 250, 318, .35, satin], [55, 60, 8, 84, .37, grey], [55, 60, 98, 176, .37, slate], [55, 60, 190, 262, .37, satin], [55, 60, 276, 352, .37, slate]]) mesh(sector(r0, r1, a, b, .05, .008), m, turn, 0, 0, z);
  mesh(annulus(52, 56, .1, .01), black, turn, 0, 0, .34); many(new THREE.BoxGeometry(.006, .028, .006), satin, turn, round(60, .575, .425)); screws(turn, [48, 136, 227, 318].map((a, i) => [...pol(i % 2 ? .6 : .73, a * D), .4]), 4.4); many(turned([[.05, 0], [.05, .1], [.03, .12], [0, .12]].reverse(), 24), steel, turn, [[...pol(.74, 43 * D), .36], [...pol(.74, 223 * D), .36]]);
  for (const s of [-1, 1]) { mesh(cut(soft([[672 + s * 74 - 9, 467], [672 + s * 74 + 9, 467], [672 + s * 74 + 9, 493], [672 + s * 74 - 9, 493]], 2), [], .14, .012), rubber, drum, 0, 0, .32); screws(drum, S([[672 + s * 74, 473], [672 + s * 74, 487]], .455), 2.6); }
  for (const y of [409, 551]) { at(drum, new THREE.BoxGeometry(.22, .05, .03), own.pale, 672, y, .4); many(new THREE.BoxGeometry(.012, .06, .02), own.bright, drum, Array.from({ length: 9 }, (_, i) => [(i - 4) * .024, U(0, y)[1], .41])); }
  mesh(cut(P([[672, 384], [677, 394], [667, 394]]), [], .05, .006), new THREE.MeshStandardMaterial({ color: '#c01119', roughness: .4, emissive: '#7a0008', emissiveIntensity: .5 }), drum, 0, 0, .42); at(drum, new THREE.CylinderGeometry(.008, .008, .12, 8), steel, 672, 400, .4);
  // 4 the winding
  mesh(annulus(20, 52, .06, .01), black, coil, 0, 0, .3); const wind = group(coil); mesh(turned(Array.from({ length: 49 }, (_, i) => [px(mix(44.5, 49, i / 48)), .37 + .016 * Math.abs(Math.sin(i / 48 * Math.PI * 6))]).concat([[px(49), .33], [px(44.5), .33]]), 140), own.coil, wind); mesh(bead(.42, .012), own.pale, wind, 0, 0, .39);
  many(cut([[-.055, -.06], [.055, -.06], [.05, .05], [-.05, .05]], [], .05, .008), own.pale, wind, round(4, .465, .4, 12 * D)); screws(wind, round(4, .465, .445, 12 * D), 2.6); many(new THREE.CylinderGeometry(.022, .022, .16, 14), own.bright, wind, round(4, .43, .44, 57 * D)); many(new THREE.CylinderGeometry(.028, .028, .06, 14), steel, wind, round(4, .5, .44, 57 * D));
  // 5 lens and lamp
  mesh(annulus(26, 39, .1, .02), black, lamp, 0, 0, .4); mesh(bead(.39, .012), steel, lamp, 0, 0, .5); mesh(annulus(27, 34, .06, .01), gun, lamp, 0, 0, .4); const iris = group(lamp); for (let i = 0; i < 6; i++) mesh(sector(29, 37, i * 60 + 8, i * 60 + 44, .05, .01), i % 2 ? grey : gun, iris, 0, 0, .5);
  mesh(turned([[.27, 0], [.27, .24], [.24, .27], [.2, .27], [.165, .2], [.15, .2], [.15, 0]].reverse(), 72), black, lamp, 0, 0, .38); mesh(bead(.26, .008), grey, lamp, 0, 0, .64); mesh(bead(.145, .016), own.bright, lamp, 0, 0, .6);
  const bulb = mesh(new THREE.SphereGeometry(.135, 40, 20, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, .5), new THREE.MeshBasicMaterial({ color: '#fffaf2', toneMapped: false }), lamp, 0, 0, .57); bulb.castShadow = false; const halo = glow('#fffaf4', .7, .3); halo.position.z = .7; lamp.add(halo);
  const orb = mesh(new THREE.SphereGeometry(1, 96, 64), orbMaterial(), root); orb.castShadow = orb.receiveShadow = false; orb.visible = false;
  return { root, L, pods, facePlate, faceMat, rotor, spokes, turn, wind, iris, halo, bulb, orb };
}
const SOFT = canvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const glow = (color, size, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(size); s.renderOrder = 30; return s; };

// ---------- the whole device ----------
export function build(maps) {
  const root = new THREE.Group(), F = .62, B = -.34;   // front and back of the acrylic
  // body
  const out = soft([[283, 252, 14], [330, 207, 16], [442, 207, 18], [442, 252, 10], [456, 265, 8], [1048, 265], [1070, 285, 26], [1070, 622, 8], [1084, 642, 8], [1084, 694, 10], [1064, 715, 10], [936, 715, 8], [908, 690, 8], [437, 690, 8], [409, 715, 8], [294, 715, 10], [276, 694, 10], [276, 642, 8], [283, 622, 8], [283, 452, 4], [297, 446, 4], [297, 304, 4], [283, 298, 4]]);
  const win = box(W0, H0, W1, H1, 12), seat = box(312, 292, 1038, 664, 9);
  mesh(cut(out, [win], F - B, .075, 5), acrylic, root, 0, 0, B); mesh(cut(win, [seat], .5, .045, 4), liner, root, 0, 0, 0).receiveShadow = false;
  const inner = soft([[292, 256, 10], [334, 216, 12], [433, 216, 12], [433, 258, 8], [452, 275, 8], [1046, 275], [1060, 290, 20], [1060, 626, 8], [1074, 646, 8], [1074, 690, 8], [1060, 705, 8], [940, 705, 8], [912, 680, 8], [433, 680, 8], [405, 705, 8], [298, 705, 8], [286, 690, 8], [286, 646, 8], [292, 626, 8], [292, 458, 3], [301, 450, 3], [301, 300, 3], [292, 294, 3]]);   // a shallow step that catches the light just inside the rim
  mesh(cut(inner, [win], .05, .024, 3), ghost('#ffffff', .04, .5, 1.2), root, 0, 0, F - .012).renderOrder = 12;
  const wire = (pts, z, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z)), true, 'catmullrom', .02), pts.length * 4, r, 6, true), m, root).castShadow = false;
  const edge = new THREE.MeshBasicMaterial({ color: '#8d959c', toneMapped: false }), edge2 = new THREE.MeshBasicMaterial({ color: '#b3babf', toneMapped: false }); wire(out.map(([x, y]) => [x * .994, y * .992 + .012]), B + .05, .011, edge); wire(inner, .1, .007, edge2); wire(inner.map(([x, y]) => [x * .992, y * .985]), -.12, .006, edge2);
  // works seen in the wall of the frame
  for (const [a, b, c, d, z] of [[580, 674, 905, 686, .1], [455, 270, 930, 277, .1], [1049, 420, 1056, 610, .1]]) mesh(cut(box(a, b, c, d, 2), [], .2, .02), slate, root, 0, 0, z);
  // board
  const fit = (g) => { const p = g.attributes.position, uv = g.attributes.uv, a = U(W0, H1), b = U(W1, H0); for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - a[0]) / (b[0] - a[0]), (p.getY(i) - a[1]) / (b[1] - a[1])); return g; };
  mesh(fit(cut(win, [], .14, .01)), new THREE.MeshPhysicalMaterial({ map: board(), roughness: .6, clearcoat: .2, clearcoatRoughness: .3 }), root, 0, 0, -.14);
  const back = mesh(cut(soft([[300, 280], [1050, 280], [1050, 676], [300, 676]], 14), [], .1, .02), satin, root, 0, 0, -.27);
  const sheet = mesh(fit(new THREE.ShapeGeometry(poly(seat, [circ(1.72, 120)]))), new THREE.MeshBasicMaterial({ map: etched(), transparent: true, depthWrite: false, toneMapped: false }), root, 0, 0, .46); sheet.castShadow = sheet.receiveShadow = false; sheet.renderOrder = 10;
  // a slanted window reflection on the front glass
  const sheen = canvas(512, 256, (x) => { const g = x.createLinearGradient(120, 0, 420, 120); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.42, 'rgba(255,255,255,.02)'); g.addColorStop(.425, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,.13)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); });
  const pane = mesh(fit(new THREE.ShapeGeometry(poly(seat, [circ(1.72, 120)]))), new THREE.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false, toneMapped: false }), root, 0, 0, .45); pane.castShadow = pane.receiveShadow = false; pane.renderOrder = 9;
  // clear plates and arms
  const slotArm = (x0, x1, y) => cut(box(x0, y - 14, x1, y + 14, 13), [box(Math.min(x0, x1) + 30, y - 5, Math.max(x0, x1) - 30, y + 5, 5)], .07);
  for (const y of [414, 550]) for (const [a, b] of [[326, 500], [845, 1024]]) mesh(slotArm(a, b, y), clear, root, 0, 0, .06).renderOrder = 2;
  const saddle = (s) => { const f = (v) => 672 + s * v, l = []; for (let a = 28; a <= 152; a += 4) { const p = pol(200, a * D); l.push([f(p[0]), 480 - p[1]]); } for (let a = 152; a >= 28; a -= 4) { const p = pol(150, a * D); l.push([f(p[0]), 480 - p[1]]); } return s > 0 ? P(l) : P(l.reverse()); };
  for (const s of [-1, 1]) mesh(cut(saddle(s), [], .05), faint, root, 0, 0, .03).renderOrder = 1;
  for (const s of [-1, 1]) { const c = s * 90; mesh(sector(172.5, 193, c - 40, c + 40, .16, .025), frost, root, 0, 0, .16).renderOrder = 5; screws(root, [-31, 31].map((a) => [...pol(1.828, (c + a) * D), .32]), 6, 1); many(new THREE.CylinderGeometry(.03, .03, .02, 20).rotateX(Math.PI / 2), rubber, root, [-17, 17].map((a) => [...pol(1.83, (c + a) * D), .325])); for (const a of [-10, 0, 10]) mesh(new THREE.BoxGeometry(.07, .2, .03), a ? satin : own.pale, root, ...pol(1.83, (c + a) * D), .22, (c + a - 90) * D); }
  for (const [a, b, c, d] of [[604, 643, 742, 664], [636, 292, 717, 305], [540, 596, 580, 640], [560, 300, 600, 312]]) mesh(cut(box(a, b, c, d, 4), [], .08, .014), frost, root, 0, 0, .04).renderOrder = 2;
  screws(root, S([[616, 656], [700, 656], [718, 656], [711, 299]], .12), 4.6);
  screws(root, S([[340, 414], [340, 550], [482, 414], [482, 550], [864, 414], [864, 550], [1010, 414], [1010, 550]], .13), 6.4, 1); screws(root, S([[334, 650], [1019, 310], [1017, 650]], .02), 8, 1); screws(root, S([[620, 316], [711, 316]], .06), 5.5, 1);
  screws(root, S([[453, 283], [921, 283], [333, 686], [395, 686], [447, 681], [905, 681], [947, 688], [1019, 688], [1054, 643], [316, 683], [328, 482], [1022, 482]], .5), 4.8);
  // Archives plate, in the hump
  const plateShape = soft([[310, 241, 4], [330, 222, 4], [417, 222, 6], [424, 229, 6], [424, 257, 4], [408, 274, 4], [318, 274, 7], [310, 266, 6]]), index = group(root), label = canvas(512, 256, (x) => { x.fillStyle = '#c4c5c6'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#111214'; x.font = '500 82px "Space Grotesk", Helvetica, Arial'; x.textAlign = 'center'; x.fillText('ARCHIVES', 256, 158); });
  const pg = cut(plateShape, [], .3, .03, 4), pp = pg.attributes.position, pu = pg.attributes.uv, a = U(310, 278), b = U(424, 221); for (let i = 0; i < pp.count; i++) pu.setXY(i, (pp.getX(i) - a[0]) / (b[0] - a[0]), (pp.getY(i) - a[1]) / (b[1] - a[1]));
  mesh(pg, [new THREE.MeshStandardMaterial({ map: label, metalness: .45, roughness: .5 }), satin], index, 0, 0, .39);
  const stem = group(root); at(stem, rod(8, 10), steel, 353, 280, .3); at(stem, rod(6.5, 22), brass, 353, 290, .3); at(stem, rod(10, 4), grey, 353, 277, .3);
  // top plunger, screwed down to the lever
  const plunger = group(root), G = grip(7, .7); const [k0, k1, k2] = knurl(17, 11); at(plunger, k0, G, 494, 258, .22); at(plunger, k1, steel, 494, 258, .22); at(plunger, k2, steel, 494, 258, .22);
  at(plunger, rod(17, 5), steel, 494, 271, .22); at(plunger, rod(13, 28), satin, 494, 285, .22); at(plunger, rod(16, 4), steel, 494, 292, .22); at(plunger, rod(8, 26), steel, 494, 312, .22); for (let i = 0; i < 9; i++) at(plunger, new THREE.TorusGeometry(px(8), px(.9), 8, 28).rotateX(Math.PI / 2), grey, 494, 302 + i * 2.6, .22); at(plunger, rod(3.4, 56), steel, 494, 352, .22); at(plunger, rod(4.6, 10), brass, 494, 376, .22);
  const pin = group(root); at(pin, rod(6.5, 22), satin, 550, 266, .22); at(pin, rod(14, 4), steel, 550, 272, .22); at(pin, rod(9, 22), grey, 550, 284, .22); at(pin, rod(6, 14), steel, 550, 300, .22);
  // side knobs: the axis runs left to right
  const knobs = [331, 420].map((y) => { const g = group(root, ...U(280, y), .2), h = group(g), GG = grip(7, 1); h.rotation.z = Math.PI / 2; const [q0, q1, q2] = knurl(24, 20); [[q0, GG], [q1, steel], [q2, steel]].forEach(([q, m]) => mesh(q, m, h)); mesh(rod(13, 1), slate, h, 0, px(11.8), 0);
    for (const [r, l, x, m] of [[14, 4, 14, steel], [9, 14, 22, satin], [15, 5, 30, steel], [11, 16, 40, grey], [13, 4, 48, steel], [6.5, 20, 56, brass]]) mesh(rod(r, l), m, h, 0, -px(x), 0); for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(px(6.6), px(.8), 8, 24).rotateX(Math.PI / 2), tab, h, 0, -px(54 + i * 2.2), 0); return g; });
  // Home block and side clamp
  const home = group(root); mesh(cut(box(951, 262, 1041, 289, 2.5), [], .34, .022, 4), satin, home, 0, 0, .36); mesh(cut(box(940, 264, 955, 280, 2), [], .2, .015), steel, home, 0, 0, .34); at(home, new THREE.BoxGeometry(.14, .006, .004), slate, 966, 277, .701); mesh(cut(P([[976, 274], [981, 274], [978.5, 279]]), [], .006, 0), slate, home, 0, 0, .7);
  mesh(cut(box(1043, 323, 1058, 411, 2.5), [], .3, .02, 4), satin, root, 0, 0, .4); mesh(cut(box(1059, 323, 1071, 411, 2.5), [], .26, .02, 4), satin, root, 0, 0, .38); screws(root, S([[1051, 337], [1051, 398]], .69), 3.8);
  // two copper coils on the dial: part of its outer ring, so they go with it into Works
  const coils = [];
  for (const a of [39, 141]) { const g = group(root, ...pol(1.77, a * D), .36, 0); coils.push(g); const h = group(g); h.rotation.z = -(a + 90) * D; mesh(turnedY(Array.from({ length: 73 }, (_, i) => [px(14 + .55 * Math.abs(Math.sin(i / 72 * Math.PI * 18))), px(mix(-17, 17, i / 72))])), copper, h); for (const s of [-1, 1]) { mesh(rod(15.4, 2.4), rubber, h, 0, s * px(18), 0); mesh(rod(4, 7), steel, h, 0, s * px(22), 0); mesh(rod(6, 2.4), brass, h, 0, s * px(23), 0); mesh(rod(1.6, 12), brass, h, px(6 * s), s * px(24), 0); } mesh(new THREE.BoxGeometry(.2, .4, .06), rubber, h, 0, 0, -.13); }
  // small works, left: glass cylinder, clamp and lever
  const sm = group(root); const glassy = mesh(rod(9, 34).rotateZ(Math.PI / 2), frost, sm, ...U(418, 376), .16); glassy.renderOrder = 3; mesh(rod(5, 40).rotateZ(Math.PI / 2), brass, sm, ...U(420, 376), .16); mesh(rod(10.5, 9).rotateZ(Math.PI / 2), steel, sm, ...U(399, 376), .16); mesh(rod(10, 4).rotateZ(Math.PI / 2), satin, sm, ...U(410, 376), .16);
  mesh(cut(box(435, 341, 455, 391, 9), [], .1, .02), satin, sm, 0, 0, .2); screws(sm, S([[445, 351], [445, 381]], .3), 5.4); const lever = mesh(cut(soft([[450, 368], [494, 378], [500, 384], [492, 387], [450, 384]], 3), [], .06), frost, sm, 0, 0, .14); lever.renderOrder = 3;
  // small works, right: a latch
  const la = group(root); mesh(cut(soft([[898, 582, 5], [940, 582, 3], [940, 574, 3], [968, 574, 5], [968, 628, 5], [898, 628, 5]], 4), [], .06), satin, la, 0, 0, .03); mesh(cut(soft([[912, 590], [952, 590], [952, 602], [938, 602], [938, 612], [926, 612], [926, 624], [906, 624], [906, 612], [914, 606]], 3), [], .06, .014), steel, la, 0, 0, .1); mesh(cut(box(944, 600, 962, 622, 3), [box(949, 604, 957, 618, 2)], .07, .014), grey, la, 0, 0, .1); screws(la, S([[907, 590], [962, 581], [914, 617]], .14), 4.2); mesh(rod(4, 14).rotateZ(Math.PI / 2), brass, la, ...U(893, 612), .1);
  // amber lamp
  const amber = mesh(new THREE.SphereGeometry(.055, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd9a4', toneMapped: false }), root, ...U(330, 310), .1); mesh(bead(.085, .014, 40), tab, root, ...U(330, 310), .06); const ember = glow('#ff9a3c', .6, .75); ember.position.set(...U(330, 310), .25); root.add(ember);
  const body = group(null); body.add(...root.children); root.add(body); const c = core(group(root), maps);
  coils.forEach((g) => c.L[0].add(g));
  // numbered for the change into the other device, before anything is joined
  const flying = pieces(root, { whole: [index, plunger, pin, stem, home, sm, la, ...knobs, ...c.pods, c.L[4]], skip: c.pods.slice(6), xs: [-2.2, -.6, 1.3, 2.7], ys: [-1.4, .5] });
  // everything that never moves by itself is joined, so that a frame is a few dozen drawings and not five hundred
  body.traverse((o) => o.isGroup && join(o)); index.traverse((o) => o.isGroup && join(o)); c.root.traverse((o) => o.isGroup && !o.userData.face && join(o));
  return { root, flying, body, core: c, index, home, knobs, plunger, lever, ember, amber, F, glass: seat };
}
function turnedY(p) { return turned([...p.map(([r, y]) => [r, y]), [0, p[p.length - 1][1]], [0, p[0][1]]], 40).rotateX(-Math.PI / 2); }

function join(g) {
  const sets = new Map();
  for (const m of [...g.children]) {
    if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || m.children.length || m.userData.keep || m.material.isShaderMaterial || m.material === gun) continue; // the sunray metal is drawn from each part's own middle
    const k = [m.material.uuid, m.renderOrder, m.castShadow, m.receiveShadow].join();
    sets.set(k, [...(sets.get(k) || []), m]);
  }
  for (const l of sets.values()) {
    if (l.length < 2) continue;
    const geo = mergeGeometries(l.map((m) => { m.updateMatrix(); let q = m.geometry.clone().applyMatrix4(m.matrix); if (q.index) q = q.toNonIndexed(); for (const a in q.attributes) if (!/^(position|normal|uv|aI)$/.test(a)) q.deleteAttribute(a); return q; }));
    if (!geo) continue;
    const one = new THREE.Mesh(geo, l[0].material);
    one.renderOrder = l[0].renderOrder; one.castShadow = l[0].castShadow; one.receiveShadow = l[0].receiveShadow;
    g.remove(...l); g.add(one);
  }
}
