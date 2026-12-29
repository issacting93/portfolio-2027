// The research recorder. Every x, y is a pixel in Zac's picture (1344 x 756); U() turns it into scene units, 100 px = 1.
// z is depth, towards the viewer. The words on the screens are HTML laid over the glass by app.js; everything else is here.
import * as THREE from 'three';
import { TAU, D, pol, mix, metal, group, mesh, many, round, turned, poly, circ, arcPts, bead, teeth } from '../kit.js';
import { pieces } from '../burst.js';
export const U = (x, y) => [(x - 672) / 100, (440 - y) / 100];
const P = (l) => l.map(([x, y]) => U(x, y)),
  px = (n) => n / 100;

// ---------- materials ----------
const steel = metal('#c9cbce', 0.3),
  satin = metal('#d6d7d9', 0.5),
  grey = metal('#8b8e94', 0.4),
  slate = metal('#5a5d65', 0.42),
  face = metal('#f4f5f6', 0.5, 'sun'),
  copper = metal('#a8694c', 0.4),
  brass = metal('#cdb48c', 0.3);
satin.metalness = 0.55;
grey.metalness = 0.8;
const black = new THREE.MeshPhysicalMaterial({ color: '#060607', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.55 }),
  rubber = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: 0.7 });
const acrylic = new THREE.MeshPhysicalMaterial({
  color: '#f3f5f7',
  roughness: 0.14,
  transmission: 1,
  thickness: 0.7,
  ior: 1.46,
  attenuationColor: '#e3e9ec',
  attenuationDistance: 5,
  envMapIntensity: 1.1,
});
const redRing = new THREE.MeshStandardMaterial({ color: '#c81824', roughness: 0.4 }),
  red = new THREE.MeshPhysicalMaterial({ color: '#d3161a', roughness: 0.32, clearcoat: 0.6, emissive: '#8a0406', emissiveIntensity: 0.35 });
