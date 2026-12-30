// AROMA's opening picture: how supporters move between roles, people beside AI. Redrawn from Zac's figure for the paper.
// Sizes and weights are measured off that figure, on its own scale (a ring of 397). A role is [angle on the ring, colour];
// a circle is [radius, percentage or none]; an arrow is [from, to, width].
const ROLE = {
  Affirming: [-90, '#f2a53f'],
  Formulating: [-45, '#cfe8cf'],
  Reflecting: [0, '#6db36b'],
  Suggesting: [45, '#a2cdf6'],
  Exploring: [90, '#559df0'],
  Directing: [135, '#e5a3a3'],
  Reframing: [180, '#e8604f'],
  Relating: [225, '#fbe0bb'],
};
const SIDES = [
  {
    name: 'Human supporter',
    of: '4 datasets, 5,445 consecutive pairs',
    at: { Affirming: [51, 28], Formulating: [12], Reflecting: [75, 35], Suggesting: [12], Exploring: [100, 53], Directing: [48, 39], Reframing: [35, 13], Relating: [12] },
    go: 'Directing Reframing 7,Exploring Affirming 8,Reflecting Affirming 8,Reframing Affirming 8,Directing Affirming 8,Directing Reflecting 8,Affirming Reflecting 10,Directing Exploring 11,Reframing Directing 11,Reframing Reflecting 11,Exploring Reflecting 14,Reframing Exploring 20,Affirming Exploring 22,Reflecting Exploring 23',
  },
  {
    name: 'AI supporter, human seeker',
    of: '1 dataset, 1,586 consecutive pairs',
    at: { Affirming: [53, 15], Formulating: [9], Reflecting: [43], Suggesting: [26], Exploring: [112, 75], Directing: [39, 46], Reframing: [51], Relating: [12] },
    go: 'Reframing Exploring 6,Reflecting Exploring 6,Directing Exploring 7,Directing Reflecting 8,Affirming Reflecting 10,Affirming Exploring 11,Reframing Affirming 18,Reflecting Reframing 20,Suggesting Exploring 24',
  },
];
const R = 134,
  K = R / 397,
  n = (v) => +v.toFixed(1),
  mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const spot = (role) => ((a) => [R * Math.cos(a), R * Math.sin(a)])((ROLE[role][0] * Math.PI) / 180);

function arrow(at, from, to, width) {
  const a = spot(from),
    b = spot(to),
    w = Math.max(1.5, width * K * 0.8),
    head = 6 + w * 1.15,
    c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.13, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.13], // every arrow bends to its own right, so a pair parts
    on = (t) => mix(mix(a, c, t), mix(c, b, t), t),
    find = (t, step, p, r) => { while (far(on(t), p) < r) t += step; return t; },
    t0 = find(0, 0.004, a, at[from][0] * K + 7),
    t1 = find(1, -0.004, b, at[to][0] * K + 6),
    tip = on(t1),
    t2 = find(t1, -0.004, tip, head * 0.8),
    neck = on(t2),
    p0 = on(t0),
    q = mix(mix(a, c, t0), mix(c, b, t0), t2), // the middle handle of the piece from t0 to t2
    k = Math.min(1, (width - 6) / 16),
    ink = `rgb(${[188, 191, 195].map((v, i) => Math.round(v + ([34, 36, 40][i] - v) * k ** 0.8)).join()})`,
    d = far(tip, neck),
    u = [(tip[0] - neck[0]) / d, (tip[1] - neck[1]) / d],
    base = [tip[0] - u[0] * head, tip[1] - u[1] * head],
    h = head * 0.52;
  return `<path d="M${p0.map(n)}Q${q.map(n)} ${neck.map(n)}" fill="none" stroke="${ink}" stroke-width="${n(w)}"/><path d="M${tip.map(n)}L${n(base[0] - u[1] * h)} ${n(base[1] + u[0] * h)}L${n(base[0] + u[1] * h)} ${n(base[1] - u[0] * h)}Z" fill="${ink}"/>`;
}
function role(at, name) {
  const [r0, share] = at[name],
    [x, y] = spot(name),
    r = r0 * K,
    small = r0 < 15,
    side = Math.abs(x) < 1 ? 0 : Math.sign(x),
    slant = side && Math.abs(y) > 1 ? 0.75 : 1,
    tx = x + side * (r * slant + 8),
    ty = side ? y + (y > 1 ? r * 0.7 + 8 : y < -1 ? -4 : 0) : y + Math.sign(y) * (r + 8),
    lines = share ? 2 : 1,
    top = side ? ty - (lines - 1) * 10 + 5 : y < 0 ? ty - (lines - 1) * 20 - 1 : ty + 13;
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${small && name === 'Suggesting' ? '#cfe4fb' : r0 < 10 ? '#fff' : ROLE[name][1]}" stroke="${small ? '#a5a8ad' : '#0c0d0e'}" stroke-width="1.2"/>${r0 < 10 ? '' : `<text x="${n(tx)}" y="${n(top)}" text-anchor="${['end', 'middle', 'start'][side + 1]}"${small ? ' class="few"' : ''}>${name}${share ? `<tspan x="${n(tx)}" dy="20">${share}%</tspan>` : ''}</text>`}`;
}
const side = (s) =>
  `<div><h2>${s.name}</h2><p>${s.of}</p><svg viewBox="-268 -200 536 422" aria-hidden="true">${s.go.split(',').map((g) => ((p) => arrow(s.at, p[0], p[1], +p[2]))(g.split(' '))).join('')}${Object.keys(ROLE).map((k) => role(s.at, k)).join('')}</svg></div>`;

export const aroma = `<div class="roles" role="img" aria-label="Two diagrams of how supporters move between eight roles. Human supporters move between many roles, and 53% of the time stay with Exploring. The AI supporter has fewer paths and stays with Exploring 75% of the time.">${SIDES.map(side).join('')}<ul>
<li><svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><circle cx="16.500" cy="9" r="6.500"/></svg>Circle: how often it appears</li>
<li><svg viewBox="0 0 24 24"><path d="M2 12h13" stroke-width="3"/><path d="M14 6l8 6-8 6z" fill="currentColor" stroke="none"/></svg>Arrow: how likely one leads to another</li>
<li><b>%</b>How often it follows itself</li></ul></div>`;

export const aromaCss = `.roles{container-type:inline-size;position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto;align-content:center;background:#fff;color:#0c0d0e;font:400 14px/1.4 'JetBrains Mono',monospace;padding:20px 12px 28px;row-gap:20px}
.roles>div{text-align:center;min-width:0}
.roles h2{font:600 16px/1.3 'JetBrains Mono',monospace;margin:0;letter-spacing:0}
.roles p{margin:4px 0 0;font-size:13px;color:#5d6167}
.roles>div>svg{display:block;width:100%;height:auto;margin-top:12px}
.roles text{font:600 17px 'JetBrains Mono',monospace;fill:#0c0d0e}
.roles tspan{font-weight:400}
.roles text.few{font-weight:400;font-size:16px;fill:#6b6f75}
.roles ul{grid-column:1/-1;list-style:none;margin:0;padding:0 12px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 24px;font-size:13px}
.roles li{display:flex;align-items:center;gap:8px}
.roles li svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.5}
.roles li b{width:20px;text-align:center}`;
