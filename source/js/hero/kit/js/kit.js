// The shared workshop of the polycarbonate devices: materials, the studio light, and the shapes every part is cut from.
// Units are the devices' own: a glass cube is 1.16 wide, a whole device 8 to 17. Faces look along +z, y is up, and the back of a part is at z = 0.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';
export const TAU = Math.PI * 2, D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- the plastics ----------
// poly: thick sheet and shells. rim: the clear frame round an opening. white: caps and small blocks. deep: flat panels and wells. tea: the dark clear plastic of dials.
const TEA = { color: '#a89d92', roughness: .1, transmission: .92, thickness: .5, attenuationColor: '#6e6156', attenuationDistance: .7 }, INK = { color: '#6d7378', roughness: .1, transmission: .95, thickness: .5, attenuationColor: '#2c3034', attenuationDistance: .5 };
const WHITE = { poly: { color: '#ffffff', roughness: .2, transmission: .72, thickness: .3, attenuationColor: '#eaf0f2', attenuationDistance: 3 }, rim: { color: '#fbfdfe', roughness: .14, transmission: .95, thickness: .4, attenuationColor: '#cfdbe0', attenuationDistance: 1.6 }, white: { color: '#f6f8f9', roughness: .3, transmission: .6, thickness: .16, attenuationColor: '#eaf0f2', attenuationDistance: 3 }, deep: { color: '#f3f5f6', roughness: .5 }, tea: TEA };
export const PALETTES = {
  clear: { name: 'Clear acrylic', shell: '#e9f0f3', dark: '#b9c7ce', accent: '#f07a1c', poly: { color: '#fdfeff', roughness: .035, transmission: 1, thickness: .22, attenuationColor: '#dfe9ed', attenuationDistance: 4 }, rim: { color: '#f8fbfc', roughness: .03, transmission: 1, thickness: .14, attenuationColor: '#cfdce2', attenuationDistance: 2 }, white: { color: '#fafcfd', roughness: .15, transmission: .94, thickness: .16, attenuationColor: '#dbe6ea', attenuationDistance: 2 }, deep: { color: '#eff4f6', roughness: .3, transmission: .82, thickness: .08, attenuationColor: '#dfe8ec', attenuationDistance: 3 }, tea: TEA },
  white: { name: 'White polycarbonate', shell: '#f5f7f8', dark: '#dfe5e8', accent: '#f07a1c', ...WHITE },
  frost: { name: 'Frosted', shell: '#cfd6da', dark: '#aeb8be', accent: '#f07a1c', poly: { color: '#e9eef1', roughness: .46, transmission: .92, thickness: .8, attenuationColor: '#c3cfd5', attenuationDistance: 2.4 }, rim: { color: '#eef2f4', roughness: .34, transmission: .95, thickness: .4, attenuationColor: '#bccad1', attenuationDistance: 1.8 }, white: { color: '#e6ecef', roughness: .4, transmission: .85, thickness: .2, attenuationColor: '#c3cfd5', attenuationDistance: 2 }, deep: { color: '#dde3e6', roughness: .55 }, tea: { ...TEA, roughness: .36 } },
  smoke: { name: 'Smoked', shell: '#6f767b', dark: '#33373b', accent: '#f07a1c', poly: { color: '#b4babe', roughness: .1, transmission: .96, thickness: .5, attenuationColor: '#6b7378', attenuationDistance: 1.1 }, rim: { color: '#a9b0b5', roughness: .06, transmission: .96, thickness: .4, attenuationColor: '#555c61', attenuationDistance: .9 }, white: { color: '#8b9297', roughness: .22, transmission: .92, thickness: .3, attenuationColor: '#555c61', attenuationDistance: .9 }, deep: { color: '#7d848a', roughness: .45 }, tea: INK },
  sea: { name: 'Sea glass', shell: '#a9ddd3', dark: '#4fa899', accent: '#f07a1c', poly: { color: '#dff5f0', roughness: .16, transmission: .9, thickness: .8, attenuationColor: '#6fc7b8', attenuationDistance: 1.2 }, rim: { color: '#e3f7f3', roughness: .08, transmission: .97, thickness: .4, attenuationColor: '#5fbfae', attenuationDistance: .9 }, white: { color: '#d5f0ea', roughness: .22, transmission: .85, thickness: .2, attenuationColor: '#6fc7b8', attenuationDistance: 1.2 }, deep: { color: '#edf5f3', roughness: .5 }, tea: { ...INK, color: '#5fa89c', attenuationColor: '#175a50' } },
};
export const PLASTIC = ['poly', 'rim', 'white', 'deep', 'tea'];
const dress = (m, s) => { m.color.set(s.color); m.roughness = s.roughness; const t = s.transmission || 0; if (!t !== !m.transmission) m.needsUpdate = true; m.transmission = t; m.thickness = s.thickness || 0; m.attenuationColor.set(s.attenuationColor || '#ffffff'); m.attenuationDistance = s.attenuationDistance || Infinity; return m; };
/** Edges that turn away from you go a little grey, as the cut edge of a clear sheet does. */
const edged = (m, c, k, lift = 1) => { m.onBeforeCompile = (s) => { s.uniforms.uEdge = { value: new THREE.Color(c) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uEdge;').replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight * ${lift.toFixed(2)}, uEdge, ${k.toFixed(2)} * pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6));\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'edged' + k + '-' + lift; return m; };
const plastic = (k, s) => edged(dress(new THREE.MeshPhysicalMaterial({ ior: 1.45, clearcoat: k === 'deep' ? .4 : k === 'white' ? .7 : 1, clearcoatRoughness: k === 'deep' ? .4 : k === 'white' ? .22 : .08, envMapIntensity: k === 'deep' ? .75 : k === 'white' ? .82 : .97 }), s), k === 'tea' ? '#2a2521' : '#8fa0a9', k === 'deep' ? .25 : .62, k === 'tea' ? 1 : 1.07);
// controls, by who works them: orange is you, blue is the machine
export const HUES = { orange: ['Orange', '#f07a1c'], blue: ['Blue', '#2f9fd6'], red: ['Red', '#d3202c'], ink: ['Black', '#2a2c30'], pale: ['White', '#eef0f1'] };
// you: the clear coloured plastic you touch; a lamp behind it shows through. blush: pale plastic that the light has got into. glow: the light itself. haloY: what it throws on the wall
const warmer = (c) => (c === '#f07a1c' ? '#ff861c' : c), tint = (d, c = warmer(d)) => edged(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .05), roughness: .2, transmission: .72, thickness: .25, ior: 1.4, attenuationColor: c, attenuationDistance: .7, clearcoat: 1, clearcoatRoughness: .1, emissive: c, emissiveIntensity: .1 }), c, .35);
const paler = (c) => (c === '#f07a1c' ? '#ffb27a' : c), blush = (d, c = paler(d)) => edged(new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ffffff').lerp(new THREE.Color(c), .16), roughness: .24, transmission: .88, thickness: .2, ior: 1.4, clearcoat: 1, clearcoatRoughness: .12, emissive: c, emissiveIntensity: .05 }), new THREE.Color('#9aa5ab').lerp(new THREE.Color(c), .3), .42);
const bright = (c) => new THREE.Color(c).lerp(new THREE.Color('#ffd9a0'), c === '#f07a1c' ? .45 : .2).multiplyScalar(1.35);

// ---------- metal, light and the rest ----------
/** Pale, half matte metal with a fine grain. */
const metal = (color, roughness, metalness = 1) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .96 + .08 * vn(vec2(vO.x * 5., vO.y * 160.));');
  };
  m.customProgramCacheKey = () => 'grain'; return m;
};
/** Thin clear plastic: half seen through on its face, bright at its edges. Cheaper than refraction, and it may stand behind other clear parts. */
const cast = (color, roughness, face, edge) => {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: .15, transparent: true, opacity: (face + edge) / 2, depthWrite: false, envMapIntensity: .9 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6); diffuseColor.a = mix(${face.toFixed(3)}, ${edge.toFixed(3)}, fr); outgoingLight += vec3(.10, .115, .125) * fr;\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'cast' + face + edge; return m;
};
export const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const lit = (c, k = 1, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), ...o });
/** The wall behind a bay: brighter where the light falls. */
const back = (a, b) => new THREE.MeshBasicMaterial({ map: canvas(256, 256, (x) => { const g = x.createRadialGradient(128, 112, 10, 128, 128, 180); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) });
const LAMP = canvas(128, 128, (x) => { const d = x.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const u = Math.abs((i % 128) - 63.5) / 63.5, v = Math.abs(Math.floor(i / 128) - 63.5) / 63.5, q = Math.max(0, 1 - Math.hypot(u ** 3, v ** 3) ** 1.1), k = Math.min(1, q * 1.5); d.data.set([255, 176 + 58 * k * k, 96 + 104 * k * k * k, 255 * Math.min(1, q * 1.45) ** 1.3], i * 4); } x.putImageData(d, 0, 0); });
const SOFT = canvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.12, 'rgba(255,255,255,.8)'); g.addColorStop(.35, 'rgba(255,255,255,.36)'); g.addColorStop(.65, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const KNURL = canvas(128, 128, (x) => { x.fillStyle = '#bbb'; x.fillRect(0, 0, 128, 128); x.lineWidth = 7; x.strokeStyle = '#444'; for (let i = -4; i < 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 128, 128); x.moveTo(i * 32 + 128, 0); x.lineTo(i * 32, 128); x.stroke(); } }); KNURL.wrapS = KNURL.wrapT = THREE.RepeatWrapping; KNURL.repeat.set(9, 1);
const HOLES = canvas(128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#0b0b0d'; for (const [a, b] of [[32, 32], [96, 32], [0, 96], [64, 96], [128, 96]]) { x.beginPath(); x.arc(a, b, 21, 0, TAU); x.fill(); } }); HOLES.wrapS = HOLES.wrapT = THREE.RepeatWrapping; HOLES.repeat.set(20, 3);
// the picture on the CRT: a fish in amber lines, no words
const CRT = canvas(1040, 684, (x) => { const g = x.createRadialGradient(520, 342, 60, 520, 342, 640); g.addColorStop(0, '#4a2508'); g.addColorStop(1, '#170b04'); x.fillStyle = g; x.fillRect(0, 0, 1040, 684); x.shadowColor = '#ff8a2c'; x.shadowBlur = 18; x.strokeStyle = '#ffb060'; x.lineJoin = x.lineCap = 'round'; const go = (w, ...L) => { x.lineWidth = w; for (const l of L) { x.beginPath(); x.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 6) x.bezierCurveTo(...l.slice(i, i + 6)); x.stroke(); } };
  go(7, [760, 330, 700, 220, 540, 200, 400, 300, 380, 316, 350, 326, 330, 330, 290, 250, 230, 210, 170, 200, 210, 260, 230, 300, 236, 336, 230, 380, 200, 430, 160, 470, 230, 460, 290, 420, 330, 352, 420, 440, 640, 480, 760, 330], [520, 232, 560, 150, 640, 140, 700, 170, 670, 200, 660, 220, 664, 244], [520, 428, 500, 490, 460, 510, 420, 520, 430, 480, 440, 450, 446, 420], [640, 262, 610, 310, 610, 360, 640, 408]); go(4, [560, 330, 520, 300, 500, 300, 470, 330, 500, 360, 520, 360, 560, 330], [306, 316, 270, 290, 230, 250, 200, 226], [306, 360, 270, 390, 230, 420, 200, 444], [580, 200, 600, 180, 630, 170, 660, 172]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) go(3, [600 - i * 58, 282 + j * 38, 580 - i * 58, 290 + j * 38, 580 - i * 58, 306 + j * 38, 600 - i * 58, 314 + j * 38]);
  x.fillStyle = '#ffb060'; x.beginPath(); x.arc(698, 308, 11, 0, TAU); x.fill(); for (let i = 0; i < 30; i++) x.fillRect(84 + i * 30, 594, 16, -(6 + 34 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .4)))); x.shadowBlur = 0; x.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < 684; y += 4) x.fillRect(0, y, 1040, 2); });

