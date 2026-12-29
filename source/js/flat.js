// The device drawn in SVG, for a machine where the 3D does not start or stops. It takes the place of the renderer in stage.js: the same
// numbers, the same camera and the same parts, so every view, press and turn in app.js works as before.
// The idea and much of the drawing come from Zac's flat version of the live device page. x and y are the pixels of Zac's picture, from the
// middle of the core. Each part is a flat sheet that stands at its own depth, so the device still turns a little and comes apart.
import { TAU, D, clamp, mix, ease } from './kit.js';

const pt = (r, a) => [+(Math.sin(a) * r).toFixed(2), +(-Math.cos(a) * r).toFixed(2)],
  seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''),
  esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- drawing helpers ----------
/** A polygon with rounded corners; a corner may carry its own radius as a third number. */
function soft(l, r = 8) {
  const f = (p) => p.map((n) => +n.toFixed(1)).join(' ');
  return (
    l
      .map((c, i) => {
        const a = l.at(i - 1),
          b = l[(i + 1) % l.length],
          la = Math.hypot(a[0] - c[0], a[1] - c[1]),
          lb = Math.hypot(b[0] - c[0], b[1] - c[1]),
          k = Math.min(c[2] ?? r, la * 0.48, lb * 0.48),
          to = (q, d) => [c[0] + ((q[0] - c[0]) * k) / d, c[1] + ((q[1] - c[1]) * k) / d];
        return `${i ? 'L' : 'M'}${f(to(a, la))}Q${f(c.slice(0, 2))} ${f(to(b, lb))}`;
      })
      .join('') + 'Z'
  );
}
const ring = (r0, r1, fill, more = '') => `<circle r="${(r0 + r1) / 2}" fill="none" stroke="${fill}" stroke-width="${r1 - r0}" ${more}/>`,
  line = (r, c, w = 1) => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`,
  ticks = (r, n, len, c, t = 0.12) => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${len}" pathLength="${n}" stroke-dasharray="${t} ${1 - t}"/>`,
  arc = (r, a, b) => `M${pt(r, a * D)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(r, b * D)}`,
  sector = (r0, r1, a, b, c) => `<path d="${arc((r0 + r1) / 2, a, b)}" fill="none" stroke="${c}" stroke-width="${r1 - r0}"/>`,
  screw = (x, y, r = 5, wash) => `<g transform="translate(${x} ${y})">${wash ? `<circle r="${r * 1.55}" fill="url(#f-grey)" stroke="#2b2d33" stroke-width=".6"/>` : ''}<circle r="${r}" fill="url(#f-steel)" stroke="#3a3d44" stroke-width=".7"/><circle r="${r * 0.46}" fill="#17181b"/></g>`,
  bar = (x0, x1, y, r, m) => `<rect x="${x0}" y="${y - r}" width="${x1 - x0}" height="${r * 2}" fill="url(#f-${m}V)" stroke="#2b2d33" stroke-width=".5"/>`,
  col = (x, y0, y1, r, m) => `<rect x="${x - r}" y="${y0}" width="${r * 2}" height="${y1 - y0}" fill="url(#f-${m}H)" stroke="#2b2d33" stroke-width=".5"/>`;
let ids = 0;
const lettering = (s, r, a, size) => {
  const id = `f-t${ids++}`;
  return `<path id="${id}" d="${arc(r, a, a + 120)}" fill="none"/><text font-size="${size}" fill="#a9adb5"><textPath href="#${id}">${s}</textPath></text>`;
};

