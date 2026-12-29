// Makes the pictures of the dial's glass orbs, media/face/:   node source/faces.mjs   (needs Playwright)
//   cc4.webp      the height map of a project's icon, soft at its edges, which js/glass.js stands up inside the glass
//   cc4-orb.webp  the finished orb, seen from the front, for the device drawn without WebGL (js/flat.js)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cut, glyph } from './js/marks.js';
const need = createRequire(import.meta.url),
  { chromium } = need('playwright'),
  { build } = need('esbuild');

const SOFT = 0.34; // how wide the slope at an edge is, on the 24 by 24 grid of the icons
const svg = (code) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="2.6 2.6 18.8 18.8">${cut('c', glyph(code), 1)}<filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${SOFT}"/></filter><g filter="url(#f)"><rect x="-4" y="-4" width="32" height="32" fill="#fff"/><rect width="24" height="24" fill="#000" mask="url(#c)"/></g><path d="M-9-9H33V33H-9ZM0 0V24H24V0Z" fill="#000"/></svg>`;

const here = fileURLToPath(new URL('.', import.meta.url)),
  bundle = await build({
    stdin: {
      resolveDir: here,
      contents: `import * as THREE from 'three'; import { glassMaterial } from './js/glass.js';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(1024, 1024);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(6, 1, 1, 60), m = glassMaterial(); cam.position.z = 1 / Math.sin(3 * Math.PI / 180);
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), m));
window.orb = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.NoColorSpace; m.userData.u.relief.value = t; m.userData.u.foc.value = .3; R.render(scene, cam);
  const c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, 320, 320); return c.toDataURL('image/webp', .92); };`,
    },
    bundle: true,
    write: false,
    format: 'iife',
  });

const out = new URL('./media/face/', import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }),
  page = await browser.newPage();
page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await page.addScriptTag({ content: bundle.outputFiles[0].text });
for (const code of ['CC4', 'IOI', 'EMB', 'FUI', 'BIK', 'FRG']) {
  const pictures = await page.evaluate(async (s) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    c.getContext('2d').drawImage(img, 0, 0);
    return [c.toDataURL('image/webp', 0.95), window.orb(c)];
  }, svg(code));
  ['', '-orb'].forEach((kind, i) => writeFileSync(new URL(`${code.toLowerCase()}${kind}.webp`, out), Buffer.from(pictures[i].split(',')[1], 'base64')));
}
await browser.close();