export const amber = () => new THREE.MeshBasicMaterial({ color: '#ffab4a', toneMapped: false });
function ghost(color, f, rimA, glow = 0.5) {
  // a clear plate: faint on its face, bright along its cut edges
  const m = new THREE.MeshPhysicalMaterial({ color, transparent: true, depthWrite: false, roughness: 0.3, clearcoat: 0.5, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vNz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNz = abs(normal.z);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vNz;')
      .replace(
        '#include <opaque_fragment>',
        `float e = smoothstep(.02, .5, 1. - vNz); diffuseColor.a = mix(${f.toFixed(3)}, ${rimA.toFixed(3)}, e); outgoingLight += vec3(.8, .84, .9) * e * ${(glow * 0.35).toFixed(3)};\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `ghost${f}${rimA}${glow}`;
  return m;
}
const frost = ghost('#dfe2e5', 0.55, 0.9, 0.8);

// ---------- shapes ----------
function soft(l, r = 8, n = 7) {
  // a polygon with rounded corners; a corner may carry its own radius
  const o = [],
    N = l.length;
  l.forEach((c, i) => {
    const a = l[(i + N - 1) % N],
      b = l[(i + 1) % N],
      la = Math.hypot(a[0] - c[0], a[1] - c[1]),
      lb = Math.hypot(b[0] - c[0], b[1] - c[1]),
      k = Math.min(c[2] ?? r, la * 0.48, lb * 0.48),
      p = [mix(c[0], a[0], k / la), mix(c[1], a[1], k / la)],
      q = [mix(c[0], b[0], k / lb), mix(c[1], b[1], k / lb)];
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        u = 1 - t;
      o.push([u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]);
    }
  });
  return P(o);
}
const box = (a, b, c, d, r) =>
  soft(
    [
      [a, b],
      [c, b],
      [c, d],
      [a, d],
    ],
    r,
  );
const cut = (out, holes, depth, bevel = 0.02, seg = 3) => {
  const g = new THREE.ExtrudeGeometry(poly(out, holes), {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: seg,
    curveSegments: 1,
  });
  g.translate(0, 0, bevel);
  return g;
};
const rod = (r, l, n = 36) => new THREE.CylinderGeometry(px(r), px(r), px(l), n),
  at = (g, geo, mat, x, y, z) => mesh(geo, mat, g, ...U(x, y), z);
const canvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const fit = (g, [x0, y0, x1, y1]) => {
  const p = g.attributes.position,
    uv = g.attributes.uv,
    a = U(x0, y1),
    b = U(x1, y0);
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - a[0]) / (b[0] - a[0]), (p.getY(i) - a[1]) / (b[1] - a[1]));
  return g;
};
const SANS = '"Inter", "Helvetica Neue", Arial, sans-serif';
const label = (g, b, z, draw, k = 6) => {
  const m = mesh(
    fit(new THREE.ShapeGeometry(poly(box(...b, 0.1))), b),
    new THREE.MeshBasicMaterial({
      map: canvas((b[2] - b[0]) * k, (b[3] - b[1]) * k, (x) => {
        x.scale(k, k);
        x.translate(-b[0], -b[1]);
        x.textAlign = 'center';
        x.lineCap = 'round';
        draw(x);
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    g,
    0,
    0,
    z,
  );
  m.castShadow = m.receiveShadow = false;
  m.renderOrder = 20;
  return m;
};
const HEAD = turned(
    [
      [1, 0],
      [1, 0.42],
      [0.9, 0.56],
      [0.56, 0.56],
      [0.5, 0.3],
      [0, 0.3],
    ].reverse(),
    30,
  ),
  SOCKET = new THREE.CylinderGeometry(0.5, 0.5, 0.02, 6).rotateX(Math.PI / 2).translate(0, 0, 0.33);
const screws = (g, l) => {
  l = l.map(([x, y, z, r], i) => [...U(x, y), z, i * 1.3, px(r)]);
  many(HEAD, steel, g, l);
  many(SOCKET, black, g, l);
};
// knurled grips and the pierced microphone baskets
const tile = (n, f) => {
  const t = canvas(n, n, f);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const DIAMOND = tile(256, (x) => {
  x.fillStyle = '#777';
  x.fillRect(0, 0, 256, 256);
  x.lineWidth = 9;
  x.strokeStyle = '#000';
  for (let i = -8; i < 16; i++) {
    x.beginPath();
    x.moveTo(i * 32, 0);
    x.lineTo(i * 32 + 256, 256);
    x.moveTo(i * 32 + 256, 0);
    x.lineTo(i * 32, 256);
    x.stroke();
  }
});
const grip = (u, v) => {
  const t = DIAMOND.clone();
  t.repeat.set(u, v);
  return new THREE.MeshStandardMaterial({ color: '#a3a6aa', metalness: 0.9, roughness: 0.4, bumpMap: t, bumpScale: 9 });
};
const HOLES = tile(128, (x) => {
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#08080a';
  for (const [a, b] of [
    [32, 32],
    [96, 32],
    [0, 96],
    [64, 96],
    [128, 96],
  ]) {
    x.beginPath();
    x.arc(a, b, 21, 0, TAU);
    x.fill();
  }
});
const mesh2 = () => {
  const t = HOLES.clone();
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(20, 3);
  return new THREE.MeshStandardMaterial({ color: '#d0d2d5', map: t, metalness: 0.75, roughness: 0.38 });
};
const knurl = (g, r, l, u, x, y, z) => {
  at(g, rod(r, l, 72), grip(u, l / 22), x, y, z);
  for (const s of [-1, 1]) at(g, new THREE.CylinderGeometry(px(s < 0 ? r : r - 2), px(s < 0 ? r - 2 : r), px(1.8), 72), steel, x, y - s * (l / 2 + 0.9), z);
};

export const F = 0.5,
  GLASS = 0.43,
  KEYS = [
    ['audio', 624],
    ['data', 809],
    ['synthesis', 994],
  ],
  KW = 172;
export function build() {
  const root = new THREE.Group(),
    shell = group(root),
    glass = group(root),
    keys = group(root),
    board = group(root),
    B = -0.36;
  // ---------- the acrylic case ----------
  const out = soft([
    [213, 236, 10],
    [251, 186, 14],
    [388, 186, 16],
    [401, 199, 10],
    [401, 246, 10],
    [414, 258, 10],
    [828, 258],
    [1108, 258, 14],
    [1125, 276, 16],
    [1125, 562, 8],
    [1140, 588, 8],
    [1140, 664, 10],
    [1118, 686, 12],
    [986, 686, 10],
    [948, 657, 8],
    [396, 657, 8],
    [358, 687, 10],
    [232, 687, 12],
    [209, 664, 10],
    [209, 612, 8],
    [226, 588, 8],
    [226, 512, 8],
    [213, 494, 8],
  ]);
  const win = box(247, 284, 1092, 630, 12);
  mesh(cut(out, [win], F - B, 0.08, 5), acrylic, shell, 0, 0, B);
  const inner = soft([
    [224, 240, 8],
    [256, 197, 12],
    [380, 197, 12],
    [391, 207, 8],
    [391, 252, 10],
    [406, 268, 8],
    [1100, 268, 12],
    [1114, 283, 12],
    [1114, 566, 8],
    [1129, 592, 8],
    [1129, 660, 8],
    [1113, 675, 10],
    [990, 675, 8],
    [952, 646, 8],
    [392, 646, 8],
    [354, 676, 8],
    [237, 676, 10],
    [220, 659, 8],
    [220, 615, 8],
    [237, 591, 8],
    [237, 508, 8],
    [224, 490, 8],
  ]);
  mesh(cut(inner, [win], 0.05, 0.022, 3), ghost('#ffffff', 0.05, 0.55, 1.1), shell, 0, 0, F - 0.012).renderOrder = 12;
  const wire = (l, z, r, c) => {
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          l.map(([x, y]) => new THREE.Vector3(x, y, z)),
          true,
          'catmullrom',
          0.02,
        ),
        l.length * 4,
        r,
        6,
        true,
      ),
      new THREE.MeshBasicMaterial({ color: c, toneMapped: false }),
      shell,
    ).castShadow = false;
  };
  wire(
    out.map(([x, y]) => [x * 0.996, y * 0.994]),
    B + 0.05,
    0.012,
    '#9aa1a7',
  );
  wire(inner, 0.1, 0.007, '#bcc2c7');
  wire(
    inner.map(([x, y]) => [x * 0.993, y * 0.985]),
    -0.12,
    0.006,
    '#bcc2c7',
  );
  mesh(cut(box(244, 281, 1095, 633, 14), [win], 0.5, 0.03), ghost('#aeb4ba', 0.5, 0.8, 0.5), shell, 0, 0, -0.1).renderOrder = 4;
  screws(shell, [
    [411, 279, F - 0.02, 6.5],
    [848, 278, F, 9.5],
    [1101, 278, F, 9.5],
    [252, 646, F, 11],
    [271, 654, F - 0.02, 5.5],
    [335, 651, F - 0.02, 6],
    [405, 639, F - 0.02, 6.5],
    [935, 638, F - 0.02, 6.5],
    [997, 650, F - 0.02, 6],
    [1065, 653, F - 0.02, 6],
    [1106, 600, F - 0.02, 6],
  ]);
  mesh(
    cut(
      soft(
        [
          [1068, 641, 3],
          [1100, 614, 5],
          [1105, 635, 4],
          [1098, 645, 4],
        ],
        4,
      ),
      [],
      0.1,
      0.025,
    ),
    frost,
    shell,
    0,
    0,
    F - 0.04,
  );
  for (const x of [240, 1097])
    many(
      new THREE.BoxGeometry(0.12, 0.012, 0.03),
      grey,
      shell,
      Array.from({ length: x < 672 ? 14 : 24 }, (_, i) => [...U(x, (x < 672 ? 518 : 448) + i * 4), F - 0.08]),
    );
  // clamp on the right
  mesh(cut(box(1093, 327, 1110, 432, 2.5), [], 0.3, 0.02, 4), satin, shell, 0, 0, 0.33);
  mesh(cut(box(1111, 327, 1125.5, 432, 2.5), [], 0.26, 0.02, 4), satin, shell, 0, 0, 0.32);
  screws(shell, [
    [1102, 343, 0.62, 4],
    [1102, 418, 0.62, 4],
  ]);
  label(shell, [500, 638, 844, 656], F + 0.012, (x) => {
    x.font = `500 11px ${SANS}`;
    x.fillStyle = '#6a6e74';
    x.letterSpacing = '.2px';
    x.fillText('MOD-UNIT // HCI FIELD RECORDING // LOT 210201-02-05112', 672, 650.5);
  });
  // ---------- Index plate ----------
  const plate = group(shell),
    pl = soft([
      [246, 224, 7],
      [266, 203, 7],
      [376, 203, 8],
      [383, 210, 6],
      [383, 250, 7],
      [365, 267, 7],
      [253, 267, 8],
      [246, 260, 6],
    ]);
  mesh(
    cut(pl, [], 0.2, 0.035, 4),
    new THREE.MeshPhysicalMaterial({ color: '#f4f4f4', roughness: 0.35, clearcoat: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 }),
    plate,
    0,
    0,
    F - 0.1,
  );
  const rim = mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        pl.map(([x, y]) => new THREE.Vector3(x, y, F + 0.07)),
        true,
        'catmullrom',
        0.02,
      ),
      300,
      0.014,
      8,
      true,
    ),
    new THREE.MeshBasicMaterial({ color: '#ffb766', toneMapped: false }),
    plate,
  );
  rim.castShadow = false;
  label(plate, [256, 212, 372, 260], F + 0.108, (x) => {
    x.font = '500 25px "Space Grotesk", sans-serif';
    x.fillStyle = '#17181b';
    x.fillText('INDEX', 312, 245);
  });
  at(shell, rod(9, 26), brass, 296, 279, 0.1);
  at(shell, rod(13, 6), steel, 296, 271, 0.1);
  // ---------- along the top ----------
  const top = group(shell),
    Z = 0.08;
  at(top, rod(14, 5), steel, 774, 257, Z);
  at(top, rod(18, 9), satin, 774, 265, Z);
  at(top, rod(11, 16), grey, 774, 278, Z);
  const lever = group(shell, ...U(774, 256), Z);
  mesh(new THREE.CylinderGeometry(px(5.5), px(3.6), px(26), 24).translate(0, px(13), 0), steel, lever);
  mesh(new THREE.SphereGeometry(px(5.5), 24, 12), steel, lever, 0, px(26), 0);
  lever.rotation.z = -0.22;
  // handle and the two microphones
  const V = (x, y, z) => new THREE.Vector3(...U(x, y), z);
  for (const [z, d, m] of [
    [0.2, 0, satin],
    [-0.2, 6, grey],
  ]) {
    const c = new THREE.CurvePath(),
      a = 842 + d,
      b = 1094 - d,
      r = 26,
      y = 199;
    c.add(new THREE.LineCurve3(V(a, 268, z), V(a, y + r, z)));
    c.add(new THREE.QuadraticBezierCurve3(V(a, y + r, z), V(a, y, z), V(a + r, y, z)));
    c.add(new THREE.LineCurve3(V(a + r, y, z), V(b - r, y, z)));
    c.add(new THREE.QuadraticBezierCurve3(V(b - r, y, z), V(b, y, z), V(b, y + r, z)));
    c.add(new THREE.LineCurve3(V(b, y + r, z), V(b, 268, z)));
    mesh(new THREE.TubeGeometry(c, 160, px(7), 20), m, shell);
  }
  const mics = [908, 1029].map((x, i) => {
    const g = group(shell),
      z = 0.02;
    at(g, rod(30, 18, 64), satin, x, 207, z);
    at(g, new THREE.CylinderGeometry(px(23), px(30), px(4), 64), steel, x, 196, z);
    at(g, rod(25, 10, 64), grey, x, 189, z);
    at(g, rod(28.5, 26, 64), mesh2(), x, 229, z);
    at(g, rod(30, 4, 64), steel, x, 243, z);
    at(g, rod(29.6, 3, 64), redRing, x, 247, z);
    at(g, rod(30, 9, 64), satin, x, 253, z);
    label(g, [x - 10, 198, x + 10, 216], z + 0.306, (c) => {
      c.font = `600 11px ${SANS}`;
      c.fillStyle = '#3c3f45';
      c.fillText('LR'[i], x, 211);
    });
    return g;
  });
  knurl(shell, 10, 14, 5, 1077, 247, -0.12);
  mesh(
    cut(box(866, 263, 1084, 283, 3), [], 0.3, 0.025),
    new THREE.MeshPhysicalMaterial({ color: '#d5d8dc', roughness: 0.5, metalness: 0.25 }),
    shell,
    0,
    0,
    0.16,
  );
  label(shell, [890, 264, 1050, 284], 0.472 + 0.05, (x) => {
    x.strokeStyle = '#e8932f';
    x.lineWidth = 1.2;
    for (const a of [911, 1033]) {
      x.beginPath();
      x.moveTo(a, 268);
      x.lineTo(a, 278);
      x.moveTo(a - 3.5, 274.5);
      x.lineTo(a, 278);
      x.lineTo(a + 3.5, 274.5);
      x.stroke();
    }
  });
  // gain knobs on the left, turning about a level axis
  const gains = [337, 444].map((y) => {
    const g = group(shell, ...U(213, y), 0.06);
    g.rotation.z = Math.PI / 2;
    mesh(rod(29, 22, 80), grip(12, 1), g);
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(px(s > 0 ? 26 : 29), px(s > 0 ? 29 : 26), px(3), 80), steel, g, 0, s * px(12.5), 0);
    for (const [r, l, x, m] of [
      [15, 8, 17, satin],
      [21, 4, 22, steel],
      [13, 16, 31, satin],
    ])
      mesh(rod(r, l), m, g, 0, -px(x), 0);
    return g;
  });

  // ---------- screens ----------
  mesh(cut(box(253, 290, 525, 512, 7), [], 0.2, 0.02, 4), black, glass, 0, 0, GLASS - 0.2);
  mesh(cut(box(534, 290, 1087, 581, 9), [], 0.2, 0.02, 4), black, glass, 0, 0, GLASS - 0.2);
  const pad = mesh(
    cut(box(275, 305, 507, 424, 5), [], 0.012, 0.003),
    new THREE.MeshPhysicalMaterial({ color: '#191a1e', roughness: 0.4, clearcoat: 0.6 }),
    glass,
    0,
    0,
    GLASS,
  );
  pad.receiveShadow = false;
  const sheen = mesh(
    new THREE.ShapeGeometry(
      poly(
        P([
          [434, 292],
          [522, 292],
          [522, 510],
          [312, 510],
        ]),
      ),
    ),
    new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.055, depthWrite: false, toneMapped: false }),
    glass,
    0,
    0,
    GLASS + 0.014,
  );
  sheen.castShadow = sheen.receiveShadow = false;
  sheen.renderOrder = 21;
  // jog dial
  const bed = group(glass, ...U(391, 510), GLASS);
  mesh(cut(circ(px(69), 120), [], 0.06, 0.02), rubber, bed);
  mesh(bead(px(67), 0.012), slate, bed, 0, 0, 0.06);
  const jog = group(bed, 0, 0, 0.06);
  mesh(
    turned(
      [
        [px(62), 0],
        [px(62), 0.26],
        [px(58), 0.32],
        [0, 0.32],
      ].reverse(),
      120,
    ),
    satin,
    jog,
  ).castShadow = false;
  mesh(cut(teeth(px(56), 96, 0.055), [circ(px(47), 120)], 0.05, 0.008, 1), steel, jog, 0, 0, 0.3);
  mesh(cut(circ(px(47), 120), [], 0.06, 0.02, 4), face, jog, 0, 0, 0.3);
  mesh(cut(circ(px(18.6), 80), [circ(px(17.8), 80)], 0.01, 0.001), slate, jog, 0, 0, 0.357);
  mesh(new THREE.CylinderGeometry(px(2.2), px(2.2), 0.01, 24).rotateX(Math.PI / 2), slate, jog, 0, px(38), 0.362);
  const tick = mesh(
    new THREE.BoxGeometry(px(1.6), px(9), 0.004),
    new THREE.MeshBasicMaterial({ color: '#d9872b', toneMapped: false }),
    glass,
    ...U(391, 436.5),
    GLASS + 0.004,
  );
  tick.castShadow = false;
  const rec = group(glass, ...U(482, 467), GLASS);
  mesh(cut(circ(px(20.5), 72), [], 0.04, 0.015), slate, rec);
  const button = group(rec);
  mesh(
    turned(
      [
        [px(17), 0],
        [px(17), 0.1],
        [px(15), 0.125],
        [0, 0.13],
      ].reverse(),
      72,
    ),
    red,
    button,
  );

  // ---------- the board, seen through smoked plastic ----------
  const W = [247, 284, 1092, 630];
  mesh(
    fit(cut(win, [], 0.1, 0.01), W),
    new THREE.MeshPhysicalMaterial({
      map: canvas(845 * 2, 346 * 2, (x) => {
        x.scale(2, 2);
        x.translate(-247, -284);
        const g = x.createLinearGradient(0, 510, 0, 630);
        g.addColorStop(0, '#77797e');
        g.addColorStop(0.55, '#85878c');
        g.addColorStop(1, '#a2a4a8');
        x.fillStyle = g;
        x.fillRect(247, 284, 845, 346);
        x.filter = 'blur(1.1px)';
        const r = (a, b, w, h, c) => {
          x.fillStyle = c;
          x.fillRect(a, b, w, h);
        };
        r(478, 540, 30, 25, '#24262b');
        for (let i = 0; i < 5; i++) {
          r(481 + i * 5.4, 531, 3, 8, '#a5a8ae');
          r(481 + i * 5.4, 566, 3, 8, '#a5a8ae');
        }
        for (let i = 0; i < 4; i++) r(511, 544 + i * 5, 5, 2.4, '#8d9097');
        for (const [a, b] of [
          [318, 572],
          [330, 572],
          [342, 572],
          [436, 574],
          [446, 574],
          [456, 574],
          [462, 540],
          [462, 552],
          [462, 526],
          [316, 526],
          [316, 540],
        ]) {
          r(a, b, 7, 9, '#34363c');
          r(a, b, 7, 2.2, '#b9a789');
          r(a, b + 7, 7, 2.2, '#b9a789');
        }
        x.strokeStyle = '#7c8088';
        x.lineWidth = 1;
        for (const l of [
          [
            [300, 584],
            [500, 584],
            [512, 596],
            [512, 620],
          ],
          [
            [330, 520],
            [330, 566],
          ],
          [
            [508, 552],
            [524, 552],
            [524, 626],
          ],
          [
            [262, 610],
            [262, 626],
            [1080, 626],
          ],
        ]) {
          x.beginPath();
          l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b));
          x.stroke();
        }
        for (const [a, b] of [
          [269, 616],
          [519, 523],
          [832, 615],
          [519, 598],
        ]) {
          x.fillStyle = '#b6a88f';
          x.beginPath();
          x.arc(a, b, 5, 0, TAU);
          x.fill();
          x.fillStyle = '#4a4c52';
          x.beginPath();
          x.arc(a, b, 2.4, 0, TAU);
          x.fill();
        }
      }),
      roughness: 0.55,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    }),
    board,
    0,
    0,
    0.02,
  ).receiveShadow = false;
  mesh(cut(box(250, 287, 1089, 627, 12), [], 0.1, 0.02), satin, board, 0, 0, -0.2);
  const coil = group(board);
  for (let i = 0; i < 13; i++) at(coil, new THREE.TorusGeometry(px(9), px(1.5), 8, 32).rotateX(Math.PI / 2), copper, 288, 538 + i * 2.6, 0.2);
  for (const y of [532, 574]) at(coil, rod(14, 5), frost, 288, y, 0.2);
  {
    const g = group(glass, ...U(391, 510), 0.2);
    for (const s of [-1, 1]) {
      const m = mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            arcPts(0.7, 0.7, 100 * D, 133 * D, 20)
              .slice(0, 21)
              .map(([x, y]) => new THREE.Vector3(s * x, y, 0.2)),
          ),
          24,
          0.006,
          6,
        ),
        new THREE.MeshBasicMaterial({ color: '#e8932f', toneMapped: false }),
        g,
      );
      m.castShadow = false;
    }
  }

  // ---------- keys and their lamps ----------
  const cap = new THREE.MeshPhysicalMaterial({ color: '#e4e5e7', roughness: 0.42, metalness: 0.3, clearcoat: 0.3 }),
    K = {},
    L = {};
  for (const [name, x] of KEYS) {
    mesh(cut(box(x - KW / 2 - 2, 590, x + KW / 2 + 2, 614, 5), [], 0.16, 0.02), grey, keys, 0, 0, 0.12);
    const g = group(keys);
    K[name] = g;
    mesh(cut(box(x - KW / 2, 591.5, x + KW / 2, 612.5, 4), [], 0.2, 0.03, 4), cap, g, 0, 0, 0.2).receiveShadow = false;
    label(
      g,
      [x - 50, 592, x + 50, 612],
      0.404,
      (c) => {
        c.font = `500 11.8px ${SANS}`;
        c.fillStyle = '#2b2d31';
        c.fillText(name.toUpperCase(), x, 606.2);
      },
      8,
    );
    {
      const m = new THREE.MeshBasicMaterial({ color: '#75787f', toneMapped: false }),
        l = mesh(cut(box(x - 10, 618, x + 10, 621.5, 1.7), [], 0.03, 0.006), m, keys, 0, 0, 0.13);
      l.castShadow = false;
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: SOFT, color: '#ff8a20', opacity: 0, transparent: true, depthWrite: false, toneMapped: false }),
      );
      s.scale.set(0.46, 0.19, 1);
      s.position.set(...U(x, 619.7), 0.2);
      keys.add(s);
      L[name] = { m, s };
    }
  }
  // each microphone, knob and key stays whole when the device comes apart
  const flying = pieces(root, {
    whole: [plate, lever, jog, rec, coil, top, ...gains, ...mics, ...Object.values(K)],
    wide: 2.6,
    xs: [-2.4, -0.6, 1.2, 2.8],
    ys: [-1.2, 0.4],
  });
  return { root, flying, shell, glass, keys, board, jog, button, rec, plate, lever, gains, mics, K, L };
}
const SOFT = canvas(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.25, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
});