const TONE = { steel: ['#8f9297', '#f3f4f5', '#c3c5c9', '#84878d'], satin: ['#b4b6b9', '#ececed', '#d4d5d6', '#a9abaf'], grey: ['#5e6168', '#b4b7bc', '#8b8e94', '#55585f'], brass: ['#8c7040', '#f0ddb6', '#cdb48c', '#80653a'], copper: ['#6b3f2a', '#c98a66', '#a4694b', '#5c3422'] };
const stops = (l) => l.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join(''),
  DEFS = `<defs>${Object.entries(TONE)
    .map(([k, c]) => {
      const s = stops(c.map((q, i) => [[0, 0.3, 0.6, 1][i], q]));
      return `<linearGradient id="f-${k}V" x2="0" y2="1">${s}</linearGradient><linearGradient id="f-${k}H">${s}</linearGradient><linearGradient id="f-${k}" x2="1" y2="1">${stops([[0, c[1]], [1, c[0]]])}</linearGradient>`;
    })
    .join('')}
<linearGradient id="f-board" x2="1" y2=".25">${stops([[0, '#22242a'], [0.4, '#2f3138'], [1, '#5a5d66']])}</linearGradient>
<linearGradient id="f-shell" x2=".25" y2="1">${stops([[0, '#fbfcfc'], [0.5, '#dfe4e7'], [1, '#f2f4f5']])}</linearGradient>
<linearGradient id="f-face" x2="1" y2="1">${stops([[0, '#eceded'], [0.22, '#b3b5b8'], [0.42, '#d3d4d6'], [0.6, '#96989c'], [0.82, '#c4c6c8'], [1, '#e2e3e4']])}</linearGradient>
<radialGradient id="f-ink">${stops([[0.78, '#0a0c11'], [1, '#141821']])}</radialGradient>
<radialGradient id="f-bulb">${stops([[0, '#fff'], [0.62, '#fffaf0'], [1, '#ffdca4']])}</radialGradient>
<radialGradient id="f-glow">${stops([[0, '#fff6e4', 0.5], [1, '#fff6e4', 0]])}</radialGradient>
<radialGradient id="f-amber">${stops([[0, '#ffe0b0'], [0.25, '#ff9a3c'], [1, '#ff9a3c', 0]])}</radialGradient>
<radialGradient id="f-floor">${stops([[0, '#3c4048', 0.42], [0.6, '#3c4048', 0.2], [1, '#3c4048', 0]])}</radialGradient>
<radialGradient id="f-night" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="430">${stops([[0, '#262a34'], [1, '#12141a']])}</radialGradient>
<radialGradient id="f-dark">${stops([[0, '#3a3d45'], [1, '#111215']])}</radialGradient>
<radialGradient id="f-ball" cx=".42" cy=".36" r=".7">${stops([[0, '#fff', 0.1], [0.55, '#0a0b0e', 0], [0.86, '#0a0b0e', 0.5], [1, '#c9ced6', 0.55]])}</radialGradient>
<radialGradient id="f-spark">${stops([[0, '#fff', 0.9], [0.25, '#fff', 0.5], [1, '#fff', 0]])}</radialGradient>
<pattern id="f-knurl" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke="#2f3238" stroke-width=".7"/></pattern>
<clipPath id="f-one"><circle r="1"/></clipPath><clipPath id="f-win"><rect x="-360" y="-188" width="726" height="372" rx="9"/></clipPath></defs>`;

// ---------- the parts ----------
const at = (l) => l.map(([x, y, r]) => [x - 672, y - 480, ...(r == null ? [] : [r])]),
  OUT = soft(at([[283, 252, 14], [330, 207, 16], [442, 207, 18], [442, 252, 10], [456, 265, 8], [1048, 265], [1070, 285, 26], [1070, 622, 8], [1084, 642, 8], [1084, 694, 10], [1064, 715, 10], [936, 715, 8], [908, 690, 8], [437, 690, 8], [409, 715, 8], [294, 715, 10], [276, 694, 10], [276, 642, 8], [283, 622, 8], [283, 452, 4], [297, 446, 4], [297, 304, 4], [283, 298, 4]])),
  INNER = soft(at([[291, 256, 10], [334, 215, 12], [434, 215, 12], [434, 257, 8], [452, 274, 8], [1046, 274], [1061, 290, 20], [1061, 626, 8], [1075, 646, 8], [1075, 690, 8], [1060, 706, 8], [940, 706, 8], [912, 681, 8], [433, 681, 8], [405, 706, 8], [298, 706, 8], [285, 690, 8], [285, 646, 8], [291, 626, 8], [291, 458, 3], [302, 450, 3], [302, 300, 3], [291, 294, 3]])),
  WINDOW = soft(at([[306, 286], [1044, 286], [1044, 670], [306, 670]]), 11),
  PLATE = soft(at([[310, 241, 4], [330, 222, 4], [417, 222, 6], [424, 229, 6], [424, 257, 4], [408, 274, 4], [318, 274, 7], [310, 266, 6]]));
