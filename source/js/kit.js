// The small parts kit that both devices are built with. Angles run clockwise from twelve, in radians.
import * as THREE from 'three';
export const TAU = Math.PI * 2,
  D = Math.PI / 180;
export const pol = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
export const mix = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  ease = (t) => (t = clamp(t)) * t * (3 - 2 * t);

// ---------- metals ----------
const NOISE = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`;
const FINISH = {
  satin: 'fin = .95 + .1 * vn(vec2(vO.x * 5., vO.y * 160.));',
  sun: 'float th = atan(vD.y, vD.x), ph = .75 + cameraPosition.x / cameraPosition.z * 2.5; fin = .74 + .62 * pow(abs(cos(th - ph)), 4.) + .05 * vn(vec2(th * 60., 1.));', // watch-dial sunray: two bright wedges that swing as you look round
};
export function metal(color, rough, finish = 'satin') {
  const m = new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, shadowSide: THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec2 vD; varying float vF;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vO = position; vF = abs(normal.z);
vD = (modelMatrix * vec4(position, 0.)).xy;`,
    );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO; varying vec2 vD; varying float vF;\n' + NOISE)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat fin = 1.; ${FINISH[finish]} diffuseColor.rgb *= mix(1., fin, smoothstep(.9, .99, vF));`,
      );
  };
  m.userData.own = finish === 'sun';
  m.customProgramCacheKey = () => 'brass-' + finish;
  return m;
}
export const INK = '#231c1a',
  FACE = 'Federo';

// ---------- flat parts: cut from sheet, with a bevelled edge ----------
const P2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, y));
export const poly = (pts, holes = []) => {
  const s = new THREE.Shape(P2(pts));
  for (const h of holes) s.holes.push(new THREE.Path(P2(h)));
  return s;
};
export const circ = (r, n = 96, x = 0, y = 0) =>
  Array.from({ length: n }, (_, i) => {
    const p = pol(r, (i / n) * TAU);
    return [p[0] + x, p[1] + y];
  });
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
  // list of [x, y, z, angle, scale]. join.js makes one shape of them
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

// ---------- printed ----------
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

/**
 * Lettering cut into a plate and filled with dark ink. The light comes from the upper left, as on the rest of the device: the near wall of
 * the cut is in the dark, and its lower edge catches the light. `e`: how deep it looks.
 */
export function engrave(x, s, X, Y, e) {
  const c = Object.assign(document.createElement('canvas'), { width: x.canvas.width, height: x.canvas.height }),
    q = c.getContext('2d');
  q.setTransform(x.getTransform());
  for (const k of ['font', 'textAlign', 'letterSpacing']) if (k in x) q[k] = x[k];
  q.fillStyle = '#0b0c0e';
  q.fillText(s, X, Y);
  q.globalCompositeOperation = 'source-atop';
  q.fillStyle = '#3d4047';
  q.fillText(s, X + e, Y + e * 1.2);
  x.fillStyle = 'rgba(255,255,255,.85)';
  x.fillText(s, X + e * 0.8, Y + e);
  x.save();
  x.resetTransform();
  x.drawImage(c, 0, 0);
  x.restore();
}
