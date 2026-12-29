// The white linework on the device's front glass, after the reticle drawings Zac sent. One drawing for the 3D glass and the flat SVG.
// Coordinates are picture pixels from the middle of the core, y down. The window runs x -360..366, y -188..184; the dial covers r < 193.
const D = Math.PI / 180;
const n = (v) => +v.toFixed(2);
const at = (r, a) => `${n(r * Math.cos(a * D))} ${n(r * Math.sin(a * D))}`; // 0 is right, 90 is down
const arc = (r, a, b) => `M${at(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(r, b)}`;
const dot = (x, y, r) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const LINEWORK = []; // { d, w, o, dash, fill }
const line = (d, w, o = 1, dash) => LINEWORK.push({ d, w, o, dash });
const fill = (d, o = 1) => LINEWORK.push({ d, o, fill: true });

for (const s of [-1, 1]) {
  // s: left or right. m turns an angle measured on the right into one on this side; p is a polyline written for the right.
  const m = s > 0 ? 0 : 180, x = (v) => n(s * v), p = (...q) => q.map(([a, b], i) => `${i ? 'L' : 'M'}${x(a)} ${b}`).join('');
  line(arc(205, m - 54, m + 54), 0.9, 0.75);
  line(arc(225, m - 52, m + 52), 1.3, 0.7, [0.7, 4.3]);
  line(arc(248, m - 46, m - 12) + arc(248, m + 12, m + 46), 0.8, 0.55);
  line(arc(248, m - 9, m + 9), 2.6, 0.95);
  line(arc(300, m - 37, m + 37), 0.6, 0.4, [9, 14]);
  for (let a = -33, i = 0; a <= 33; a += 3, i++) { const long = i % 3 === 1; if (Math.abs(a) > 7) line(`M${at(long ? 260 : 264, m + a)}L${at(271, m + a)}`, long ? 1 : 0.7, long ? 0.85 : 0.55); }
  // the level line, its three squares and the chevron pairs
  line(p([200, 0], [232, 0]) + p([272, 0], [318, 0]), 1.2, 0.8);
  for (const v of [278, 288, 298]) fill(`M${x(v)} -4h${s * 5}v8h${-s * 5}Z`, 0.9);
  fill(dot(x(236), 0, 2.6));
  for (const k of [-1, 1]) {
    // diagonals from the corners, two weights, with a heavy stroke near the inner end and a split chevron
    line(p([362, k * 184], [186, k * 94]), 0.9, 0.7);
    line(p([346, k * 188], [184, k * 106]), 0.55, 0.45);
    line(p([232, k * 117.5], [210, k * 106.3]), 3, 0.95);
    fill(p([272, k * 132], [283, k * 137.6], [279, k * 145.4], [268, k * 139.8]) + 'Z' + p([288, k * 140], [299, k * 145.6], [295, k * 153.4], [284, k * 147.8]) + 'Z');
    // the bracket rails along the top and bottom
    line(p([128, k * 184], [156, k * 165], [300, k * 165], [318, k * 151], [366, k * 151]), 1, 0.7);
    line(p([172, k * 172], [296, k * 172]), 2.4, 0.85);
    line(p([150, k * 158], [262, k * 158], [272, k * 150]), 0.6, 0.45);
    // traces in from the side, stepped, each ending on a dot
    line(p([366, k * 92], [340, k * 92], [322, k * 74], [292, k * 74]), 1.4, 0.8);
    line(p([366, k * 101], [336, k * 101], [318, k * 83], [304, k * 83]), 0.8, 0.55);
    fill(dot(x(292), k * 74, 2.4) + dot(x(304), k * 83, 1.7));
  }
  // the nested housing on the side edge
  line(p([366, -52], [338, -52], [326, -40], [326, 40], [338, 52], [366, 52]), 2.2, 0.9);
  line(p([366, -44], [342, -44], [334, -36], [334, 36], [342, 44], [366, 44]), 0.9, 0.65);
  line(p([366, -36], [345, -36], [342, -33], [342, 33], [345, 36], [366, 36]), 0.7, 0.45, [6, 3]);
  for (const v of [-18, -9, 0, 9, 18]) line(p([318, v], [326, v]), 1.6, 0.8);
}
// top and bottom: the diamond on its two posts
for (const k of [-1, 1]) {
  fill(`M0 ${k * 185}l4 ${-k * 4}l-4 ${-k * 4}l-4 ${k * 4}Z`);
  line(`M-9 ${k * 181}V${k * 173}M9 ${k * 181}V${k * 173}`, 0.9, 0.8);
}

// Draw it on a 2D canvas whose origin is already at the middle of the core.
export function drawLinework(x) {
  x.save(); x.lineCap = 'butt'; x.lineJoin = 'miter';
  for (const { d, w, o, dash, fill: f } of LINEWORK) {
    const path = new Path2D(d);
    x.globalAlpha = o;
    if (f) { x.fillStyle = '#f2f4f7'; x.fill(path); } else { x.strokeStyle = '#f2f4f7'; x.lineWidth = w; x.setLineDash(dash ?? []); x.stroke(path); }
  }
  x.restore();
}
export const lineworkSVG = () => LINEWORK.map(({ d, w, o, dash, fill: f }) => (f ? `<path d="${d}" fill="#f2f4f7" opacity="${o}"/>` : `<path d="${d}" fill="none" stroke="#f2f4f7" stroke-width="${w}" opacity="${o}"${dash ? ` stroke-dasharray="${dash.join(' ')}"` : ''}/>`)).join('');