/** A soft light on what lies behind it. It is drawn with the solid things, so that clear plastic in front lets it through. */
const spill = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, ...o });
const black = (o) => new THREE.MeshPhysicalMaterial({ color: '#0b0c0e', roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .6, ...o });
export const MAT = {
  // metals
  steel: metal('#bdbcbb', .3), satin: metal('#c8c7c6', .42, .8), grey: metal('#8e8d8c', .4, .8), slate: metal('#636466', .42, .7), dark: metal('#47484b', .5, .35), brass: metal('#d3b27c', .34, .8), gold: metal('#dcb87c', .3, .8), plate: metal('#83878a', .46, .35), zinc: metal('#c4c9cc', .32, .6), copper: metal('#a8694c', .38), coil: metal('#c98058', .3, .85), chrome: metal('#d9dcdf', .1),
  knurl: new THREE.MeshStandardMaterial({ color: '#b9bbbe', metalness: .9, roughness: .4, map: KNURL }), mesh: new THREE.MeshStandardMaterial({ color: '#d0d2d5', metalness: .75, roughness: .38, map: HOLES }),
  // thin clear plastic
  sheet: cast('#f4f7f8', .1, .2, .9), clear: cast('#d5d9db', .1, .3, .95), pipe: cast('#bcc1c6', .12, .4, .95), pane: cast('#ffffff', .03, .05, .6), frame: cast('#bfc6ca', .24, .6, .96),
  // dark, rubber, keys
  black: black(), glass: black({ color: '#060607' }), rubber: new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: .7 }), haze: new THREE.MeshStandardMaterial({ color: '#a4a6a7', roughness: .6, metalness: .3 }), keyL: new THREE.MeshStandardMaterial({ color: '#e2e2de', roughness: .5 }), keyD: new THREE.MeshStandardMaterial({ color: '#2b2d31', roughness: .5 }), lens: new THREE.MeshPhysicalMaterial({ color: '#8fa0b0', roughness: 0, transmission: .96, thickness: .3, ior: 1.5, attenuationColor: '#35414e', attenuationDistance: .5, clearcoat: 1, envMapIntensity: 1.5 }), orb: new THREE.MeshPhysicalMaterial({ color: '#20252c', roughness: .03, clearcoat: 1, envMapIntensity: 1.5 }), red: tint('#f2581a'),
  // lines that catch the light on cut edges
  lip: lit('#f6f9fa'), edge: lit('#8a9196'),
  // light
  lamp: spill(LAMP), amber: lit('#ffb765', 1.5), ember: lit('#ff4a26'), bulb: lit('#fffaf2', 1.5), ai: lit('#39b6ea', 1.15, { toneMapped: false }), crt: new THREE.MeshBasicMaterial({ map: CRT }),
  aiGlass: new THREE.MeshPhysicalMaterial({ color: '#7fd4f5', roughness: .12, clearcoat: 1, transparent: true, opacity: .45, depthWrite: false, emissive: '#1b8fc4', emissiveIntensity: .5 }), water: new THREE.MeshPhysicalMaterial({ color: '#4fcdb6', roughness: .1, clearcoat: 1, transparent: true, opacity: .72, depthWrite: false, emissive: '#2fae98', emissiveIntensity: .35 }),
  haloA: spill(SOFT, { color: '#ffb06a', opacity: .7 }), haloB: spill(SOFT, { color: '#58c9f5', opacity: .6 }), haloW: spill(SOFT, { color: '#ffe3c0', opacity: .85 }), haloG: spill(SOFT, { color: '#3cc9a4', opacity: .6 }),
  // the back wall of a bay
  warm: new THREE.MeshBasicMaterial({ map: canvas(128, 128, (x) => { const g = x.createRadialGradient(56, 86, 4, 60, 74, 96); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#fff3d6'); g.addColorStop(.6, '#f7c48c'); g.addColorStop(1, '#d99a66'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) }), wall: back('#fdfdfd', '#d3dadd'), dawn: back('#fffdf6', '#efccaa'), tank: back('#7fe6cb', '#1f8f7c'), mint: lit('#d6fff2', 1.1), works: back('#e6eaec', '#aab4b9'),
};
for (const k of PLASTIC) MAT[k] = plastic(k, PALETTES.clear[k]);
const touched = (c) => ({ you: tint(c), blush: blush(c), glow: lit(bright(c)), haloY: spill(SOFT, { color: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .15), opacity: .5 }) });
Object.assign(MAT, touched(HUES.orange[1]));
// every finish and every hue once more by itself, for a part that is painted differently from the rest
for (const [f, p] of Object.entries(PALETTES)) for (const k of PLASTIC) MAT[f + ':' + k] = plastic(k, p[k]);
for (const [h, [, c]] of Object.entries(HUES)) for (const [k, m] of Object.entries(touched(c))) MAT[h + ':' + k] = m;
for (const [k, m] of Object.entries(MAT)) m.name = k;
/** Which see-through part is drawn after which. */
export const ORDER = { haloA: 1, haloB: 1, haloW: 1, haloY: 1, haloG: 1, water: 2, pipe: 3, sheet: 4, pane: 5, frame: 6, clear: 6, aiGlass: 6, lamp: 2 };
export let tone = 'clear';
export function setPalette(k) { if (!PALETTES[k]) return; tone = k; for (const s of PLASTIC) dress(MAT[s], PALETTES[k][s]); }

/** What the glass and steel reflect: white boxes for light, dark flags that draw the edges. */
export function studio(R) {
  const s = new THREE.Scene(), panel = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#b9bcc0', side: 1 })));
  for (const p of [['#ffffff', 4.2, 16, 9, 0, 14, 5], ['#ffffff', 2.6, 5, 16, -15, 4, 8], ['#ffffff', 1.6, 3, 16, 16, 3, 6], ['#17181b', 1, 4, 22, -9, 0, 14], ['#17181b', 1, 3, 22, 10, 0, 14], ['#2a2c30', 1, 20, 5, 0, -5, 15], ['#6f7277', 1, 16, 7, 0, 3, 17], ['#ffffff', 2.4, 7, 2, -7, 7, 14], ['#ffffff', 1.1, 40, 30, 0, 4, -18], ['#ffffff', 1.6, 30, 30, 0, -14, 0]]) panel(...p);
  const g = new THREE.PMREMGenerator(R), t = g.fromScene(s, .012, .1, 100).texture; g.dispose(); return t;
}

// ---------- outlines: lists of [x, y] ----------
/** Rounds the corners of a polygon. A corner may carry its own radius as a third number. */
export const soft = (l, r = .1, n = 6) => l.flatMap((c, i) => { const N = l.length, a = l[(i + N - 1) % N], b = l[(i + 1) % N], la = Math.hypot(a[0] - c[0], a[1] - c[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]), k = Math.min(c[2] ?? r, la * .48, lb * .48), p = [mix(c[0], a[0], k / la), mix(c[1], a[1], k / la)], q = [mix(c[0], b[0], k / lb), mix(c[1], b[1], k / lb)]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, u = 1 - t; return [u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]; }); });
export const box = (w, h, r) => soft([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
export const move = (l, x, y) => l.map(([a, b]) => [a + x, b + y]);
// outlines that can be drawn again further in: f(0) is the edge, f(d) lies d inside it
export const rect = (w, h, r) => (d) => box(w - 2 * d, h - 2 * d, Math.max(.02, r - d * .7));
export const circle = (r, n = 120) => (d) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * (r - d), Math.sin((i / n) * TAU) * (r - d)]);
/** A window with a round top; the middle of its foot is 0, 0. */
export const arch = (w, h) => (d) => { const r = w / 2 - d, y = h - w / 2, o = soft([[-r, y], [-r, d], [r, d], [r, y]], Math.max(.03, .16 - d * .5)), a = Array.from({ length: 49 }, (_, i) => [Math.cos((i / 48) * Math.PI) * r, y + Math.sin((i / 48) * Math.PI) * r]); return [...o.slice(7, -7), ...a.slice(1, -1)]; };
export const pol = (r, a) => [Math.sin(a) * r, Math.cos(a) * r]; // clockwise from twelve
export const band = (r0, r1, a, b, n = 24) => [...Array.from({ length: n + 1 }, (_, i) => pol(r1, mix(a, b, i / n))), ...Array.from({ length: n + 1 }, (_, i) => pol(r0, mix(b, a, i / n)))].reverse();
export const teeth = (r, n, h, turn = 0) => { const o = [], q = TAU / n; for (let i = 0; i < n; i++) for (const [a, k] of [[-.3, -h / 2], [-.14, h / 2], [.14, h / 2], [.3, -h / 2]]) o.push(pol(r + k, turn + (i + a) * q)); return o.reverse(); };

