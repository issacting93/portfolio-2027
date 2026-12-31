// The name over the device as a thing: thin letters of dark metal, standing a little off the white wall in the device's own light. The
// words on the page stay where they are (app.js); this follows their place, so that screen readers and the layout keep the real heading.
import * as THREE from 'three';
import { CAP, LEFT, LETTERS, RIGHT } from './letters.js';
import { poly } from './kit.js';

const AWAY = 9, // how far from the camera: before anything that flies
  MID = [(LEFT + RIGHT) / 2, CAP / 2];

export function sign() {
  const root = new THREE.Group(),
    metal = new THREE.MeshPhysicalMaterial({ color: '#5a5e68', metalness: 0.5, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.25, vertexColors: true, transparent: true });
  const letters = new THREE.Mesh(
    new THREE.ExtrudeGeometry(LETTERS.map(([out, ...holes]) => poly(out, holes)), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelOffset: -0.009, bevelSegments: 2, curveSegments: 1 }).translate(-MID[0], -MID[1], 0),
    metal,
  );
  letters.renderOrder = 41;
  // a flat face reflects one thing only. The studio's lamps hang above and to the left, so the metal is brighter there
  const p = letters.geometry.attributes.position,
    tint = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) tint.fill(0.62 + 0.75 * (p.getY(i) / CAP + 0.5) - 0.22 * (p.getX(i) / (RIGHT - LEFT)), i * 3, i * 3 + 3);
  letters.geometry.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  // its shadow on the wall: a sharp one where the letters stand, a soft one below to the right, away from the light
  const w = RIGHT - LEFT + 0.8,
    h = CAP + 0.8,
    k = 170,
    c = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }),
    x = c.getContext('2d');
  for (const [blur, dx, dy, a] of [[0.02, 0.022, 0.03, 0.3], [0.075, 0.06, 0.1, 0.34]]) {
    // drawn beside the canvas: only the shadow falls on it. Safari has no canvas filter
    x.shadowColor = `rgba(40,44,54,${a})`;
    x.shadowBlur = blur * k * 2;
    x.shadowOffsetX = c.width * 2 + dx * k;
    x.shadowOffsetY = dy * k;
    x.beginPath();
    for (const l of LETTERS) for (const loop of l) loop.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((a - LEFT + 0.4) * k - c.width * 2, (h - 0.4 - b) * k));
    x.fill('evenodd');
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
  shade.position.z = -0.02;
  shade.renderOrder = 40;
  root.add(shade, letters);
  root.traverse((o) => (o.frustumCulled = false));

  const at = (cam, x, y) => {
    const p = new THREE.Vector3(x, y, 0.5).unproject(cam).sub(cam.position);
    return p.multiplyScalar(AWAY / p.dot(cam.getWorldDirection(new THREE.Vector3())));
  };
  /** `s`: the middle of the capitals and the size of the type, in the window (W by H), and how much of it is there. */
  root.userData.place = (cam, s, W, H) => {
    root.visible = !!s && s.o > 0.004;
    if (!root.visible) return;
    const a = at(cam, (s.x / W) * 2 - 1, 1 - (s.y / H) * 2),
      b = at(cam, ((s.x + s.size) / W) * 2 - 1, 1 - (s.y / H) * 2);
    root.scale.setScalar(b.distanceTo(a));
    root.position.copy(a).add(cam.position);
    root.quaternion.copy(cam.quaternion);
    metal.opacity = shade.material.opacity = s.o;
  };
  return root;
}
