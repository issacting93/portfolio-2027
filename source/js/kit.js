// The shared parts kit: every brass device is assembled from what is in this file.
// Angles run clockwise from twelve, in radians. Lengths are in the same unit everywhere; a device is about 6 units across.
import * as THREE from 'three';
export const TAU = Math.PI * 2,
  D = Math.PI / 180;
export const pol = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
export const mix = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  ease = (t) => (t = clamp(t)) * t * (3 - 2 * t);

// ---------- metals and enamel ----------
const NOISE = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`;
const FINISH = {
  satin: 'fin = .95 + .1 * vn(vec2(vO.x * 5., vO.y * 160.));',
  sun: 'float th = atan(vD.y, vD.x), ph = .75 + cameraPosition.x / cameraPosition.z * 2.5; fin = .74 + .62 * pow(abs(cos(th - ph)), 4.) + .05 * vn(vec2(th * 60., 1.));', // watch-dial sunray: two bright wedges that swing as you look round
  stripe: 'float u = fract((vO.x * .8 + vO.y * .6) * 6.); fin = .76 + .42 * smoothstep(0., 1., u);', // Geneva stripes
  aged: 'float n = vn(vO.xy * 3.4) * .6 + vn(vO.xy * 11.) * .28 + vn(vO.xy * 34.) * .12; fin = mix(.6, 1.1, smoothstep(.28, .62, n)) * (.94 + .12 * vn(vO.xy * 90.));', // old bronze, dark where it was never rubbed
  perl: 'vec2 c = vO.xy * 5.5; vec2 k = c - vec2(mod(floor(c.y), 2.) * .5, 0.); vec2 g = fract(k) - .5; float th = atan(g.y, g.x); fin = .7 + .5 * pow(abs(cos(th - .8)), 2.) * smoothstep(.62, .3, length(g));', // spotted graining
};
export function metal(color, rough, finish = 'satin') {
  const m = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, shadowSide: THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec2 vD; varying float vF;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vO = position; vF = abs(normal.z);
#ifdef USE_INSTANCING
vD = (modelMatrix * instanceMatrix * vec4(position, 0.)).xy;
#else
vD = (modelMatrix * vec4(position, 0.)).xy;
#endif`,
    );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec2 vD; varying float vF;\n' + NOISE)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat fin = 1.; ${FINISH[finish]} diffuseColor.rgb *= mix(1., fin, ${finish === 'aged' ? '1.' : 'smoothstep(.9, .99, vF)'});`,
      );
  };
  m.customProgramCacheKey = () => 'brass-' + finish;
  return m;
}
export const M = {
  brass: metal('#d2a75c', 0.27, 'sun'),
  pale: metal('#ecd09a', 0.2),
  cast: metal('#bd945a', 0.29),
  bronze: metal('#80593a', 0.38, 'sun'),
  plate: metal('#a47c48', 0.36, 'stripe'),
  aged: metal('#b08c5c', 0.34, 'aged'),
  copper: metal('#8d5a3c', 0.32, 'sun'),
  slate: metal('#565660', 0.36),
  back: metal('#5e4a38', 0.42, 'perl'),
  dark: metal('#2c2725', 0.42),
  blue: metal('#27477f', 0.2),
  steel: metal('#b9bcc0', 0.22),
  ruby: new THREE.MeshPhysicalMaterial({ color: '#8d0f22', roughness: 0.08, clearcoat: 1, emissive: '#5a0512', emissiveIntensity: 0.5 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 1, depthWrite: false }),
  enamelEdge: new THREE.MeshPhysicalMaterial({ color: '#e6dac3', roughness: 0.3, clearcoat: 0.6 }),
};
// clear face-on, bright at the edge, the way blown glass reads
export const glass = (o) => {
  const m = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.6,
    iridescenceIOR: 1.35,
    envMapIntensity: 1.2,
    emissive: '#1c6a62',
    emissiveIntensity: 0.35,
    ...o,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); diffuseColor.a = mix(diffuseColor.a, max(diffuseColor.a, .8), fr); outgoingLight += vec3(.25, .62, .56) * fr * .45;\n#include <opaque_fragment>',
    );
  };
  m.customProgramCacheKey = () => 'blown';
  return m;
};
export const INK = '#231c1a',
  FACE = 'Federo';

// ---------- flat parts: cut from sheet, with a bevelled edge ----------
const P2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, y));
export const poly = (pts, holes = []) => {
  const s = new THREE.Shape(P2(pts));
  for (const h of holes) s.holes.push(new THREE.Path(P2(h)));
  return s;
};
export function extrude(shape, depth, bevel = 0.015) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.translate(0, 0, bevel);
  return g; // back face at z = 0
}
export const circ = (r, n = 96, x = 0, y = 0) =>
  Array.from({ length: n }, (_, i) => {
    const p = pol(r, (i / n) * TAU);
    return [p[0] + x, p[1] + y];
  });