// ---------- shapes ----------
export const path = (l) => new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y)));
/** A plate of any outline, its back at z = 0, with rounded edges and holes. */
export const slab = (pts, depth, bevel = .02, holes = []) => { const s = path(pts); for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 1 }); g.translate(0, 0, bevel); return g; };
/** A turned part about the y axis: every face its own, so that its edges stay crisp. Points are [radius, height], from the bottom outside to the top. */
export const turned = (pts, n = 64) => mergeGeometries(pts.slice(1).map((p, i) => new THREE.LatheGeometry([new THREE.Vector2(...pts[i]), new THREE.Vector2(...p)], n)));
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
/** The same, standing on a face: its axis points at you. */
export const facing = (pts, x = 0, y = 0, z = 0, n) => at(turned(pts, n), x, y, z, Math.PI / 2);
export const rod = (r, h, n = 24) => new THREE.CylinderGeometry(r, r, h, n), brick = (w, h, d) => new THREE.BoxGeometry(w, h, d), hoop = (r, w, n = 120) => new THREE.TorusGeometry(r, w, 8, n);
/** A round grip about the y axis, cut into small pyramids. */
export const diamond = (r, l, n = 64, rows = 8, h = .02) => { const P = [], v = (i, j) => { const k = (i + j) % 2 && j && j < rows ? h : 0, a = (i / n) * TAU; return [Math.sin(a) * (r - h + k), (j / rows - .5) * l, Math.cos(a) * (r - h + k)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); P.push(...((i + j) % 2 ? [a, b, c, a, c, d] : [a, b, d, b, c, d]).flat()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.computeVertexNormals(); return g; };
/** A thread or a spring about the y axis. */
export const helix = (r, l, turns, w, per = 20, sides = 6) => tube(Array.from({ length: turns * per + 1 }, (_, i) => { const a = (i / per) * TAU; return [Math.sin(a) * r, (i / (turns * per) - .5) * l, Math.cos(a) * r]; }), w, { n: turns * per, sides });
export const hex = (r, l) => new THREE.CylinderGeometry(r, r, l, 6);
export const tube = (pts, r, o = {}) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), !!o.closed, 'catmullrom', o.tight ?? .5); return new THREE.TubeGeometry(c, o.n || Math.min(900, Math.ceil(c.getLength() * (o.per || 16))), r, o.sides || 12, !!o.closed); };
/** Rounds the bends of a path in space. */
export const bend = (l, r, n = 8) => { const o = [l[0]]; for (let i = 1; i < l.length - 1; i++) { const a = V(...l[i - 1]), c = V(...l[i]), b = V(...l[i + 1]), s = a.sub(c).setLength(r).add(c), e = b.sub(c).setLength(r).add(c); for (let t = 0; t <= n; t++) { const v = t / n, w = 1 - v; o.push([0, 1, 2].map((k) => w * w * s.getComponent(k) + 2 * w * v * c.getComponent(k) + v * v * e.getComponent(k))); } } o.push(l.at(-1)); return o; };