export { OUT, INNER, WINDOW, PLATE }; // also for the line drawing of the loading page, ../trace.mjs
const pic = (s) => `<g transform="translate(-672 -480)">${s}</g>`, // for parts given in the pixels of the picture itself
  arm = '<rect x="326" y="400" width="174" height="28" rx="13" fill="rgba(190,196,206,.2)" stroke="#b2b6be" stroke-width=".8"/><rect x="356" y="409" width="114" height="10" rx="5" fill="rgba(10,11,14,.35)" stroke="#9da1a9" stroke-width=".7"/>' + screw(340, 414, 6, 1) + screw(486, 414, 6, 1),
  spool = bar(-26, 26, 0, 4, 'steel') + bar(-24, 24, 0, 6, 'brass') + '<rect x="-18" y="-14.500" width="36" height="29" rx="2" fill="url(#f-copperV)"/>' + seq(17, (i) => `<path d="M${-16 + i * 2}-14V14" stroke="#4d2a1a" stroke-width=".6"/>`) + '<rect x="-20" y="-16" width="3.400" height="32" fill="#0d0e11"/><rect x="16.600" y="-16" width="3.400" height="32" fill="#0d0e11"/>',
  shaft = (y) => `<g transform="translate(0 ${y})">${bar(322, 344, 331, 6.5, 'brass')}${bar(324, 329, 331, 13, 'steel')}${bar(302, 324, 331, 11, 'grey')}${bar(303, 308, 331, 15, 'steel')}</g>`, // the end behind the glass
  knob = (y) =>
    `<g transform="translate(0 ${y})">${bar(293, 303, 331, 9, 'satin')}${bar(290, 294, 331, 14, 'steel')}<rect x="269" y="307" width="22" height="48" rx="2.500" fill="url(#f-greyV)" stroke="#2b2d33" stroke-width=".6"/><rect x="271" y="308" width="18" height="46" fill="url(#f-knurl)" opacity=".8"/></g>`;