export const ring = (r0, r1, depth, bevel = 0.015) => extrude(poly(circ(r1, 160), r0 ? [circ(r0, 160)] : []), depth, bevel);
export const arcPts = (r0, r1, a0, a1, n = 48) => {
  const o = [],
    i = [];
  for (let k = 0; k <= n; k++) {
    const a = mix(a0, a1, k / n);
    o.push(pol(r1, a));
    i.push(pol(r0, a));
  }
  return [...o, ...i.reverse()];
};
export const arc = (r0, r1, a0, a1, depth, bevel = 0.015) => extrude(poly(arcPts(r0, r1, a0, a1)), depth, bevel);
// a drawn bead or wire ring
export const bead = (r, w, n = 160) => new THREE.TorusGeometry(r, w, 10, n);

// tooth 0 is centred on twelve. kind: 'gear' or 'escape' (the raked teeth of an escape wheel)
export function teeth(r, n, h, kind = 'gear') {
  const p = [],
    T =
      kind === 'gear'
        ? [
            [-0.27, -0.5],
            [-0.15, 0.4],
            [-0.09, 0.5],
            [0.09, 0.5],
            [0.15, 0.4],
            [0.27, -0.5],
          ]
        : [
            [-0.3, -0.5],
            [0.06, 0.5],
            [0.14, 0.5],
            [0.08, -0.2],
            [0.16, -0.5],
          ];
  for (let i = 0; i < n; i++) for (const [f, k] of T) p.push(pol(r + k * h, ((i + f) / n) * TAU));
  return p;
}
// a wheel with open spokes. style: 'arm' straight, 'curve' swept, 'loop' round openings
export function wheel(n, mod, depth = 0.08, { style = 'arm', spokes = 5, rim = 0.8, hub = 0.24, kind = 'gear', tall = 1 } = {}) {
  const r = (n * mod) / 2,
    h = mod * 2 * tall,
    holes = [circ(r * 0.06, 20)],
    a = r * rim - h * 0.3,
    b = r * hub;
  for (let i = 0; i < spokes; i++) {
    const c = (i / spokes) * TAU,
      w = TAU / spokes / 2,
      q = [],
      K = 14;
    if (style === 'loop') {
      const m = (a + b) / 2,
        R = Math.min((a - b) / 2, m * Math.sin(w) * 0.84);
      holes.push(circ(R, 32, ...pol(m, c)));
      continue;
    }
    const g = r * 0.045,
      s = style === 'curve' ? 0.75 : 0;
    const side = (sg, R) => {
      const t = (R - b) / (a - b);
      return c + sg * (w - g / R) + s * (t * t - 0.4) * 0.9;
    };
    for (let k = 0; k <= K; k++) q.push(pol(a, mix(side(-1, a), side(1, a), k / K)));
    for (let k = 1; k < K; k++) {
      const R = mix(a, b, k / K);
      q.push(pol(R, side(1, R)));
    }
    for (let k = 0; k <= K; k++) q.push(pol(b, mix(side(1, b), side(-1, b), k / K)));
    for (let k = 1; k < K; k++) {
      const R = mix(b, a, k / K);
      q.push(pol(R, side(-1, R)));
    }
    holes.push(q);
  }
  const g = extrude(poly(teeth(r, n, h, kind), holes), depth, Math.min(0.012, mod * 0.15));
  g.userData = { n, r };
  return g;
}
export const gearRing = (r0, n, mod, depth) => extrude(poly(teeth((n * mod) / 2, n, mod * 2), [circ(r0, 160)]), depth, Math.min(0.012, mod * 0.15));
// the angle a wheel must stand at to mesh with a neighbour that stands at angle a, in direction dir from it
export const follow = (a, nA, nB, dir) => dir + Math.PI - TAU / 2 / nB + ((dir - a) * nA) / nB;