// ---------- the builder a part is made with ----------
export class Build {
  constructor() { this.group = new THREE.Group(); this.bag = new Map(); this.kids = []; this.socks = []; }
  /** Adds shapes in one material. Shapes of one material become one mesh. */
  add(slot, ...L) { if (!MAT[slot]) throw new Error('No material ' + slot); for (let g of L) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); (this.bag.get(slot) || this.bag.set(slot, []).get(slot)).push(g); } return this; }
  /** A fine bright line along an outline. */
  line(slot, pts, z, r, closed = true) { return this.add(slot, tube(pts.map(([x, y]) => [x, y, z]), r, { closed, tight: .02, per: 20, sides: 6 })); }
  screw(x, y, z, r = .05, m = 'gold') { this.add(m, facing([[r, 0], [r, r * .5], [r * .85, r * .7], [r * .52, r * .7], [r * .48, r * .36], [0, r * .36]], x, y, z, 24)); return this.add('dark', at(new THREE.CylinderGeometry(r * .47, r * .47, .004, 6), x, y, z + r * .38, Math.PI / 2)); }
  screws(l, z, r, m) { for (const [x, y] of l) this.screw(x, y, z, r, m); return this; }
  /** Screws with a post under each, down to z0: what holds two clear sheets apart. */
  bolts(l, z, r, z0 = .02, m = 'gold') { for (const [x, y] of l) this.add(m, at(rod(r * .55, z - z0, 20), x, y, (z + z0) / 2, Math.PI / 2)); return this.screws(l, z, r, m); }
  /** The marks of a scale round 0, 0: n marks from angle a to b, every q-th one longer. */
  ticks(m, r, n, z, { a = 0, b = TAU, q = 5, l = .03, w = .008, out = 1 } = {}) { const N = b - a >= TAU ? n : n - 1; for (let i = 0; i < n; i++) { const t = a + ((b - a) * i) / N, k = i % q ? l : l * 1.8; this.add(m, brick(w, k, .004).rotateZ(-t).translate(...pol(r + (out * k) / 2, t), z)); } return this; }
  /** A flat picture that fills an outline. */
  fill(slot, pts, z) { const g = new THREE.ShapeGeometry(path(pts)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h); return this.add(slot, g.translate(0, 0, z)); }
  plane(slot, x, y, z, w, h, a = 0) { return this.add(slot, at(new THREE.PlaneGeometry(w, h), x, y, z, 0, 0, a)); }
  /** A piece that moves by itself. run(group, seconds) turns it. */
  moving(x, y, z, draw, run) { const b = new Build(); draw(b); const g = b.done(); if (run) g.userData.run = run; const hold = new THREE.Group(); hold.position.set(x, y, z); hold.add(g); this.kids.push(hold); return this; }
  /** Where another part can go: a point, the way it faces, and how large the mark is. */
  sock(id, p, n = [0, 0, 1], r = .3) { this.socks.push({ id, p, n, r, ref: Math.abs(n[1]) > .7 ? [0, 0, 1] : [0, 1, 0] }); return this; }
  done() { for (const [slot, L] of this.bag) { const o = new THREE.Mesh(mergeGeometries(L), MAT[slot]); o.userData.slot = slot; o.renderOrder = ORDER[slot] || 0; o.castShadow = !MAT[slot].transmission && slot !== 'lip' && !MAT[slot].transparent && !MAT[slot].isMeshBasicMaterial; o.receiveShadow = !MAT[slot].isMeshBasicMaterial; this.group.add(o); } this.bag.clear(); if (this.kids.length) this.group.add(...this.kids); return this.group; }
}
/** The light of a page: soft white, from the upper left. Returns the sun; aim(centre, radius) points it at a thing. */
export function room(R, scene, env = studio(R)) {
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; scene.environment = env; scene.environmentIntensity = .62;
  const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5; scene.add(sun, sun.target);
  sun.aim = (c, r) => { sun.target.position.copy(c); sun.position.copy(c).add(V(-r * .9, r * 1.5, r * 2.2)); Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .05, far: r * 6 }); sun.shadow.camera.updateProjectionMatrix(); }; return sun;
}
// clear plastic bends what is behind it, so the backdrop has to be in the scene and not only on the page
export const BACKDROPS = { light: ['#eef1f2', '#ccd3d6'], dark: ['#4a4f53', '#1d2023'] };
const drops = {};
export const backdrop = (k) => drops[k] ||= canvas(512, 512, (x) => { x.setTransform(1, 0, 0, .88, 0, 0); const g = x.createRadialGradient(230, 204, 0, 230, 204, 440); g.addColorStop(0, BACKDROPS[k][0]); g.addColorStop(1, BACKDROPS[k][1]); x.fillStyle = g; x.fillRect(0, 0, 512, 600); });