const SHEET = {
  floor: '<ellipse cx="8" cy="238" rx="560" ry="26" fill="url(#f-floor)"/>',
  back: `<path d="${OUT}" fill="#d3d9dd" stroke="#8d959c" stroke-width="1.4"/>`,
  rim: `<path d="${OUT}" fill="none" stroke="#c3cacf" stroke-width="2"/>`,
  board: `<path d="${WINDOW}" fill="url(#f-board)" stroke="#22242a" stroke-width="14"/>`,
  // everything that lies on the board
  works:
    '<g clip-path="url(#f-win)"><g fill="none" stroke="rgba(232,235,240,.34)" stroke-width=".8"><circle r="227"/><circle r="294"/><path d="M200 0H324M-200 0H-324M236-42L304-34M236 42L304 34M-236-42L-304-34M-236 42L-304 34"/><circle cx="227" r="3"/><circle cx="-227" r="3"/></g>' +
    pic('<g fill="none" stroke="#7b7f89" stroke-width="1.300"><path d="M330 414L348 396V372L372 352H398M354 560V392L368 376H400M345 560V590H385M520 640L470 590H420M832 582L850 600H896M985 372H1002L1014 384V402"/></g>') +
    '<circle r="172" fill="#0b0c0f"/>' +
    [-90, 90].map((m) => `<path d="${arc(182.5, m - 40, m + 40)}" fill="none" stroke="rgba(205,209,214,.62)" stroke-width="20"/>${[-31, 31].map((a) => screw(...pt(182.8, (m + a) * D), 6, 1)).join('')}${[-10, 0, 10].map((a) => `<rect x="-3.500" y="-193" width="7" height="20" transform="rotate(${m + a})" fill="${a ? '#d4d5d6' : '#dcdddf'}"/>`).join('')}`).join('') +
    [39, 141].map((a) => `<g transform="translate(${pt(180, a * D)}) rotate(${a})">${spool}</g>`).join('') +
    pic(
      [[0, 0], [0, 136], [519, 0], [519, 136]].map((p) => `<g transform="translate(${p})">${arm}</g>`).join('') +
        // the glass cylinder with its lever, and the latch
        `${bar(400, 440, 376, 5, 'brass')}<rect x="401" y="367" width="34" height="18" rx="2" fill="rgba(220,225,230,.45)" stroke="#d5d8dc" stroke-width=".7"/>${bar(394, 403, 376, 10.5, 'steel')}<path d="${soft([[450, 368], [494, 378], [500, 384], [492, 387], [450, 384]], 3)}" fill="rgba(210,214,220,.55)" stroke="#d5d8dc" stroke-width=".7"/><rect x="435" y="341" width="20" height="50" rx="9" fill="url(#f-satinH)" stroke="#6d7077" stroke-width=".6"/>${screw(445, 351)}${screw(445, 381)}` +
        `<path d="${soft([[898, 582, 5], [940, 582, 3], [940, 574, 3], [968, 574, 5], [968, 628, 5], [898, 628, 5]], 4)}" fill="url(#f-satin)" stroke="#55585f" stroke-width=".7"/><path d="${soft([[912, 590], [952, 590], [952, 602], [938, 602], [938, 612], [926, 612], [926, 624], [906, 624], [906, 612], [914, 606]], 3)}" fill="#c9cbce" stroke="#6d7077" stroke-width=".7"/><rect x="944" y="600" width="18" height="22" rx="3" fill="#6d7079"/><rect x="949" y="604" width="8" height="14" rx="2" fill="#26282d"/>${bar(886, 900, 612, 4, 'brass')}${screw(907, 590, 3.8)}${screw(962, 581, 3.8)}` +
        `<circle cx="330" cy="310" r="26" fill="url(#f-amber)"/><circle cx="330" cy="310" r="7" fill="#ffd9a4" stroke="#97794c" stroke-width="2"/>${screw(334, 650, 7, 1)}${screw(1019, 310, 7, 1)}${screw(1017, 650, 7, 1)}`,
    ) +
    '<path d="M60-200L-120 200H380V-200Z" fill="#fff" opacity=".04"/></g>',
  // the rods that run from the top edge into the glass
  rods: pic(shaft(0) + shaft(89) + col(494, 322, 372, 3.4, 'steel') + col(494, 370, 382, 4.6, 'brass') + col(494, 298, 324, 8, 'steel') + seq(8, (i) => `<path d="M486 ${301 + i * 2.8}H502" stroke="#4b4e55" stroke-width=".9"/>`) + col(494, 270, 298, 13, 'satin') + col(494, 289, 294, 16, 'steel') + col(550, 274, 295, 9, 'grey') + col(550, 295, 307, 6, 'steel')),
  // the night of the open dial, in the glass
  night: `<path d="${WINDOW}" fill="url(#f-night)"/>`,
  front:
    `<path d="${OUT}${WINDOW}" fill="url(#f-shell)" fill-rule="evenodd" stroke="#8d959c" stroke-width="1.4"/><path d="${INNER}" fill="none" stroke="#b3babf" stroke-width=".9"/><path d="${INNER}" fill="none" stroke="#fff" stroke-width="1.6" transform="translate(1.4 1.600)" opacity=".8"/><path d="${WINDOW}" fill="none" stroke="#fff" stroke-width="2"/>` +
    pic(
      `<rect x="1050" y="430" width="6" height="180" fill="#3f424a"/><rect x="456" y="272" width="470" height="6" fill="#5b5f67"/><rect x="615" y="675" width="290" height="9" fill="#26282d"/>${col(494, 251, 266, 17, 'grey')}<rect x="477" y="253" width="34" height="11" fill="url(#f-knurl)"/>${col(494, 266, 271, 17, 'steel')}${col(550, 255, 270, 6.5, 'satin')}${col(550, 270, 274, 14, 'steel')}${knob(0)}${knob(89)}` +
        `<rect x="951" y="262" width="90" height="27" rx="2.500" fill="url(#f-satinV)" stroke="#7d8085" stroke-width=".7"/><path d="M959 277H973" stroke="#26282d" stroke-width=".8"/><path d="M976 274.500H981L978.500 279Z" fill="#26282d"/><rect x="1043" y="323" width="28" height="88" rx="2.500" fill="url(#f-satinH)" stroke="#7d8085" stroke-width=".7"/><path d="M1058.500 324V410" stroke="#7d8085" stroke-width=".8"/>${screw(1051, 337, 3.6)}${screw(1051, 398, 3.6)}` +
        [[453, 283], [921, 279], [333, 698], [395, 698], [955, 698], [1019, 698], [1066, 660]].map(([x, y]) => screw(x, y, 4.4)).join(''),
    ),
  plate: `<path d="${PLATE}" fill="url(#f-satin)" stroke="#8d9096" stroke-width="1"/><text x="-305" y="-225.500" text-anchor="middle" font-size="18.500" class="name">ARCHIVES</text>`,
};
/** The five layers of the core. The warm metals are variables: they turn to silver as the core opens into the dial. */
const LAYER = [
  () =>
    ring(136, 171, 'url(#f-ink)') + line(171, '#8b8e94', 1.4) + line(136, '#c9cbce', 1.6) + ticks(139.5, 180, 2, '#a9adb5') + ticks(141, 36, 5, '#a9adb5', 0.05) +
    lettering('CORE 01 / ISSAC TING / NYC 2026', 160, -62, 6) + lettering('ROTATE  0.5 DEG  SIX STATIONS', 152.5, -61, 4.4) + lettering('DIAL RING', 161, 18, 4.6) + lettering('KEEP CLEAR OF ROTOR', 158, 66, 4.4) + lettering('PRODUCT DESIGN', 159, 108, 4.4) + lettering('PRODUCT  SYSTEMS  RESEARCH  MAKING', 159, 206, 4.4) +
    `<path d="${arc(152, 152, 208)}" fill="none" stroke="#a9adb5" stroke-width=".7"/>${seq(12, (i) => `<g transform="rotate(${i * 30})" style="stroke:${i ? '#d3d5d8' : '#ffa03c'}"><path d="M0-${i ? 159 : 162}V-143" stroke-width="2"/><circle cy="-143" r="1.200" stroke-width="2"/></g>`)}` +
    ring(86, 103, 'rgba(185,190,199,.28)') + line(86, '#8f939b', 0.8) + line(103, '#a7abb3', 0.8) + [35, 145, 215, 325].map((a) => { const [x, y] = pt(99, a * D); return `<circle cx="${x}" cy="${y}" r="15" fill="rgba(185,190,199,.22)" stroke="#8f939b" stroke-width=".7"/>${screw(x, y)}`; }).join(''),
  () =>
    ring(107, 135, 'rgba(190,196,206,.3)') + ticks(129.5, 150, 6, '#7d8189', 0.5) + ring(117, 125, '#c9cacc') + ring(109, 117, '#0b0c0e') + line(109, '#c9cbce', 1.5) + line(117, '#e4e5e7', 0.8) + line(133.5, '#c9cbce', 1.2) +
    `<g class="spokes">${seq(6, (i) => `<g transform="rotate(${i * 60})"><path d="M0-103V-76" style="stroke:#d3d5d8" stroke-width="3.400"/><circle cy="-84" r="3.200" fill="#d5d7da"/><circle cy="-76" r="3.800" fill="#6b6e76"/></g><path d="M0-108V-78" transform="rotate(${i * 60 + 30})" stroke="#777a82" stroke-width="2.200"/>`)}</g>` +
    // the brushed face; its light stays where it is while the rotor turns
    `<g class="face"><g class="still">${ring(101, 154, 'url(#f-face)')}</g>${seq(26, (i) => line(102 + i * 2, i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(20,22,26,.09)', 0.6))}${ring(124, 127.2, '#0c0d10')}${ring(107.5, 110.4, '#0c0d10')}${line(133.5, '#0c0d10', 1.2)}${line(127.8, 'rgba(255,255,255,.6)', 0.7)}${line(111, 'rgba(255,255,255,.6)', 0.7)}${ticks(130.5, 180, 2.4, '#2a2c31', 0.16)}${seq(12, (i) => `<g transform="rotate(${i * 30 + 15})">${screw(0, -145.5, 2.8)}<path d="M-11-112V-117H11V-112M0-117V-123" fill="none" stroke="rgba(25,27,32,.5)" stroke-width=".6"/></g>`)}</g>`,
  () =>
    ring(50, 85, '#2c2f36') + line(84.5, '#6d7079', 1.6) + ring(76, 83, '#4d5058') +
    `<g class="turn">${ticks(70.5, 120, 6, '#5a5d65', 0.5)}${[[69, 75, 20, 78, 0], [69, 75, 110, 160, 1], [69, 75, 205, 262, 0], [69, 75, 285, 340, 1], [61, 67, -30, 48, 1], [61, 67, 60, 142, 0], [61, 67, 158, 236, 1], [61, 67, 250, 318, 2], [55, 60, 8, 84, 0], [55, 60, 98, 176, 1], [55, 60, 190, 262, 2], [55, 60, 276, 352, 1]].map(([a, b, c, d, m]) => sector(a, b, c, d, ['#8b8e94', '#5a5d65', '#d4d5d6'][m])).join('')}${ring(52, 56, '#08090b')}${[48, 136, 227, 318].map((a, i) => screw(...pt(i % 2 ? 60 : 73, a * D), 4)).join('')}</g>` +
    [-74, 74].map((x) => `<rect x="${x - 9}" y="-13" width="18" height="26" rx="2" fill="#0d0e11" stroke="#3a3d44" stroke-width=".7"/>${screw(x, -7, 2.7)}${screw(x, 7, 2.7)}`).join('') +
    [-71, 71].map((y) => `<rect x="-11" y="${y - 2.5}" width="22" height="5" style="fill:#dcdddf"/>`).join('') + '<path class="tip" d="M0-96L5-86H-5Z" fill="#d3161f"/><path d="M0-86V-74" stroke="#c9cbce" stroke-width="1.400"/>',
  () =>
    ring(20, 52, '#0a0b0d') +
    `<g class="wind">${ring(44, 49.5, 'none', 'style="stroke:#c4c6c9"')}${ticks(46.75, 150, 5.5, 'rgba(20,14,12,.45)', 0.35)}<circle r="42.500" fill="none" style="stroke:#dcdddf" stroke-width="2"/>${seq(4, (i) => `<g transform="rotate(${i * 90 + 12})"><path d="M-5.500-52H5.500L5-41H-5Z" style="fill:#dcdddf" stroke="#2f2a22" stroke-width=".5"/>${screw(0, -46.5, 2.5)}</g><path d="M0-53V-36" transform="rotate(${i * 90 + 57})" style="stroke:#d3d5d8" stroke-width="4"/>`)}</g>`,
  () =>
    ring(26, 39, '#0c0d0f') + line(39, '#c9cbce', 1.4) + `<g class="iris">${seq(6, (i) => sector(29, 37, i * 60 + 8, i * 60 + 44, i % 2 ? '#8b8e94' : '#3f424a'))}</g>` +
    '<circle r="27" fill="#101114"/>' + line(26, '#8b8e94', 1) + line(19, '#2f3238', 5) + '<g class="bulb"><circle r="34" fill="url(#f-glow)"/><circle r="13.500" fill="url(#f-bulb)"/></g>' + '<circle r="14.500" fill="none" style="stroke:#d3d5d8" stroke-width="2.600"/>',
];

