// Draws the six round instrument faces of the dial into media/face/.   node source/faces.mjs   (needs Playwright)
// Each face stands for one project and uses only figures the site already states. After Zac's watch faces.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const AMB = '#ffb14a', HOT = '#ff5332', BONE = '#ffe9c4', TEAL = '#45dccb', DIM = '#6b4a1f';
const D = Math.PI / 180;
const n = (v) => +v.toFixed(2);
const pt = (r, a) => [n(r * Math.sin(a * D)), n(-r * Math.cos(a * D))]; // degrees clockwise from the top
const arc = (r, a, b, c, w, more = '') => `<path d="M${pt(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(r, b)}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
const ring = (r, c, w, more = '') => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`;
const spoke = (a, r0, r1, c, w, cap = 'butt') => `<path d="M${pt(r0, a)}L${pt(r1, a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const seq = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
const text = (s, y, size, c, more = '') => `<text y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" letter-spacing="${n(size * 0.14)}" ${more}>${s}</text>`;

// dot-matrix figures, five by seven
const GLYPH = {
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111',
  5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100', '%': '11001 11010 00010 00100 01000 01011 10011',
};
function big(s, y, cell, c) {
  const chars = [...s], w = chars.length * 6 - 1;
  return chars.map((ch, i) => GLYPH[ch].split(' ').map((row, j) => [...row].map((v, k) => (v === '1' ? `<rect x="${n((i * 6 + k - w / 2) * cell)}" y="${n(y + (j - 3.5) * cell)}" width="${n(cell * 0.82)}" height="${n(cell * 0.82)}" rx="${n(cell * 0.18)}" fill="${c}"/>` : '')).join('')).join('')).join('');
}

