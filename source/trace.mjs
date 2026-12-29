// The line drawing that stands in the page while the device loads. build.mjs writes it into index.html, so it needs no script and no
// download, and site.css draws it, line by line. It stands exactly where the closed device will be. Units are the pixels of Zac's picture.
import { INNER, OUT, PLATE, WINDOW } from './js/flat.js';

const D = Math.PI / 180,
  at = (r, a) => [Math.sin(a * D) * r, -Math.cos(a * D) * r].map((n) => +n.toFixed(1)),
  arc = (r, a, b) => `M${at(r, a)}A${r} ${r} 0 0 1 ${at(r, b)}`,
  path = (d, more = '') => `<path d="${d}"${more}/>`,
  circle = (r, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}"/>`,
  rect = (x, y, w, h, r = 2.5) => `<rect x="${x - 672}" y="${y - 480}" width="${w}" height="${h}" rx="${r}"/>`,
  round = (n, f) => Array.from({ length: n }, (_, i) => f((i * 360) / n)),
  arm = (x, y) => rect(x, y, 174, 28, 13) + rect(x + 30, y + 9, 114, 10, 5);

// in the order in which they are drawn: from the outside in
const LINES = [
  path(OUT),
  path(INNER),
  path(WINDOW),
  path(PLATE),
  [331, 420].map((y) => rect(269, y - 24, 22, 48) + rect(291, y - 9, 12, 18) + rect(303, y - 11, 21, 22) + rect(324, y - 6.5, 20, 13)).join(''),
  rect(477, 251, 34, 20) + rect(543, 255, 13, 15) + rect(951, 262, 90, 27) + rect(1043, 323, 28, 88),
  arm(326, 400) + arm(845, 400) + arm(326, 536) + arm(845, 536),
  path('M-342-66L-324-84V-108L-300-128H-274M-318 80V-88L-304-104H-272M-327 80V110H-287M-152 160L-182 110H-252M160 102L178 120H224M313-108H330L342-96V-78'),
  `<g clip-path="url(#t-win)">${circle(227)}${circle(294)}</g>`,
  path([-90, 90].map((m) => `${arc(192.5, m - 40, m + 40)}L${at(172.5, m + 40)}A172.5 172.5 0 0 0 ${at(172.5, m - 40)}Z`).join('')),
  [39, 141].map((a) => `<g transform="translate(${at(180, a)}) rotate(${a})"><rect x="-20" y="-16" width="40" height="32" rx="2"/></g>`).join(''),
  circle(171) + circle(136),
  path(round(12, (a) => `M${at(159, a)}L${at(143, a)}`).join('')),
  circle(125) + circle(103),
  round(6, (a) => circle(18, ...at(117, a))).join('') + path(round(6, (a) => `M${at(99, a)}L${at(78, a)}`).join('')),
  circle(86) + circle(76),
  path([[72, 20, 78], [72, 110, 160], [72, 205, 262], [72, 285, 340], [64, -30, 48], [64, 60, 142], [64, 158, 236], [64, 250, 318]].map(([r, a, b]) => arc(r, a, b)).join('')),
  circle(52) + circle(42.5),
  circle(27) + circle(14.5),
];
const VB = 'viewBox="-672 -480 1344 756"';
export const TRACE = `<div id="trace" role="status" aria-label="Loading"><svg ${VB} aria-hidden="true"><clipPath id="t-win"><rect x="-360" y="-188" width="726" height="372" rx="9"/></clipPath>${LINES.map((l, i) => `<g style="--n:${i}">${l.replace(/<(path|circle|rect)(?![^>]*rx="9")/g, '<$1 pathLength="1"')}</g>`).join('')}</svg><svg class="sweep" viewBox="-180 -180 360 360" aria-hidden="true"><circle r="171" pathLength="1"/></svg></div>`;
