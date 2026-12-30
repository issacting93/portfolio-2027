// Makes the pictures of the dial's icons, media/face/:   node source/faces.mjs   (needs Playwright)
//   cc4.webp        the lines of a project's icon, soft at their edges: js/glass.js makes them glow in the small lens
//   cc4-line.webp   the same outlines as one thin line, which js/glass.js etches into the ball
// and, seen from the front, for the device drawn without WebGL (js/flat.js):
//   cc4-off.webp, cc4-on.webp   the small lens, at rest and chosen
//   cc4-ball.webp               the ball in the middle, etched with this icon
//   idle-ball.webp             the same with nothing chosen: no icon, an amber glow
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { glyph } from './js/marks.js';
const need = createRequire(import.meta.url),
  { chromium } = need('playwright'),
  { build } = need('esbuild');

const SOFT = 0.2, // how wide the slope at an edge is, on the 24 by 24 grid of the icons
  LINE = 1, // the width of a line
  THIN = 0.44; // and of a line etched into the ball
/** Only the lines of an icon: a band inside its outline. A part no wider than the line stays one line. */
const svg = (code, thin) => {
  const lines = glyph(code)
    .replace(/<path [^>]*fill-opacity[^>]*>/g, '') // the paler parts: the main path has their outlines too
    .match(/ d="[^"]+"/g)
    .flatMap((d) => d.slice(4, -1).split(/(?=M)/))
    .filter((d) => !d.startsWith('M22.407 3.492')) // the square of the key
    .join('');
  if (thin) return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="2.6 2.6 18.8 18.8"><filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.07"/></filter><rect width="24" height="24" fill="#000"/><path d="${lines}" filter="url(#f)" fill="none" stroke="#fff" stroke-linejoin="round" stroke-width="${THIN}"/></svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="2.6 2.6 18.8 18.8"><clipPath id="c"><path d="${lines}" clip-rule="evenodd"/></clipPath><filter id="f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${SOFT}"/></filter><rect width="24" height="24" fill="#000"/><g filter="url(#f)"><path d="${lines}" clip-path="url(#c)" fill="none" stroke="#fff" stroke-width="${LINE * 2}"/></g></svg>`;
};

const here = fileURLToPath(new URL('.', import.meta.url)),
  bundle = await build({
    stdin: {
      resolveDir: here,
      contents: `import * as THREE from 'three'; import { iconMaterial, orbMaterial } from './js/glass.js'; import { ETCH } from './js/dial.js';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(1024, 1024);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(6, 1, 1, 60), icon = iconMaterial(), ball = orbMaterial(ETCH), body = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), icon); cam.position.z = 1 / Math.sin(3 * Math.PI / 180);
scene.add(body); icon.userData.u.near.value = .4;
window.orb = (canvas, lines) => { const [t, l] = [canvas, lines].map((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; }); const u = icon.userData.u, v = ball.userData.u; u.relief.value = t; v.ea.value = v.eb.value = l;
  const shot = (m, size) => { body.material = m; body.scale.z = m === icon ? .4 : 1; R.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, size, size); return c.toDataURL('image/webp', .92); };
  u.on.value = 0; const off = shot(icon, 256); u.on.value = 1; return [off, shot(icon, 256), shot(ball, 640)]; };
window.idle = () => { ball.userData.u.idle.value = 1; body.material = ball; body.scale.z = 1; R.render(scene, cam); const c = document.createElement('canvas'); c.width = c.height = 640; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, 640, 640); return c.toDataURL('image/webp', .92); };`,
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
  const pictures = await page.evaluate(async (all) => {
    const maps = await Promise.all(
      all.map(async (s) => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
        await img.decode();
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        c.getContext('2d').drawImage(img, 0, 0);
        return c;
      }),
    );
    return [...maps.map((c) => c.toDataURL('image/webp', 0.95)), ...window.orb(...maps)];
  }, [svg(code), svg(code, true)]);
  ['', '-line', '-off', '-on', '-ball'].forEach((kind, i) => writeFileSync(new URL(`${code.toLowerCase()}${kind}.webp`, out), Buffer.from(pictures[i].split(',')[1], 'base64')));
}
writeFileSync(new URL('idle-ball.webp', out), Buffer.from((await page.evaluate(() => window.idle())).split(',')[1], 'base64'));
await browser.close();