const FACES = {
  // cases completed: from 30% to 70%
  cc4: () =>
    seq(60, (i) => spoke(i * 6 + 3, 196, 232, i < 18 ? AMB : i < 42 ? HOT : '#2c1a0e', 11)) +
    ring(180, DIM, 2) + ring(166, DIM, 1.5, 'stroke-dasharray="2 9"') +
    arc(150, 0, 108, AMB, 7) + arc(150, 108, 252, HOT, 7) + spoke(108, 138, 172, BONE, 5) + spoke(252, 138, 172, BONE, 5) +
    text('CASES DONE', -76, 24, HOT) + big('70%', 4, 13.5, AMB) + text('WAS 30%', 98, 24, '#b8852f') + text('CC4', 140, 30, BONE),
  // research per client: 27 minutes down to 10, on a 30-minute dial
  ioi: () =>
    seq(120, (i) => spoke(i * 3, i % 4 ? 220 : 208, 234, i % 4 ? DIM : AMB, i % 4 ? 2 : 4)) +
    arc(188, 0, 324, '#3a130c', 22) + arc(188, 0, 120, AMB, 22) + seq(30, (i) => spoke(i * 12, 174, 202, '#000', 3)) +
    spoke(324, 160, 214, HOT, 6) + spoke(120, 118, 214, BONE, 7, 'round') + ring(150, DIM, 2) + ring(136, DIM, 1, 'stroke-dasharray="3 8"') +
    text('WAS 27', -72, 24, HOT) + big('10', 6, 16, AMB) + text('MIN / CLIENT', 104, 22, BONE),
  // the design system: eight in ten product teams
  emb: () =>
    seq(10, (i) => arc(208, i * 36 + 4, i * 36 + 32, i < 8 ? HOT : '#2c130c', 40)) +
    seq(10, (i) => arc(178, i * 36 + 4, i * 36 + 32, i < 8 ? AMB : '#2c1a0e', 6)) +
    `<circle r="150" fill="url(#glow)"/>` + ring(150, AMB, 3) + ring(118, DIM, 2, 'stroke-dasharray="4 7"') + ring(104, '#000', 26, 'opacity=".55"') +
    big('80%', -2, 11, BONE) + text('TEAMS', 66, 22, AMB) +
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => `<path d="M${x * 112} ${y * 84}V${y * 112}H${x * 84}" fill="none" stroke="${HOT}" stroke-width="5"/>`).join('') +
    text('EMBER', -188, 26, BONE, 'stroke="#000" stroke-width="6" paint-order="stroke"'),
  // the component library: 65 components in seven themes
  fui: () =>
    seq(65, (i) => spoke((i * 360) / 65, 206, i % 5 ? 222 : 234, i % 5 ? AMB : BONE, i % 5 ? 4 : 6)) +
    seq(7, (i) => dot(...pt(184, (i * 360) / 7), 9, [TEAL, HOT, AMB, BONE, '#8aa8ff', '#c79bff', '#8fe07a'][i])) +
    arc(162, 20, 100, AMB, 14) + arc(162, 140, 220, HOT, 14) + arc(162, 260, 340, AMB, 14) + ring(140, DIM, 2) +
    seq(36, (i) => spoke(i * 10, 118, 132, i % 9 ? DIM : AMB, 3)) + ring(108, AMB, 3, 'stroke-dasharray="120 50"') +
    big('65', -8, 13, BONE) + text('PARTS', 70, 22, AMB) + spoke(90, 112, 150, HOT, 3) + spoke(270, 112, 150, HOT, 3),
  // the game: a circuit, a tachometer and three tracks
  bik: () =>
    seq(46, (i) => spoke(225 + i * 6, i % 5 ? 214 : 202, 232, i > 36 ? HOT : AMB, i % 5 ? 3 : 7)) +
    arc(190, 225, 430, '#2c1a0e', 16) + arc(190, 225, 392, AMB, 16) + arc(190, 392, 430, HOT, 16) + ring(166, DIM, 2) +
    `<path d="M-108 30C-118 -30 -80 -86 -30 -78S14 -26 52 -36S118 -82 124 -30S92 20 74 44S88 96 38 92S-26 52 -58 70S-102 70 -108 30Z" fill="none" stroke="${BONE}" stroke-width="9" stroke-linejoin="round"/>` +
    dot(52, -36, 15, HOT) + dot(-58, 70, 9, TEAL) + text('GARAGE', -106, 26, AMB) +
    seq(3, (i) => `<rect x="${-58 + i * 42}" y="122" width="32" height="12" rx="3" fill="${i < 2 ? AMB : HOT}"/>`) + text('3 CIRCUITS', 170, 20, '#b8852f'),
  // the creature tool: 719 hand-drawn parts in the kit
  frg: () =>
    seq(72, (i) => spoke(i * 5, i % 6 ? 224 : 212, 234, i % 6 ? DIM : AMB, i % 6 ? 2 : 4)) +
    ring(206, BONE, 4) + [164, 118, 70].map((r) => ring(r, DIM, 2)).join('') + seq(8, (i) => spoke(i * 45, 30, 206, DIM, 1.5)) +
    seq(12, (i) => arc(206, 0 - (i + 1) * 5, 0 - i * 5 + 0.4, HOT, 6, `opacity="${n(1 - i / 12)}"`)) +
    `<path d="M0 0L${pt(204, 38)}A204 204 0 0 0 ${pt(204, -14)}Z" fill="url(#sweep)"/>` + spoke(38, 0, 204, HOT, 5) +
    [[-96, -92, 9, HOT], [-30, -142, 7, AMB], [122, -34, 11, TEAL], [-138, 40, 7, AMB], [58, -110, 6, BONE]].map(([x, y, r, c]) => dot(x, y, r, c) + ring(0, c, 0) + `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="none" stroke="${c}" opacity=".35" stroke-width="2"/>`).join('') +
    `<rect x="-106" y="30" width="212" height="112" rx="10" fill="#000" opacity=".78"/>` + big('719', 72, 11, BONE) + text('PARTS', 134, 20, AMB) + text('FORGE', -176, 24, AMB, 'stroke="#000" stroke-width="6" paint-order="stroke"'),
};

const font = readFileSync(new URL('./fonts/jetbrains-mono.woff2', import.meta.url)).toString('base64');
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="-256 -256 512 512">
<style>@font-face{font-family:m;src:url(data:font/woff2;base64,${font})}text{font-family:m;font-weight:600}</style>
<defs><radialGradient id="glow"><stop offset="0" stop-color="#1b0b04"/><stop offset=".55" stop-color="#7a2c0c"/><stop offset=".8" stop-color="#ffb14a" stop-opacity=".75"/><stop offset="1" stop-color="#ff5332" stop-opacity=".25"/></radialGradient>
<radialGradient id="sweep" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="204"><stop offset="0" stop-color="${HOT}" stop-opacity=".1"/><stop offset="1" stop-color="${HOT}" stop-opacity=".5"/></radialGradient>
<pattern id="scan" width="4" height="5" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".28"/></pattern></defs>
<rect x="-256" y="-256" width="512" height="512" fill="#050403"/>${body}<rect x="-256" y="-256" width="512" height="512" fill="url(#scan)"/>${ring(252, '#000', 12)}</svg>`;

const out = new URL('./media/face/', import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage();
for (const [code, draw] of Object.entries(FACES)) {
  const url = await page.evaluate(async (s) => {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    await img.decode();
    await new Promise((r) => setTimeout(r, 120)); // the font inside the picture
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.9);
  }, svg(draw()));
  writeFileSync(new URL(`${code}.webp`, out), Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