// ---------- cast parts: a silhouette given as a distance function, swelled into relief ----------
export const sd = {
  circle: (x, y, r) => (p, q) => Math.hypot(p - x, q - y) - r,
  ring: (x, y, R, w) => (p, q) => Math.abs(Math.hypot(p - x, q - y) - R) - w,
  bar: (ax, ay, bx, by, ra, rb = ra) => {
    const dx = bx - ax,
      dy = by - ay,
      L = dx * dx + dy * dy;
    return (p, q) => {
      const t = clamp(((p - ax) * dx + (q - ay) * dy) / L);
      return Math.hypot(p - ax - dx * t, q - ay - dy * t) - mix(ra, rb, t);
    };
  },
  arc: (R, w0, w1, a0, a1, x = 0, y = 0) => {
    const N = 28,
      s = [];
    for (let i = 0; i < N; i++) {
      const t = i / N,
        u = (i + 1) / N,
        A = pol(R, mix(a0, a1, t)),
        B = pol(R, mix(a0, a1, u));
      s.push(sd.bar(A[0] + x, A[1] + y, B[0] + x, B[1] + y, mix(w0, w1, t), mix(w0, w1, u)));
    }
    return (p, q) => {
      let m = 9;
      for (const f of s) m = Math.min(m, f(p, q));
      return m;
    };
  },
  // a stem through points [x, y, half-width], smoothed
  stem: (pts, N = 40) => {
    const c = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(...p)),
        false,
        'centripetal',
      ).getPoints(N),
      s = [];
    for (let i = 0; i < N; i++) s.push(sd.bar(c[i].x, c[i].y, c[i + 1].x, c[i + 1].y, Math.max(0.001, c[i].z), Math.max(0.001, c[i + 1].z)));
    const f = (p, q) => {
        let m = 9;
        for (const f of s) m = Math.min(m, f(p, q));
        return m;
      },
      o = c.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(c.length);
    f.near = [o.x, o.y, Math.max(...c.map((v) => Math.hypot(v.x - o.x, v.y - o.y) + v.z))];
    return f;
  },
  join:
    (k, ...f) =>
    (p, q) => {
      let a = f[0](p, q);
      for (let i = 1; i < f.length; i++) {
        const e = f[i].near;
        if (e && Math.hypot(p - e[0], q - e[1]) - e[2] > a + k) continue;
        const b = f[i](p, q),
          h = Math.max(k - Math.abs(a - b), 0) / k;
        a = Math.min(a, b) - (h * h * k) / 4;
      }
      return a;
    },
  cut:
    (f, ...g) =>
    (p, q) => {
      let a = f(p, q);
      for (const h of g) a = Math.max(a, -h(p, q));
      return a;
    },
  // exact near the outline; anything further off than G is only reported as G away, which is all a casting needs
  poly: (pts, G) => sd.region([pts], G),
  // several loops at once, filled by the even-odd rule
  region: (rings, G = 0.16) => {
    const S = rings.flatMap((pts) =>
        pts.map((a, i) => {
          const b = pts[(i + 1) % pts.length],
            dx = b[0] - a[0],
            dy = b[1] - a[1];
          return [a[0], a[1], dx, dy, dx * dx + dy * dy || 1];
        }),
      ),
      near = new Map(),
      rows = new Map(),
      K = (i, j) => i * 4096 + j,
      put = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
    for (const s of S) {
      const x0 = Math.floor((Math.min(s[0], s[0] + s[2]) - G) / G),
        x1 = Math.floor((Math.max(s[0], s[0] + s[2]) + G) / G),
        y0 = Math.floor((Math.min(s[1], s[1] + s[3]) - G) / G),
        y1 = Math.floor((Math.max(s[1], s[1] + s[3]) + G) / G);
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) put(near, K(i, j), s);
      for (let j = Math.floor(Math.min(s[1], s[1] + s[3]) / G); j <= Math.floor(Math.max(s[1], s[1] + s[3]) / G); j++) put(rows, j, s);
    }
    return (p, q) => {
      let m = G * G,
        inside = false;
      const a = near.get(K(Math.floor(p / G), Math.floor(q / G))),
        b = rows.get(Math.floor(q / G));
      if (a)
        for (const s of a) {
          const t = clamp(((p - s[0]) * s[2] + (q - s[1]) * s[3]) / s[4]);
          m = Math.min(m, (p - s[0] - s[2] * t) ** 2 + (q - s[1] - s[3] * t) ** 2);
        }
      if (b) for (const s of b) if (s[1] > q !== s[1] + s[3] > q && p < (s[2] * (q - s[1])) / s[3] + s[0]) inside = !inside;
      return inside ? -Math.sqrt(m) : Math.sqrt(m);
    };
  },
  grow: (f, d) => (p, q) => f(p, q) - d,
  // a worn edge: the outline wanders in and out a little, as if chased by hand
  worn: (f, amt, scale = 6) => {
    const h = (i, j) => {
        const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
        return s - Math.floor(s);
      },
      n = (x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y),
          u = ease(x - i),
          v = ease(y - j);
        return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v);
      };
    return (p, q) => {
      const d = f(p, q);
      return Math.abs(d) > 0.3 ? d : d + amt * ((n(p * scale, q * scale) - 0.5) * 2 + (n(p * scale * 2.7, q * scale * 2.7) - 0.5));
    };
  },
  shell: (f, w) => (p, q) => {
    const d = f(p, q);
    return Math.max(d, -d - w);
  }, // keep only a border w wide
  spin: (f, n) => (p, q) => {
    const w = TAU / n,
      a = Math.atan2(p, q),
      b = a - Math.round(a / w) * w,
      r = Math.hypot(p, q);
    return f(r * Math.sin(b), r * Math.cos(b));
  },
};
// f: distance (negative inside); box: [x0, y0, x1, y1]; n: cells across. h = relief height, w = how far in from the edge it rises, wall = straight edge below it
export function cast(f, [x0, y0, x1, y1], n = 160, { h = 0.08, w = 0.08, wall = 0.05, round = true } = {}) {
  const s = (x1 - x0) / n,
    m = Math.ceil((y1 - y0) / s),
    W = n + 1,
    d = new Float32Array(W * (m + 1));
  const B = 6,
    far = B * s; // judge the grid in blocks first: one that is well outside, or well inside the flat top, needs no more than its centre
  for (let J = 0; J <= m; J += B)
    for (let I = 0; I <= n; I += B) {
      const c = -f(x0 + (I + B / 2) * s, y0 + (J + B / 2) * s),
        skip = c < -far * 1.2 || c > w + far * 1.2;
      for (let j = J; j < J + B && j <= m; j++) for (let i = I; i < I + B && i <= n; i++) d[j * W + i] = skip ? c : -f(x0 + i * s, y0 + j * s) || 1e-6;
    }
  const at = (i, j) => d[clamp(j, 0, m) * W + clamp(i, 0, n)],
    pos = [],
    nor = [];
  const V = (i, j) => {
    const e = at(i, j),
      t = Math.min(e / w, 1),
      H = round ? h * Math.sqrt(1 - (1 - t) ** 2) : h * t,
      k = t >= 1 ? 0 : round ? Math.min(3, ((h / w) * (1 - t)) / Math.sqrt(Math.max(0.02, 1 - (1 - t) ** 2))) : h / w;
    const gx = (at(i + 1, j) - at(i - 1, j)) / 2 / s,
      gy = (at(i, j + 1) - at(i, j - 1)) / 2 / s;
    return [x0 + i * s, y0 + j * s, wall + H, gx, gy, k];
  };
  const X = (a, b, da, db) => {
    const t = da / (da - db),
      A = V(...a),
      B = V(...b);
    return [mix(A[0], B[0], t), mix(A[1], B[1], t), wall, mix(A[3], B[3], t), mix(A[4], B[4], t), round ? Math.min(3, (h / w) * 3) : h / w, 1];
  };
  const put = (v) => {
    const l = Math.hypot(v[3] * v[5], v[4] * v[5], 1);
    pos.push(v[0], v[1], v[2]);
    nor.push((-v[3] * v[5]) / l, (-v[4] * v[5]) / l, 1 / l);
  };
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const c = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ],
        e = c.map((p) => at(...p));
      if (e.every((v) => v <= 0)) continue;
      const q = [];
      for (let k = 0; k < 4; k++) {
        const l = (k + 1) % 4;
        if (e[k] > 0) q.push(V(...c[k]));
        if (e[k] > 0 !== e[l] > 0) q.push(X(c[k], c[l], e[k], e[l]));
      }
      for (let k = 1; k + 1 < q.length; k++) {
        put(q[0]);
        put(q[k]);
        put(q[k + 1]);
      }
      for (let k = 0; k < q.length; k++) {
        const a = q[k],
          b = q[(k + 1) % q.length];
        if (!a[6] || !b[6]) continue;
        for (const [v, z] of [
          [a, wall],
          [a, 0],
          [b, 0],
          [a, wall],
          [b, 0],
          [b, wall],
        ]) {
          const l = Math.hypot(v[3], v[4]) || 1;
          pos.push(v[0], v[1], z);
          nor.push(-v[3] / l, -v[4] / l, 0);
        }
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

// the outline of a distance function as closed loops, outer edges and holes sorted: what an SVG path or a flat sheet needs
export function trace(f, [x0, y0, x1, y1], n = 160) {
  const s = (x1 - x0) / n,
    m = Math.ceil((y1 - y0) / s),
    W = n + 1,
    d = new Float32Array(W * (m + 1)),
    next = new Map(),
    at = new Map(),
    B = 6;
  for (let J = 0; J <= m; J += B)
    for (let I = 0; I <= n; I += B) {
      const c = -f(x0 + (I + B / 2) * s, y0 + (J + B / 2) * s),
        skip = Math.abs(c) > B * s * 1.2;
      for (let j = J; j < J + B && j <= m; j++)
        for (let i = I; i < I + B && i <= n; i++) d[j * W + i] = i && j && i < n && j < m ? (skip ? c : -f(x0 + i * s, y0 + j * s) || 1e-6) : -1;
    }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const c = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ],
        X = [];
      for (let k = 0; k < 4; k++) {
        const a = c[k],
          b = c[(k + 1) % 4],
          u = d[a[1] * W + a[0]],
          v = d[b[1] * W + b[0]];
        if (u > 0 === v > 0) continue;
        const t = u / (u - v),
          id = a[0] === b[0] ? `v${a[0]},${Math.min(a[1], b[1])}` : `h${Math.min(a[0], b[0])},${a[1]}`;
        at.set(id, [x0 + (a[0] + (b[0] - a[0]) * t) * s, y0 + (a[1] + (b[1] - a[1]) * t) * s]);
        X.push([id, u > 0]);
      }
      for (let k = 0; k < X.length; k++) if (X[k][1]) next.set(X[k][0], X[(k + 1) % X.length][0]);
    }
  const loops = [],
    area = (p) =>
      p.reduce((a, [x, y], i) => {
        const [u, v] = p[(i + 1) % p.length];
        return a + x * v - u * y;
      }, 0) / 2,
    inn = (p, q) => {
      let c = false;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++)
        if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
      return c;
    };
  while (next.size) {
    let k = next.keys().next().value;
    const L = [];
    while (next.has(k)) {
      L.push(at.get(k));
      const q = next.get(k);
      next.delete(k);
      k = q;
    }
    const keep = L.filter((p, i) => {
      const a = L[(i + L.length - 1) % L.length],
        b = L[(i + 1) % L.length];
      return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) > s * s * 0.012;
    });
    if (keep.length > 3 && Math.abs(area(keep)) > s * s * 6) loops.push(keep);
  }
  const L = loops.map((p) => ({ p, a: Math.abs(area(p)), in: loops.filter((q) => q !== p && inn(p[0], q)).length })),
    outs = L.filter((l) => l.in % 2 === 0);
  for (const o of outs) o.holes = L.filter((h) => h.in === o.in + 1 && inn(h.p[0], o.p)).map((h) => h.p);
  return outs.map((o) => ({ outline: o.p, holes: o.holes }));
}
// a flat plate cut from the same distance function
export const sheet = (f, box, n, depth, bevel = 0.012) => {
  const g = extrude(
    trace(f, box, n).map((o) => poly(o.outline, o.holes)),
    depth,
    bevel,
  );
  return g;
};