// ---------- the drawing on the page ----------
/** Where each sheet stands, from the back to the front. */
const DEPTH = [['floor', 0], ['back', -0.34], ['rim', -0.1], ['rim', 0.14], ['rim', 0.38], ['board', 0], ['works', 0.05], ['rods', 0.22], ['night', 0.56], ['front', 0.62], ['plate', 0.7]],
  STAND = [0.37, 0.33, 0.36, 0.4, 0.6]; // the layers of the core, over its root
const picture = (r) => (r.img ? `<image href="media/${r.img}.webp" x="-1" y="-1" width="2" height="2" preserveAspectRatio="xMidYMid slice" clip-path="url(#f-one)"/>` : `<circle r="1" fill="#22252b"/><text font-size=".58" y=".2" text-anchor="middle" class="name" fill="#fff4e2">${esc(r.code)}</text>`),
  gloss = '<circle r="1.010" fill="url(#f-ball)"/><circle cx="-.34" cy="-.4" r=".3" fill="url(#f-spark)"/>';

export function drawing(host) {
  host.innerHTML = `${DEFS}<g class="body">${DEPTH.map(([k]) => `<g data-k="${k}">${SHEET[k]}</g>`).join('')}</g><rect class="dark" width="100%" height="100%" fill="url(#f-full)"/><defs><radialGradient id="f-full" gradientUnits="userSpaceOnUse">${stops([[0, '#3a3d45'], [1, '#111215']])}</radialGradient></defs>
<g class="halo"><g></g></g>${LAYER.map((f, i) => `<g class="layer">${f()}</g>${i === 1 ? '<g class="pods"></g>' : ''}`).join('')}<g class="orb"><g></g><g></g>${gloss}</g>`;
  const $ = (q) => host.querySelector(q),
    sheets = [...host.querySelectorAll('.body > g')],
    layers = [...host.querySelectorAll('.layer')],
    [body, dark, halo, orb, pods, turn, wind, iris, bulb, face, still, spokes, full, tip] = ['.body', '.dark', '.halo', '.orb', '.pods', '.turn', '.wind', '.iris', '.bulb', '.face', '.still', '.spokes', '#f-full', '.tip'].map($),
    night = sheets[DEPTH.findIndex(([k]) => k === 'night')],
    // the lenses must lie over every layer, but turn with the second one
    show = (e, o) => {
      e.style.display = o > 0.002 ? '' : 'none';
      e.style.opacity = o;
    };
  layers[4].after(pods);
  // contours behind the dial
  halo.firstChild.innerHTML = seq(5, (k) => `<path d="M${Array.from({ length: 181 }, (_, i) => { const a = i * 2 * D, w = 1 + 0.16 * Math.sin(a * 2 + 0.4) + 0.12 * Math.sin(a * 3 + 1.9 + k * 0.05) + 0.05 * Math.sin(a * 7 + k * 0.3) + 0.03 * Math.sin(a * 13 + 2) + k * 0.035; return pt(222 * w, a).join(' '); }).join('L')}Z" fill="none" stroke="#c3cad6" stroke-width=".9"/>`);
  let W = 1, H = 1, eye = null;
  /** The camera of stage.js, as numbers: right, up and towards the viewer. */
  function stand(pose, a, e, w, h) {
    W = w;
    H = h;
    const ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
    eye = { ...pose, r: [ca, 0, -sa], u: [-sa * se, ce, -ca * se], f: [sa * ce, se, ca * ce] };
  }
  const dot = (v, x, y, z) => v[0] * (x - eye.x) + v[1] * (y - eye.y) + v[2] * (z - eye.z),
    unit = (x, y, z) => H / (2 * Math.tan(10 * D) * Math.max(2, eye.d - dot(eye.f, x, y, z)));
  /** A point of the device, in the window. */
  const spot = (x, y, z) => {
    const k = unit(x, y, z);
    return [W / 2 + dot(eye.r, x, y, z) * k, H / 2 - dot(eye.u, x, y, z) * k];
  };
  /** Stands a group at depth z, s times its size, with its x and y in hundredths. */
  function put(e, z, s = 1) {
    const k = unit(0, 0, z), [x, y] = spot(0, 0, z), n = (v) => +v.toFixed(4), c = (k * s) / 100;
    e.setAttribute('transform', `matrix(${n(c * eye.r[0])} ${n(-c * eye.u[0])} 0 ${n(c * eye.u[1])} ${n(x)} ${n(y)})`);
  }
  const spin = (e, a) => e.setAttribute('transform', `rotate(${((a * 180) / Math.PI).toFixed(2)})`);
  let cur = null;
  return {
    stand,
    spot,
    fill(list) {
      pods.innerHTML = list.map((r) => `<g><circle r="1.160" fill="#08090b"/>${picture(r)}<circle class="dim" r="1.010" fill="#0b0c0e"/><g class="ball">${gloss}</g><circle r="1.080" fill="none" style="stroke:#d3d5d8" stroke-width=".17"/><circle r="1.170" fill="none" stroke="#1a1c20" stroke-width=".05"/></g>`).join('');
    },
    show(r) {
      const [a, b] = orb.children;
      a.innerHTML = cur ? b.innerHTML : picture(r);
      b.innerHTML = picture(r);
      cur = r;
    },
    draw(P, { N, full: over, dial, OUT }) {
      const q = ease(clamp((P.dial - 0.12) / 0.8)),
        root = dial.z * q,
        size = mix(1, dial.k, q);
      // the body, sheet by sheet
      const v = ease(clamp((P.dial - 0.1) / 0.5));
      body.style.display = over && P.dial > 0.62 ? 'none' : '';
      sheets.forEach((e, i) => put(e, DEPTH[i][1] - (DEPTH[i][0] === 'plate' ? 0.14 * P.press : 0)));
      show(night, over ? 0 : v);
      show(dark, over ? v : 0);
      const c = spot(0, 0, root);
      for (const [k, n] of [['cx', c[0]], ['cy', c[1]], ['r', Math.max(W, H) * 0.7]]) full.setAttribute(k, n.toFixed(1));
      put(halo, over ? 0.82 : 0.58, over ? 1.25 : 1);
      over ? halo.removeAttribute('clip-path') : halo.setAttribute('clip-path', 'url(#f-win)');
      show(halo, clamp((P.dial - 0.45) / 0.55) * 0.3);
      spin(halo.firstChild, -P.ang * 0.3);
      // the core
      const grow = [0.3, 0.13, 0.2, 0.62, 0.72].map((g) => size * (1 + g * q));
      layers.forEach((e, i) => put(e, root + STAND[i] * size + OUT[i] * P.open, grow[i]));
      // the second layer turns as a whole; the light on its brushed face does not
      layers[1].setAttribute('transform', `${layers[1].getAttribute('transform')} rotate(${((-P.ang * 180) / Math.PI).toFixed(2)})`);
      spin(still, P.ang);
      spin(turn, P.ang * 1.6);
      spin(wind, -P.ang * 0.5);
      spin(iris, P.ang * 2.4);
      show(face, clamp(q * 1.6 - 0.5));
      show(spokes, q < 0.5 ? 1 : 0);
      show(tip, 1 - q);
      show(bulb, 1 - q);
      // the lenses
      put(pods, root + 0.5 * size + OUT[1] * P.open, grow[1]);
      const lit = mix(0.1 + 0.45 * clamp(P.open), 1, q),
        turned = -P.ang / (TAU / N);
      [...pods.children].forEach((e, i) => {
        const off = Math.abs(((((i + turned + N / 2) % N) + N) % N) - N / 2),
          near = ease(clamp(P.grow * 1.6 - (Math.min(i, N - i) / N) * 1.2)),
          s = 12.4 * mix(1, (1.62 + 0.23 * clamp(1 - off)) * (N > 7 ? 0.9 : 1), q) * near * (N === 6 ? 1 : q),
          [x, y] = pt(117, (i * TAU) / N - P.ang);
        e.style.display = s > 0.05 ? '' : 'none';
        e.setAttribute('transform', `translate(${x} ${y}) scale(${s.toFixed(3)})`);
        e.querySelector('.dim').style.opacity = 1 - lit;
        e.querySelector('.ball').style.opacity = q;
      });
      // the large orb
      const m = ease(P.mix);
      show(orb, cur ? clamp(q * 4) : 0);
      put(orb, root + mix(0.55, 0.92, q) * size + OUT[4] * P.open, 100 * size * mix(0.135, 0.64, q) * (1 - 0.1 * Math.sin(m * Math.PI)));
      orb.children[1].style.opacity = m;
    },
  };
}