// ---------- placing ----------
export const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
};
export function mesh(geo, mat, parent, x = 0, y = 0, z = 0, a = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.z = -a;
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export function many(geo, mat, parent, list) {
  // list of [x, y, z, angle, scale]
  const m = new THREE.InstancedMesh(geo, mat, list.length),
    o = new THREE.Object3D();
  list.forEach(([x, y, z = 0, a = 0, k = 1], i) => {
    o.position.set(x, y, z);
    o.rotation.z = -a;
    o.scale.setScalar(k);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  parent.add(m);
  return m;
}
export const round = (n, r, z = 0, phase = 0, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * TAU;
    return [...pol(r, a), z, a + turn];
  });
// a lathe part from [radius, height] points, drawn in either direction
export function turned(pts, seg = 48) {
  let a = 0;
  pts.forEach(([x, y], i) => {
    const [u, v] = pts[(i + 1) % pts.length];
    a += x * v - u * y;
  });
  return new THREE.LatheGeometry(P2(a < 0 ? [...pts].reverse() : pts), seg).rotateX(Math.PI / 2);
}
export const post = (r, z, n = 24) => new THREE.CylinderGeometry(r, r, z, n).rotateX(Math.PI / 2).translate(0, 0, z / 2);

// ---------- small fittings ----------
const HEAD = turned(
    [
      [1, 0],
      [1, 0.34],
      [0.86, 0.52],
      [0.5, 0.62],
      [0, 0.64],
    ].reverse(),
    28,
  ),
  SLOT = new THREE.BoxGeometry(1.7, 0.24, 0.12).translate(0, 0, 0.6);
export function screws(parent, list, r = 0.06, mat = M.pale) {
  const l = list.map(([x, y, z = 0], i) => [x, y, z, ((i * 2.4) % 3.1) + 0.4, r]);
  many(HEAD, mat, parent, l);
  many(SLOT, M.dark, parent, l);
}
const CHATON = turned(
    [
      [1, 0],
      [1, 0.5],
      [0.86, 0.62],
      [0.68, 0.5],
      [0.6, 0.3],
    ].reverse(),
    32,
  ),
  STONE = new THREE.SphereGeometry(0.64, 24, 12, 0, TAU, 0, 1.3)
    .rotateX(Math.PI / 2)
    .scale(1, 1, 0.7)
    .translate(0, 0, 0.22);
export function jewels(parent, list, r = 0.08) {
  const l = list.map(([x, y, z = 0]) => [x, y, z, 0, r]);
  many(CHATON, M.pale, parent, l);
  many(STONE, M.ruby, parent, l);
}
export const cap = (r) =>
  turned(
    [
      [r, 0],
      [r, r * 0.3],
      [r * 0.8, r * 0.5],
      [r * 0.72, r * 0.5],
      [r * 0.62, r * 0.7],
      [r * 0.3, r * 0.95],
      [0, r],
    ].reverse(),
  );

// ---------- enamel, printed ----------
// draw(pen) prints in the part's own units; pen.text(string, x, y, size, turn), pen.line(points, width), pen.ring(r, width)
export function print(R, draw, { ground = '#efe6d4', ink = INK, px = 1024 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const x = c.getContext('2d'),
    k = px / 2 / R;
  x.fillStyle = ground;
  x.fillRect(0, 0, px, px);
  x.fillStyle = x.strokeStyle = ink;
  x.lineCap = 'round';
  x.textAlign = 'center';
  const X = (u) => px / 2 + u * k,
    Y = (v) => px / 2 - v * k;
  draw({
    x,
    X,
    Y,
    k,
    text(s, u, v, size, a = 0, face = FACE) {
      x.save();
      x.translate(X(u), Y(v));
      x.rotate(a);
      x.font = `${size * k}px ${face}, "Copperplate", serif`;
      const b = x.measureText(s);
      x.fillText(s, 0, (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2);
      x.restore();
    },
    line(p, w) {
      x.lineWidth = w * k;
      x.beginPath();
      p.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](X(u), Y(v)));
      x.stroke();
    },
    ring(r, w, u = 0, v = 0) {
      x.lineWidth = w * k;
      x.beginPath();
      x.arc(X(u), Y(v), r * k, 0, TAU);
      x.stroke();
    },
    dot(r, u, v) {
      x.beginPath();
      x.arc(X(u), Y(v), r * k, 0, TAU);
      x.fill();
    },
    ticks(n, r0, r1, w, skip) {
      for (let i = 0; i < n; i++)
        if (!skip || i % skip) {
          const a = (i / n) * TAU;
          this.line([pol(r0, a), pol(r1, a)], w);
        }
    },
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1 / 2 / R, 1 / 2 / R);
  t.offset.set(0.5, 0.5);
  return t;
}
export const enamel = (map) => [
  new THREE.MeshPhysicalMaterial({ map, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.12, shadowSide: THREE.FrontSide }),
  M.enamelEdge,
];
// black plate with gold print
export const niello = (map) => [
  new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, metalness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.2, shadowSide: THREE.FrontSide }),
  M.dark,
];

// ---------- hands, thorns, lenses ----------
// a pierced hand pointing at twelve, with an enamel inlay
export function hand(parent, L, w, z, tail = 0.25) {
  const g = group(parent, 0, 0, z),
    blade = sd.stem([
      [0, 0, w * 0.5],
      [w * 0.25, L * 0.22, w * 0.95],
      [w * 0.05, L * 0.5, w * 0.55],
      [0, L, 0.004],
    ]),
    eye = sd.stem([
      [w * 0.1, L * 0.12, w * 0.2],
      [w * 0.25, L * 0.24, w * 0.6],
      [w * 0.08, L * 0.5, w * 0.2],
      [w * 0.02, L * 0.7, 0.004],
    ]);
  const f = sd.join(
    w * 0.7,
    sd.cut(blade, eye),
    sd.circle(0, 0, w * 1.15),
    sd.stem([
      [0, 0, w * 0.5],
      [-w * 0.35, -L * tail * 0.6, w * 0.32],
      [w * 0.5, -L * tail, 0.01],
    ]),
  );
  mesh(cast(f, [-w * 2.2, -L * tail - w, w * 2.2, L + w], 60, { h: 0.035, w: w * 0.3, wall: 0.03 }), M.pale, g);
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push([w * 0.25 + w * 0.7 * Math.sin(t * Math.PI) ** 0.8 * (1 - t * 0.6) - w * 0.15 * t, L * mix(0.1, 0.7, t)]);
  }
  for (let i = 20; i >= 0; i--) {
    const t = i / 20;
    pts.push([w * 0.2 - w * 0.7 * Math.sin(t * Math.PI) ** 0.8 * (1 - t * 0.6) - w * 0.15 * t, L * mix(0.1, 0.7, t)]);
  }
  mesh(extrude(poly(pts), 0.02, 0), M.enamelEdge, g, 0, 0, 0.012);
  mesh(cap(w * 0.72), M.brass, g, 0, 0, 0.06);
  return g;
}
// a brass thorn: a stem that swells at the knuckles and curls to a point. k scales the curl
export function thornShape(L, w, curl = 1) {
  const c = curl,
    main = [
      [0, 0, w],
      [L * 0.05 * c, L * 0.22, w * 0.55],
      [-L * 0.04 * c, L * 0.42, w * 0.72],
      [L * 0.06 * c, L * 0.62, w * 0.42],
      [L * 0.24 * c, L * 0.82, w * 0.4],
      [L * 0.44 * c, L * 0.8, w * 0.3],
      [L * 0.46 * c, L * 0.64, w * 0.2],
      [L * 0.35 * c, L * 0.62, 0.006],
    ];
  const spur = [
      [-L * 0.04 * c, L * 0.42, w * 0.5],
      [-L * 0.16 * c, L * 0.52, w * 0.28],
      [-L * 0.2 * c, L * 0.66, 0.006],
    ],
    spur2 = [
      [L * 0.05 * c, L * 0.24, w * 0.4],
      [L * 0.17 * c, L * 0.3, w * 0.24],
      [L * 0.22 * c, L * 0.22, 0.006],
    ],
    barb = [
      [L * 0.2 * c, L * 0.8, w * 0.3],
      [L * 0.2 * c, L * 0.93, 0.006],
    ];
  return sd.join(w * 0.9, sd.stem(main, 56), sd.stem(spur, 16), sd.stem(spur2, 16), sd.stem(barb, 8));
}
export const thorn = (L, w, curl = 1, n = 120) =>
  cast(thornShape(L, w, curl), [-L * 0.55, -w * 1.2, L * 0.55, L * 1.02], n, { h: w * 0.8, w: w * 0.75, wall: w * 0.3 });
export function lens(parent, r, x, y, z) {
  const g = group(parent, x, y, z);
  mesh(
    turned(
      [
        [r * 0.9, 0],
        [r * 0.9, 0.1],
        [r * 0.95, 0.15],
        [r * 1.05, 0.15],
        [r * 1.12, 0.09],
        [r * 1.12, 0],
      ],
      64,
    ),
    M.pale,
    g,
  );
  mesh(bead(r * 1.12, 0.02, 64), M.brass, g, 0, 0, 0.04);
  const d = mesh(new THREE.SphereGeometry(r * 2, 32, 10, 0, TAU, 0, Math.asin(0.45)).rotateX(Math.PI / 2).translate(0, 0, -r * 1.75), M.glass, g);
  d.castShadow = false;
  return g;
}

// ---------- one outline, two results ----------
// the drawing: outlines and holes as one SVG path, y down
export const pathOf = (loops, dp = 3) =>
  loops
    .flatMap((o) => [o.outline, ...o.holes])
    .map((l) => 'M' + l.map(([x, y]) => `${+x.toFixed(dp)} ${+(-y).toFixed(dp)}`).join('L') + 'Z')
    .join('');
// the other way round: SVG path data becomes loops, centred and scaled to `size` across the longer side.
// ds: [{ d, m }], where m is an optional matrix { a, b, c, d, e, f }
export function fromSVG(ds, size = 5.4) {
  const rings = ds.flatMap(({ d, m }) => walk(d).map((r) => (m ? r.map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]) : r))),
    all = rings.flat();
  if (!all.length) throw new Error('No closed shapes found');
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const [x, y] of all) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const k = size / Math.max(x1 - x0, y1 - y0);
  if (!isFinite(k)) throw new Error('The shape has no size');
  return { rings: rings.map((r) => r.map(([x, y]) => [(x - (x0 + x1) / 2) * k, -(y - (y0 + y1) / 2) * k])), w: (x1 - x0) * k, h: (y1 - y0) * k };
}
const NEED = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
// every path command, absolute or relative, one loop per subpath; corners stay sharp
function walk(d) {
  const re = /([a-zA-Z])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|[\s,]+/y,
    loops = [];
  let i = 0,
    o = [],
    x = 0,
    y = 0,
    sx = 0,
    sy = 0,
    cmd = '',
    px = 0,
    py = 0,
    was = '';
  const skip = () => {
      while (i < d.length && /[\s,]/.test(d[i])) i++;
    },
    num = () => {
      skip();
      re.lastIndex = i;
      const m = re.exec(d);
      if (!m || m[2] === undefined) throw new Error('Not path data');
      i = re.lastIndex;
      return +m[2];
    },
    flag = () => {
      skip();
      const c = d[i++];
      if (c !== '0' && c !== '1') throw new Error('Not path data');
      return +c;
    },
    end = () => {
      if (o.length > 2) loops.push(o);
      o = [];
    };
  const curve = (x1, y1, x2, y2, X, Y) => {
    for (let k = 1; k <= 8; k++) {
      const t = k / 8,
        u = 1 - t,
        a = u * u * u,
        b = 3 * u * u * t,
        c = 3 * u * t * t,
        e = t * t * t;
      o.push([a * x + b * x1 + c * x2 + e * X, a * y + b * y1 + c * y2 + e * Y]);
    }
  };
  for (;;) {
    skip();
    if (i >= d.length) break;
    if (/[a-zA-Z]/.test(d[i])) {
      cmd = d[i++];
      if (NEED[cmd.toUpperCase()] === undefined) throw new Error('Not path data');
    } else if (!cmd || /z/i.test(cmd)) throw new Error('Not path data');
    else if (cmd === 'M') cmd = 'L';
    else if (cmd === 'm') cmd = 'l';
    const C = cmd.toUpperCase(),
      r = cmd !== C,
      ox = r ? x : 0,
      oy = r ? y : 0;
    if (!was && C !== 'M') throw new Error('Not path data');
    if (C === 'Z') {
      end();
      x = sx;
      y = sy;
      was = C;
      continue;
    }
    if (C === 'M') {
      end();
      x = sx = ox + num();
      y = sy = oy + num();
      o = [[x, y]];
      was = C;
      continue;
    }
    if (!o.length) o = [[x, y]];
    if (C === 'L') {
      x = ox + num();
      y = oy + num();
      o.push([x, y]);
    } else if (C === 'H') {
      x = ox + num();
      o.push([x, y]);
    } else if (C === 'V') {
      y = oy + num();
      o.push([x, y]);
    } else if (C === 'C' || C === 'S') {
      const [a, b] = C === 'C' ? [ox + num(), oy + num()] : /[CS]/.test(was) ? [2 * x - px, 2 * y - py] : [x, y];
      px = ox + num();
      py = oy + num();
      const X = ox + num(),
        Y = oy + num();
      curve(a, b, px, py, X, Y);
      x = X;
      y = Y;
    } else if (C === 'Q' || C === 'T') {
      [px, py] = C === 'Q' ? [ox + num(), oy + num()] : /[QT]/.test(was) ? [2 * x - px, 2 * y - py] : [x, y];
      const X = ox + num(),
        Y = oy + num();
      curve(x + ((px - x) * 2) / 3, y + ((py - y) * 2) / 3, X + ((px - X) * 2) / 3, Y + ((py - Y) * 2) / 3, X, Y);
      x = X;
      y = Y;
    } else {
      let a = Math.abs(num()),
        b = Math.abs(num());
      const f = num() * D,
        big = flag(),
        sweep = flag(),
        X = ox + num(),
        Y = oy + num(),
        c = Math.cos(f),
        s = Math.sin(f),
        u = (c * (x - X) + s * (y - Y)) / 2,
        v = (c * (y - Y) - s * (x - X)) / 2;
      if (a && b && (u || v)) {
        const g = Math.hypot(u / a, v / b);
        if (g > 1) {
          a *= g;
          b *= g;
        }
        const q = (a * v) ** 2 + (b * u) ** 2,
          h = (big === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (a * a * b * b - q) / q)),
          cu = (h * a * v) / b,
          cv = (-h * b * u) / a,
          t0 = Math.atan2((v - cv) / b, (u - cu) / a);
        let dt = Math.atan2((-v - cv) / b, (-u - cu) / a) - t0;
        if (sweep && dt < 0) dt += TAU;
        if (!sweep && dt > 0) dt -= TAU;
        const n = Math.max(2, Math.ceil(Math.abs(dt) / 0.1));
        for (let k = 1; k <= n; k++) {
          const t = t0 + (dt * k) / n,
            w = cu + a * Math.cos(t),
            z = cv + b * Math.sin(t);
          o.push([c * w - s * z + (x + X) / 2, s * w + c * z + (y + Y) / 2]);
        }
      } else o.push([X, Y]);
      x = X;
      y = Y;
    }
    was = C;
  }
  end();
  return loops;
}
