// Industry Occupation Insights: each screen is one SVG whose viewBox is the pixel grid of the picture it replaces.
// Grey bars stand where the source was too blurred to read.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// text: x, baseline y, string, size; o = fill f, weight b, width w (fits the string to the original), anchor a, italic i, spacing s
const T = (x, y, s, z, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${z}" fill="${o.f || '#111318'}"${o.b ? ` font-weight="${o.b}"` : ''}${o.w ? ` textLength="${o.w}" lengthAdjust="spacingAndGlyphs"` : ''}${o.a ? ` text-anchor="${o.a}"` : ''}${o.i ? ' font-style="italic"' : ''}${o.s ? ` letter-spacing="${o.s}"` : ''} xml:space="preserve">${s.startsWith('<') ? s : esc(s)}</text>`;
const R = (x, y, w, h, f, r = 0, st, sw = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
const C = (x, y, r, f, st, sw = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
const P = (d, st, sw = 1, f = 'none', extra = '') => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const bar = (x, y, w, h = 6, f = '#c9ccd1') => R(x, y, w, h, f, h / 2);
// 24-unit line icons, centred on x, y
const ICONS = {
  bars: 'M6 20v-8M12 20V4M18 20v-6',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  brain: 'M12 5a3 3 0 0 0-6 .5a4 4 0 0 0-2 6a4 4 0 0 0 2 6.5a3 3 0 0 0 6 0zM12 5a3 3 0 0 1 6 .5a4 4 0 0 1 2 6a4 4 0 0 1-2 6.5a3 3 0 0 1-6 0M7 11h2M17 11h-2',
  chart: 'M3 3v16a2 2 0 0 0 2 2h16M7 14l4-5 3 3 5-6',
  trend: 'M22 7l-8.5 8.5-5-5L2 17M16 7h6v6',
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M21 5h-4M5 17v3',
  grip: 'M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01',
  x: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 6h16M4 12h16M4 18h16',
  down: 'M6 9l6 6 6-6',
  branch: 'M6 3v12M18 3a3 3 0 1 0 0 6a3 3 0 1 0 0-6M6 15a3 3 0 1 0 0 6a3 3 0 1 0 0-6M18 9a9 9 0 0 1-9 9',
  case: 'M3 7h18v13H3zM16 20V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v15',
  user: 'M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2',
  dollar: 'M12 3v18M16 6h-6a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7',
  refresh: 'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',
  chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
  funnel: 'M3 4h18l-7 8v7l-4-2v-5z',
  chat: 'M4 4h16v12H8l-4 4z',
  trash: 'M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 11v6M14 11v6',
  search: 'M10 3a7 7 0 1 0 0 14a7 7 0 1 0 0-14M21 21l-6-6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  check: 'M4 4h16v16H4zM8 12l3 3 5-6',
  sparkle: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  chev: 'M7 6l-6 6 6 6M13 6l-6 6 6 6',
};
const I = (name, x, y, size, col, sw = 2) =>
  `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})">${P(ICONS[name], col, sw)}</g>`;

const screens = {};
const add = (name, W, H, body, bg = '#fff') => {
  screens[name] = {
    w: W / 10,
    h: H / 10,
    css: `.scr-${name} svg{display:block;width:100%;height:100%;font-family:Inter,sans-serif;font-kerning:normal}`,
    html: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${R(0, 0, W, H, bg)}${body}</svg>`,
  };
};

// ---------- header: career path visualizer ----------
{
  const g = '#6b7280', ln = '#e5e7eb', blue = '#1a7fe8';
  let s = T(45, 20, 'Industry Occupation Insights', 22, { b: 700, w: 294 }) + T(45, 48, 'Drag modules from the sidebar to build your custom dashboard', 14, { f: g, w: 417 });
  s += R(1418, 10, 142, 32, '#fff', 8, ln) + I('menu', 1437, 26, 15, '#111318') + T(1448, 31, 'Dashboard Menu', 13.5, { w: 100 });
  s += R(46, 85, 237, 800, '#fff', 10, ln) + T(61, 113, 'Available Modules', 12.5, { b: 500, w: 100 });
  s += R(299, 85, 1261, 800, 'none', 10, ln) + R(323, 108, 1213, 780, '#fff', 8, ln);
  [['bars', 'Industry Overview', 130, 106, ['Trends, growth statistics, and key', 'metrics for specific industries'], 166, 136],
   ['users', 'Occupation Profile', 248, 105, ['Detailed insights about specific job', 'roles and requirements'], 172, 116],
   ['brain', 'Skills 360°', 365, 105, ['Comprehensive skills analysis and', 'development paths'], 171, 89],
   ['chart', 'Salary Comparison', 482, 105, ['Compare compensation across', 'roles, industries, and locations'], 155, 162],
   ['trend', 'Job Market Trends', 599, 106, ['Real-time job posting data and', 'demand forecasts'], 152, 90],
   ['spark', 'Technology Trend\nImpact', 716, 114, ['How emerging technologies are', 'affecting specific career paths'], 158, 148]].forEach(([ic, t, y, h, d, w1, w2]) => {
    s += R(61, y, 206, h, '#fff', 8, ln) + C(91, y + 30, 14.5, '#dbeafe') + I(ic, 91, y + 30, 18, blue);
    const l = t.split('\n');
    s += T(116, y + (l[1] ? 30 : 34), l[0], 13, { b: 500 }) + (l[1] ? T(116, y + 48, l[1], 13, { b: 500 }) : '');
    const dy = y + (l[1] ? 80 : 71);
    s += T(76, dy, d[0], 11.5, { f: g, w: w1 + (d[0].length > 32 ? 4 : 0) }) + T(76, dy + 15, d[1], 11.5, { f: g, w: w2 });
  });
  s += R(61, 842, 206, 43, '#fff', 8, ln) + C(91, 866, 12, '#dbeafe');
  s += C(37, 840, 22, '#fff', ln) + I('user', 37, 840, 22, '#374151');
  s += I('grip', 341, 126, 16, '#6b7280', 2.4) + I('x', 1518, 126, 16, '#6b7280');
  s += C(360, 164, 15, '#cfe3fc') + I('branch', 360, 164, 18, blue) + T(386, 169, 'Career Path Visualizer', 14.5, { b: 500, w: 141 });
  s += R(360, 209, 371, 680, '#fff', 8) + P('M730 209V860M360 347H731M360 597H731M360 818H731', ln);
  const head = (y, t, w) => T(382, y, t, 16, { b: 700, s: 0.4, w });
  s += head(246, 'CURRENT ROLE', 143) + T(382, 288, 'UX Designer', 15, { f: '#374151', w: 85 }) + T(382, 317, '$15,000 - $20,000', 18, { b: 700, w: 152 });
  s += R(648, 268, 59, 60, '#ffb900', 10) + T(677.5, 305, 'UD', 18, { b: 700, f: '#fff', a: 'middle' });
  s += head(384, 'TARGET ROLE', 128);
  [['Role', 'Senior UX Designer', 139], ['Salary', '$70,000 - $100,000', 130], ['Duration', '5 years', 52], ['Cost', '$5,000 - $10,000', 113], ['Success Rate', '80%', 30]].forEach(([k, v, w], i) => {
    const y = 423 + i * 37.2;
    s += T(382, y, k, 15, { f: '#4b5563' }) + T(707, y, v, 15, { b: 700, a: 'end', w });
  });
  s += head(635, 'PATH MILESTONES', 169) + C(404.5, 680, 22.5, '#6b7280') + I('case', 404.5, 680, 22, '#fff');
  s += T(442, 674, 'Gain 3-5 years of UX Design', 15, { b: 600, w: 199 }) + T(442, 696, 'experience', 15, { b: 600 });
  s += T(442, 719, 'Demonstrate expertise in user research,', 15, { f: g, w: 265 }) + T(442, 741, 'interaction design, and visual design', 15, { f: g, w: 240 });
  s += T(382, 795, 'Show 2 more milestones', 13, { f: '#4b5563', w: 143 }) + I('down', 537, 790, 14, '#4b5563') + head(856, 'KEY SKILL GAPS', 151);
  // map
  for (let x = 745; x <= 1500; x += 37.7) s += P(`M${x} 209V680`, '#f0f1f3');
  for (let y = 246; y <= 680; y += 37.5) s += P(`M745 ${y}H1499`, '#f0f1f3');
  s += P('M858 444H1386', '#cbdcf8', 3) + P('M858 444H1046L1159 585H1386', '#f8cccc', 3) + P('M858 444H1046', '#d9874a', 3) + P('M1046 444L1159 303H1386', '#fdbf2d', 3);
  s += C(857.5, 444, 4.5, '#000') + C(1386, 303, 4.5, '#fdbf2d') + C(1386, 444, 4.5, '#e5e7eb') + C(1386, 585, 4.5, '#e5e7eb');
  [[1059, 428.5], [1114.5, 359], [1177, 303]].forEach(([x, y]) => (s += C(x, y, 6, '#fff', '#fdbf2d', 2)));
  const lab = (x, y, t, w, f = '#4b5563') => T(x, y, t, 11, { f, a: 'middle', w });
  s += lab(857.5, 468, 'Current Role', 64, '#111318') + lab(1058.5, 410, 'Gain 3-5 years of UX Design experience', 202) + lab(1114.5, 340, 'Obtain UX Certification', 115) + lab(1177, 284, 'Lead UX projects and mentor junior designers', 230) + lab(1386, 289, 'Senior UX Designer', 100) + lab(1386, 430, 'Product Manager', 86, '#d1d5db') + lab(1386, 604, 'Software Engineer', 92, '#d1d5db');
  s += R(753, 563, 237, 108, '#fff', 4, ln) + T(764, 588, 'Career Tracks', 12, { b: 600, w: 82 });
  ['#eab308', '#3b82f6', '#ef4444'].forEach((c, i) => (s += R(764, 604 + i * 22.5, 30, 8, c, 4) + T(801, 612 + i * 22.5, `Track ${i + 1}`, 11, { f: '#374151' })));
  s += R(756, 692, 132, 21, '#000', 10.5) + C(770, 702, 4, '#eab308') + T(778, 706, 'Senior UX Designer', 11, { f: '#fff', w: 99 });
  s += R(894, 692, 117, 21, '#f3f4f6', 10.5) + C(906, 702, 4, '#3b82f6') + T(914, 706, 'Product Manager', 11, { w: 86 });
  s += R(1017, 692, 123, 21, '#f3f4f6', 10.5) + C(1030, 702, 4, '#ef4444') + T(1038, 706, 'Software Engineer', 11, { w: 92 });
  s += P('M745 724H1499', ln) + R(745, 740, 754, 30, '#000') + T(760, 759, 'CAREER PATH INSIGHTS', 11, { b: 700, f: '#fff', s: 1, w: 141 });
  s += R(760, 787, 354, 62, '#f9fafb', 6) + R(1130, 787, 354, 62, '#f9fafb', 6);
  s += C(785.5, 818, 15, '#22c55e') + I('dollar', 785.5, 818, 17, '#fff') + T(815, 808, 'SALARY GROWTH', 11, { f: g, s: 0.8, w: 92 }) + T(815, 831, '$70,000 – $100,000', 17, { b: 700, w: 188 });
  s += C(1155.5, 818, 15, '#a855f7') + I('clock', 1155.5, 818, 17, '#fff') + T(1185, 808, 'TIME TO TRANSITION', 11, { f: g, s: 0.8, w: 128 }) + T(1185, 831, '5 years', 17, { b: 700, w: 73 });
  s += R(0, 862, 1600, 16, '#fff') + P('M0 862H1600', ln);
  add('ioi-hero', 1600, 878, s, '#f9fafb');
}

// ---------- industry trends dashboard ----------
{
  const g = '#6b7280', ln = '#e5e7eb', blue = '#007aff';
  let s = T(36, 60, 'Industry Occupation Insights', 20.5, { b: 700, w: 275 }) + T(36, 86, 'Drag modules from the sidebar to build your custom dashboard', 13.5, { f: g, w: 390 });
  s += R(1326, 50, 132, 31, '#fff', 7, ln) + I('menu', 1343, 65.5, 14, '#111318') + T(1354, 70, 'Dashboard Menu', 12.5, { w: 93 });
  s += R(36, 120, 222, 700, '#fff', 9, ln) + T(51, 147, 'Available Modules', 11.5, { b: 500, w: 94 });
  [['bars', 'Industry Overview', 163, ['Trends, growth statistics, and key', 'metrics for specific industries'], 93, 155, 127],
   ['users', 'Occupation Profile', 262, ['Detailed insights about specific job', 'roles and requirements'], 94, 161, 108],
   ['brain', 'Skills 360°', 361, ['Comprehensive skills analysis and', 'development paths'], 54, 159, 84],
   ['chart', 'Salary Comparison', 460, ['Compare compensation across', 'roles, industries, and locations'], 99, 144, 152],
   ['trend', 'Job Market Trends', 560, ['Real-time job posting data and', 'demand forecasts'], 96, 142, 83],
   ['spark', 'Technology Trend Impact', 659, ['How emerging technologies are', 'affecting specific career paths'], 130, 148, 139]].forEach(([ic, t, y, d, tw, w1, w2]) => {
    s += R(51, y, 193, 88, '#fff', 7, ln) + I(ic, 72, y + 23, 13, blue) + T(86.5, y + 27, t, 12, { b: 500, w: tw }) + T(65.5, y + 56, d[0], 10.5, { f: g, w: w1 }) + T(65.5, y + 70, d[1], 10.5, { f: g, w: w2 });
  });
  s += R(51, 761, 193, 32, '#f3f4f6', 7, ln) + I('trash', 105, 777, 13, '#4b5563') + T(123, 781, 'Clear Canvas', 12, { f: '#4b5563', w: 74 });
  s += R(274, 120, 1184, 700, 'none', 9, ln) + R(296, 142, 1140, 690, '#fff', 7, ln) + I('grip', 313, 159, 14, g, 2.4) + I('x', 1418.5, 159, 14, g);
  [[317, 541, 'Technology', 61, 328], [873, 541, '6 Months', 50, 884]].forEach(([x, w, t, tw, tx]) => (s += R(x, 177, w, 35, '#f9fafb', 7, ln) + T(tx, 199, t, 12.5, { w: tw }) + I('down', x + w - 18, 194.5, 14, g)));
  s += R(317, 233, 127, 35, blue, 7) + I('refresh', 337.5, 250.5, 13, '#fff') + T(359, 255, 'Refresh Data', 12.5, { f: '#fff', b: 500, w: 71 });
  s += R(455, 241, 96, 19, blue, 9.5) + I('chip', 469, 250.5, 10, '#fff') + T(478, 254, 'Enhanced AI', 10.5, { f: '#fff', b: 600, w: 63 });
  s += R(561, 241, 131, 19, blue, 9.5) + I('funnel', 575.5, 250.5, 10, '#fff') + T(585, 254, 'Filter Generic Skills', 10.5, { f: '#fff', b: 600, w: 98 });
  s += R(318, 290, 1097, 32, '#eef1f5', 7) + R(320, 292, 361, 28, '#f9fafb', 6);
  s += I('chart', 481, 306, 12, '#111318') + T(488, 310, 'Trends', 12, { w: 37 }) + I('bars', 842, 306, 12, g) + T(849, 310, 'Demand', 12, { f: g, w: 47 }) + I('chat', 1214, 306, 11, g) + T(1221, 310, 'Ask AI', 12, { f: g, w: 35 });
  s += R(318, 331, 1096, 500, '#fff', 9, ln) + I('chart', 346.5, 364, 15, '#111318') + T(363, 369, 'Industry Trends', 14.5, { b: 700, w: 112 }) + T(339, 395, 'Technology industry job trends over the 6months', 12, { f: g, w: 262 });
  s += R(339, 420, 1055, 262, '#f9fafb', 8);
  s += C(766, 450, 6, '#10b981') + T(775, 454, 'Job Postings', 13, { f: '#10b981', w: 80 }) + C(870, 450, 6, '#0ea5e9') + T(879, 454, 'Applications', 13, { f: '#0ea5e9', w: 76 });
  [469.5, 511.5, 553, 595].forEach((y) => (s += P(`M422 ${y}H1301`, '#e1e4e8', 1, 'none', ' stroke-dasharray="3 3"')));
  s += P('M422 469V637H1301V469', '#6b7280');
  ['1.6k|8k', '1.2k|6k', '800|4k', '400|2k', '0|0'].forEach((p, i) => {
    const [a, b] = p.split('|'), y = [469.5, 511.5, 553, 595, 636.5][i];
    s += P(`M417 ${y}H422M1301 ${y}H1306`, '#6b7280') + T(415, y + 4.5, a, 13, { f: '#4b5563', a: 'end' }) + T(1308, y + 4.5, b, 13, { f: '#4b5563' });
  });
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].forEach((m, i) => {
    const x = [422, 598, 774, 949.5, 1125, 1301][i];
    s += P(`M${x} 637V642`, '#6b7280') + T(x, 654, `${m} 2026`, 13, { f: '#4b5563', a: 'middle' });
  });
  const series = (c, ys) => {
    const [a, b, d, e, f, h] = ys;
    s += P(`M422 ${a}C480 ${a + 11} 540 ${b} 598 ${b}C657 ${b} 716 ${d + 2} 774 ${d}C832 ${d - 2} 891 ${e + 2} 949.5 ${e}C1008 ${e - 3} 1066 ${f + 4} 1125 ${f}C1184 ${f - 5} 1242 ${h + 6} 1301 ${h}`, c, 1.6);
    ys.forEach((y, i) => (s += C([422, 598, 774, 949.5, 1125, 1301][i], y, 2, c)));
  };
  series('#10b981', [517, 523, 517.5, 511.5, 501.5, 489.5]);
  series('#0ea5e9', [497, 518, 513.5, 508, 497, 481]);
  s += R(339, 702, 1055, 100, '#f3f5f9', 8) + I('trend', 360.5, 727, 14, '#10b981') + T(374, 732, 'Market Insight', 12.5, { b: 500, w: 83 });
  s += T(353, 760, 'The Technology industry is showing a 6% growth rate over the last 6months. Companies are increasing their hiring efforts, especially for roles requiring specialized', 12.5, { f: '#374151', w: 1002 }) + T(353, 781, 'skills.', 12.5, { f: '#374151' });
  add('ioi-board', 1500, 805, s, '#f9fafb');
}

// ---------- feedback repository ----------
{
  const g = '#6b7280', ln = '#e5e7eb';
  let s = R(0, 0, 209, 839, '#048a0b') + R(14, 180, 182, 24, '#036d08', 4);
  s += R(21, 27, 13, 13, 'none', 2, '#fff', 1.4) + P('M24 33l3 3 4-6', '#fff', 1.4) + T(47, 39, 'CC4 Repository', 14.5, { b: 700, f: '#fff', w: 112 }) + I('down', 170, 34, 13, '#fff');
  s += I('sparkle', 27, 77.5, 13, '#fff', 1.6) + T(47, 82, 'AI Assistant', 11.5, { f: '#fff', w: 62 });
  [['2023 Design Workshop Das...', 156], ['2023 Codesign Dashboard', 142], ['Dashboard Features', 107], ['RIT Results', 61]].forEach(([t, w], i) => (s += T(23.5, 118 + i * 26, t, 11.5, { f: '#fff', w, b: i === 3 ? 600 : 0 })));
  s += C(28, 811, 12, '#6b7280', '#fff', 1.4) + T(28, 815, 'C', 11, { f: '#fff', a: 'middle' }) + T(102, 813, 'Share', 11.5, { b: 600, f: '#fff' }) + I('bell', 155, 809, 13, '#fff') + I('chev', 183, 809, 11, '#fff');
  s += P('M209 62H1500', ln);
  const box = (x, w, t, tx, o = {}) => R(x, 18, w, 27, '#fff', 2, ln) + T(tx, 36, t, 11.5, o);
  [[231, 60, 'Stage(s)', 291, 86, 377, 220], [604, 57, 'Wishlist', 661, 86, 747, 219], [974, 43, 'Liked', 1017, 86, 1103, 220]].forEach(([x, w, t, x2, w2, x3, w3]) => {
    s += box(x, w, t, x + 7) + box(x2, w2, 'has any of', x2 + 7) + I('down', x2 + w2 - 14, 32, 12, '#374151') + box(x3, w3, 'Select an option', x3 + 6, { f: '#4b5563', w: 86 }) + I('down', x3 + w3 - 13, 32, 12, '#374151');
  });
  s += R(1337, 20, 48, 19, '#f3f4f6', 3) + T(1361, 33.5, 'Reset', 11, { f: g, a: 'middle' });
  [[231, 'Intake', '2', '#f9d2fd'], [547, 'Coaching', '8', '#cdf7d0'], [864, 'Preparation', '6', '#ffd3e0'], [1181, 'Intervention', '18', '#d1e2ff']].forEach(([x, t, n, c]) => (s += R(x, 68, 295, 104, c, 3) + T(x + 22, 98, t, 12.5) + T(x + 22, 141, n, 35, { b: 600, f: '#1d1f21' })));
  s += R(231, 194, 611, 355, '#fff', 3, ln) + R(864, 194, 612, 355, '#fff', 3, ln) + R(231, 570, 1245, 280, '#fff', 3, ln);
  // wedges, clockwise from 12 o'clock, shares in percent
  const wedges = (cx, cy, r, inner, parts, labR, turn = 0) => {
    let at = turn;
    parts.forEach(([v, c, l]) => {
      const p = (f, rr) => [cx + rr * Math.sin(f * 2 * Math.PI), cy - rr * Math.cos(f * 2 * Math.PI)].map((n) => n.toFixed(1)).join(' ');
      const a = at, b = (at += v / 100), big = b - a > 0.5 ? 1 : 0;
      const d = inner ? `M${p(a, r)}A${r} ${r} 0 ${big} 1 ${p(b, r)}L${p(b, inner)}A${inner} ${inner} 0 ${big} 0 ${p(a, inner)}Z` : `M${cx} ${cy}L${p(a, r)}A${r} ${r} 0 ${big} 1 ${p(b, r)}Z`;
      s += P(d, '#fff', 1.6, c);
      const [lx, ly] = p((a + b) / 2, labR).split(' ');
      s += T(+lx, +ly + 3.5, l || `${v}%`, 9.5, { a: 'middle', f: c === '#40454d' || c === '#1a6ee0' || c === '#dc0b3a' ? '#fff' : '#111318' });
    });
  };
  wedges(470.5, 371, 156.5, 0, [[7.7, '#40454d'], [7.7, '#1a6ee0'], [7.7, '#04dccf'], [23.1, '#f9d2fd'], [46.2, '#76ebe0'], [7.7, '#dc0b3a']], 103);
  wedges(1100.5, 371, 156.5, 79, [[18.2, '#4c78a8'], [9.1, '#f58518'], [18.2, '#e45756'], [9.1, '#72b7b2'], [9.1, '#54a24b'], [18.2, '#eeca3b'], [9.1, '#b279a2'], [9.1, '#ff9da6']], 118);
  const legend = (x, y, title, items, step) => {
    s += T(x, y, title, 11.5, { f: g });
    items.forEach(([t, c, w], i) => (s += C(x + 4.5, y + 17 + i * step, 2.6, c) + T(x + 13, y + 20.5 + i * step, t, 10, { f: '#4b5563', w })));
  };
  legend(707, 224, 'Type of client/role', [['Sunset occupations', '#40454d', 98], ['Fresh Graduates', '#1a6ee0', 82], ['Adjacent Roles', '#04dccf', 74], ['Career Switchers', '#f9d2fd', 85], ['Exploration', '#76ebe0', 55], ['Attaining career goal', '#dc0b3a', 102]], 14);
  legend(1334, 224, 'Liked', [['Save time researching', '#4c78a8', 109], ['Suggested Jobs', '#f58518', 80], ['Results', '#e45756', 37], ['Conversation Starter', '#72b7b2', 102], ['Job Availability', '#54a24b', 74], ['Insightful', '#eeca3b', 46], ['Industry Insights', '#b279a2', 82], ['Job Listings', '#ff9da6', 60]], 14);
  for (let i = 0; i <= 10; i++) s += P(`M${(419.5 + i * 94.4).toFixed(1)} 590V839`, ln);
  const y_ = '#fbc234', r_ = '#ee5079', b_ = '#4787cd', gr = '#6cc962';
  [['Smart Skills recommender by ...', 156, [[1, gr]]], ['Sharing', 0, [[1, b_]]], ['Input', 0, [[1, gr]]], ['Industry Relevance', 94, [[1, r_], [1, gr]]], ['Results', 0, [[3, y_], [1, r_], [4, b_], [2, gr]]], ['Training Recommendation', 128, [[1, y_], [1, gr]]], ['SSG Programs', 0, [[1, y_]]], ['Skills Focused', 0, [[1, y_], [1, r_], [1, b_]]], ['Skills Focus', 0, [[1, y_]]], ['Employer Information', 105, [[2, y_], [2, b_]]], ['Job Listings', 0, [[1, b_]]]].forEach(([t, w, parts], i) => {
    const y = 594 + i * 22.9;
    let x = 419.5;
    s += T(406, y + 12.5, t, 10, { f: g, a: 'end', w });
    parts.forEach(([n, c]) => ((s += R(x, y, n * 94.4, 17.5, c)), (x += n * 94.4)));
  });
  legend(1379, 598, 'Stage(s)', [['(Empty)', '#38bdf8'], ['Coaching', y_], ['Intake', r_], ['Interventions', b_], ['Preparation', gr]], 14);
  add('ioi-survey', 1500, 839, s);
}

// ---------- slide pieces ----------
const slideTitle = (x, y, w) => T(x, y, 'OCCUPATION/INDUSTRY INSIGHTS', 45, { b: 800, f: '#0b0b0c', w });
// the Accountant rating card; k scales the lettering, rows are the three signal baselines and the verdict
const rating = (x, xr, k, head, rows, rule, verdict, headW) => {
  const v = '#56469a';
  let s = T(x, head, `<tspan font-weight="700">Latest Occupation:</tspan> <tspan>Accountant</tspan>`, 13.2 * k, { f: '#1f2124', w: headW });
  [['trend', 'DEMAND', 'HIGH', '#10b26c', 62], ['sprout', 'GROWTH', 'LOW', '#d8141c', 61], ['node', 'STABILITY', 'MID', '#f7c948', 68]].forEach(([ic, t, val, c, w], i) => {
    const y = rows[i], cx = x + 11 * k, cy = y - 4.5 * k;
    if (ic === 'trend') s += I('trend', cx, cy, 20 * k, v, 2.4);
    else if (ic === 'sprout') s += P(`M${cx} ${cy + 8 * k}V${cy + k}C${cx - 8 * k} ${cy + 2 * k} ${cx - 9 * k} ${cy - 4 * k} ${cx - 9 * k} ${cy - 6 * k}C${cx - 3 * k} ${cy - 7 * k} ${cx} ${cy - 3 * k} ${cx} ${cy + k}C${cx} ${cy - 5 * k} ${cx + 4 * k} ${cy - 8 * k} ${cx + 9 * k} ${cy - 7 * k}C${cx + 9 * k} ${cy - k} ${cx + 5 * k} ${cy + 2 * k} ${cx} ${cy + k}`, v, 2 * k);
    else s += C(cx - 7 * k, cy, 2.6 * k, v) + P(`M${cx - 5 * k} ${cy}H${cx + 2 * k}`, v, 2 * k) + C(cx + 6 * k, cy, 4 * k, 'none', v, 2 * k);
    s += T(x + 27 * k, y, t, 12.8 * k, { b: 700, f: v, w: w * k }) + T(xr, y, val, 12.8 * k, { b: 700, f: c, a: 'end' });
  });
  return s + P(`M${x} ${rule}H${xr}`, '#8d80c4', 1.5) + T(x, verdict, 'OCCUPATION PROSPECTS', 12.8 * k, { b: 700, f: v, w: 171 * k }) + T(xr, verdict, 'GOOD', 12.8 * k, { b: 700, f: '#10b26c', a: 'end' });
};

// ---------- the three signals ----------
{
  const bg = '#42238f', hi = '#6aa84f', mid = '#e69138', lo = '#cc0000';
  let s = slideTitle(61, 83, 527);
  const col = (x, w) => R(x, 128, w, 458, bg);
  s += col(57, 324) + col(404, 324) + col(752, 324);
  const h = (x, y, t) => T(x, y, t, 23, { b: 700, f: '#fff' });
  const lines = (x, rows, o = {}) => rows.forEach(([y, t, w]) => {
    const rich = t.includes('[');
    s += T(x, y, rich ? '<tspan>' + t.replace(/\[/g, '</tspan><tspan font-weight="700">').replace(/\]/g, '</tspan><tspan>') + '</tspan>' : t, 18.5, { f: '#fff', w, ...o });
  });
  const tag = (x, y, t, c) => (s += T(x, y, t, 18.5, { b: 700, f: c }));
  s += h(73, 167, 'Demand') + h(420.5, 167, 'Growth') + h(768, 167, 'Stability');
  lines(73, [[197, 'Level of interest and need for', 265], [220, 'labour within a particular', 227], [243, 'occupation', 101]], { i: 1 });
  lines(420.5, [[197, 'Expansion or development of', 264], [220, 'the occupation over time', 224]], { i: 1 });
  lines(768, [[197, 'Overall steadiness and', 207], [220, 'reliability of the occupation', 246]], { i: 1 });
  tag(73, 301, 'High', hi); tag(73, 416, 'Mid', mid); tag(73, 508, 'Low', lo);
  lines(73, [[330, 'Substantial number of [job]', 232], [353, '[postings], [job vacancies] and', 259], [376, '[job applications]', 148], [445, 'Moderate numbers in the above', 286], [468, 'metrics', 67], [537, 'Low numbers in the above', 237], [560, 'metrics', 67]]);
  tag(420.5, 278, 'High', hi); tag(420.5, 393, 'Mid', mid); tag(420.5, 508, 'Low', lo);
  lines(420.5, [[307, 'Positive [employment change]', 266], [330, 'trend and a consistent or', 225], [353, 'growing [recruitment rate]', 229], [422, 'Mixed or modest employment', 268], [445, 'change trend and recruitment', 271], [468, 'rate', 35], [537, 'Negative employment change', 269], [560, 'trend and a low recruitment rate', 288]]);
  tag(768, 278, 'High', hi); tag(768, 370, 'Mid', mid); tag(768, 462, 'Low', lo);
  lines(768, [[307, 'Consistent or growing', 198], [330, '[employment level]', 165], [399, 'Moderate employment level', 250], [422, 'fluctuations', 105], [491, 'Significant and consistent', 233], [514, 'fluctuations in employment level', 290]]);
  [219, 566, 913.5].forEach((x) => (s += P(`M${x} 586V601`, bg, 2) + `<path d="M${x - 6} 598h12l-6 11z" fill="${bg}"/>`));
  s += R(57, 608, 1019, 98, bg) + T(566, 645, 'Occupation Prospects', 22, { b: 700, f: '#fff', a: 'middle', w: 246 });
  s += T(566, 684, `<tspan fill="${hi}">Good</tspan><tspan fill="#8e7cc3"> – </tspan><tspan fill="${mid}">Fair</tspan><tspan fill="#8e7cc3"> – </tspan><tspan fill="${lo}">Poor</tspan>`, 19.5, { b: 700, a: 'middle', w: 190 });
  s += R(1127, 129, 323, 588, '#fff', 0, '#8d7fe0', 1.5) + rating(1158.5, 1418, 1, 278, [315, 346, 377.5], 400, 430.5, 205);
  add('ioi-signals', 1500, 843, s);
}

// ---------- employment change by industry size ----------
{
  let s = slideTitle(60, 92, 522);
  s += R(1388, 24, 92, 90, '#fff', 14, '#5b6cf0', 6) + P('M1424 98V88c-10-6-15-14-15-24c0-15 11-24 25-24c13 0 23 9 23 22l5 11h-6v8q0 6-7 6h-6v11', '#111318', 4.5) + P('M1434 66c0-7 11-7 11 0c0 14-22 13-22-2c0-21 34-19 30 3', '#111318', 4);
  // the graph, traced in a 2x enlargement of the slide it came from
  const ink = '#111', box = '#1f77b4';
  let p = T(848, 90, 'Employment change/industry size across 2-digit SSICs', 40, { a: 'middle', w: 1108 }) + T(855, 131, '(excluding 2-digit SSICs with no size info)', 40, { a: 'middle', w: 842 });
  p += R(251, 153, 1213, 903, 'none', 0, '#333', 3.5);
  const Y = (v) => 719 - v * 5.71;
  [80, 60, 40, 20, 0, -20, -40].forEach((v) => (p += P(`M240 ${Y(v)}H251`, '#333', 3) + T(225, Y(v) + 12, v < 0 ? `−${-v}` : `${v}`, 33, { a: 'end' })));
  const X = (year) => 268.5 + (year - 1991) * 36.7;
  for (let year = 1991; year <= 2023; year++) p += P(`M${X(year)} 1057v10`, '#333', 3) + `<g transform="translate(${X(year) + 27} 1100) rotate(-57)">${T(0, 0, `${year}`, 33, { a: 'end', w: 82 })}</g>`;
  p += T(856, 1211, 'Year', 34, { a: 'middle' }) + `<g transform="translate(130 608) rotate(-90)">${T(0, 0, 'Employment change/2-digit SSIC industry size', 34, { a: 'middle', w: 784 })}</g>`;
  // per year from 1991: low whisker, box bottom, median, box top, high whisker (enlargement pixels)
  [[722, 720, 714, 709, 706], [745, 719, 711, 702, 681], [744, 718, 715, 693, 676], [739, 717, 716, 689, 644], [746, 717, 710, 695, 668], [741, 719, 715, 694, 689], [729, 717, 712, 695, 678], [763, 741, 727, 715, 678], [724, 720, 712, 700, 686], [722, 712, 702, 691, 674], [751, 729, 724, 703, 671], [731, 724, 720, 715, 706], [731, 724, 720, 715, 707], [726, 717, 712, 703, 688], [724, 712, 704, 695, 669], [724, 712, 703, 686, 649], [746, 714, 701, 683, 661], [758, 712, 694, 679, 653], [739, 721, 710, 703, 674], [739, 707, 702, 683, 656], [748, 712, 702, 681, 674], [739, 714, 702, 693, 671], [737, 713, 702, 686, 664], [739, 714, 700, 678, 634], [770, 724, 717, 695, 661], [748, 724, 717, 697, 664], [739, 721, 712, 703, 678], [737, 719, 712, 700, 673], [739, 720, 711, 695, 661], [817, 773, 739, 720, 671], [744, 723, 714, 701, 686], [746, 712, 693, 676, 634]].forEach(([lo, q1, med, q3, hi], i) => {
    const x = X(1991 + i);
    p += P(`M${x} ${lo}V${q1}M${x} ${q3}V${hi}M${x - 5} ${lo}h10M${x - 5} ${hi}h10`, box, 3) + R(x - 9.5, q3, 19, q1 - q3, 'none', 0, box, 3) + P(`M${x - 8} ${med}h16`, '#2ca02c', 3);
  });
  // outliers, per year
  const out = { 1991: [617, 631, 673, 676, 695, 732, 749], 1992: [653, 751], 1993: [567, 656], 1995: [485, 644, 659], 1996: [416, 639, 644], 1997: [455, 615, 627], 1998: [646, 671, 825], 1999: [619, 646, 822], 2000: [587, 649, 651], 2001: [619, 641, 817, 837], 2002: [683, 693, 746, 915], 2003: [692, 695, 749, 820], 2004: [663, 671, 673, 771], 2005: [636, 651], 2006: [592, 601, 632, 634], 2007: [487, 546, 598, 601, 615, 629], 2008: [350, 587, 621], 2009: [580, 649, 671, 776, 778, 859], 2010: [773], 2011: [592], 2012: [487, 649], 2013: [496], 2015: [651, 778], 2016: [766, 768, 783], 2017: [663, 798, 939], 2018: [759], 2019: [646], 2020: [1015], 2021: [649, 659], 2022: [194, 553] };
  Object.entries(out).forEach(([year, ys]) => ys.forEach((y) => (p += C(X(+year), y, 9.8, 'none', ink, 3.6))));
  p += C(1420, 180, 112.5, 'none', '#14f08a', 3.2) + C(1206, 717, 112.5, 'none', '#ff9d0a', 3.2) + C(1294, 996, 112.5, 'none', '#f31616', 3.2);
  p += P('M1423 180H1620M1320 699H1620M1362 997H1620', '#4b4b4b', 3, 'none', ' style="stroke-linecap:butt"');
  s += `<g transform="scale(.9375) translate(0 160) scale(.5)">${p}</g>`;
  s += R(77.5, 729, 601, 70, 'none', 0, '#a3a3a3') .replace('/>', ' stroke-dasharray="7 5"/>') + T(377.5, 772, 'Graph by Christine Yong (Data Engineer)', 22, { i: 1, a: 'middle', w: 472 });
  const note = (y, key, c, a, b, c2, wa, wb, wc) => {
    s += T(783, y, `<tspan font-weight="700" fill="${c}" text-decoration="underline">${key}</tspan><tspan> ${a}</tspan>`, 20.5, { w: wa }) + T(783, y + 29, b, 20.5, { w: wb });
    if (c2) s += T(783, y + 58, c2, 20.5, { w: wc });
  };
  note(237, 'High', '#00e273', '- Performs', 'higher than the', 'average', 166, 161, 88);
  note(470, 'Mid', '#ff9d0a', '- Performs similar', 'to the average', '', 232, 154);
  note(638, 'Low', '#f31616', '- Performs worse', 'than the average', '', 226, 182);
  s += R(1080, 162.5, 363, 280, '#fff', 0, '#7f8fe6', 1.5) + rating(1108.5, 1413.5, 1.175, 208, [252, 289, 325.5], 351.5, 387.5, 241);
  [[521, 'By examining the data we', 271], [552, 'have, we can gather', 235], [584, 'insights about the industries', 326], [615, 'and occupations to identify.', 323], [675, 'We can use empirical', 221], [703, 'evidence to help analyze', 287], [732, 'complex situations', 217]].forEach(([y, t, w]) => (s += T(1098, y, t, 22, { w })));
  s += R(0, 850, 1500, 34, '#f7f8fa') + P('M724 871H772', '#6b7280', 2);
  add('ioi-graph', 1500, 884, s);
}

// ---------- six modules ----------
{
  const g = '#6b7280', ln = '#e8ecf2', ind = '#4f46e5', green = '#22c55e', purple = '#a855f7', amber = '#ffb900', blue = '#3b82f6', teal = '#10b981';
  let s = '';
  // each module is drawn in a 3x enlargement of its corner of the original sheet
  const module = (x0, y0, w, h, title, ty, body, close = true) => {
    s += `<g transform="scale(.9375) translate(${x0} ${y0}) scale(.333333)">${R(10, 8, w, h, '#fff', 26, ln, 3)}${I('grip', 69, ty - 94, 26, '#b6bcc8', 2.6)}${close ? I('x', 1370, ty - 94, 32, '#111318') : ''}${T(57, ty, title, 37, { s: 0.6 })}${body}</g>`;
  };
  const t = (x, y, str, z, w, o = {}) => T(x, y, str, z, { w, ...o });
  const source = (x, y) => R(x, y, 225, 43, ind, 21) + I('eye', x + 31, y + 22, 24, '#fff') + t(x + 53, y + 29, 'View Data Sources', 18, 152, { f: '#fff', b: 500 });
  const dot = (x, y, c) => C(x, y, 22.5, c);
  const bullets = (x, y, rows, step) => rows.map(([str, w], i) => C(x, y + i * step - 6, 3, '#111318') + t(x + 14, y + i * step, str, 17, w)).join('');
  const pill = (x, y, w, str, bg = '#99f6e4', f = '#115e59') => R(x, y, w, 33, bg, 16.5) + t(x + 10, y + 22, str, 16, w - 20, { f });

  // career path
  let b = R(57, 212, 401, 960, 'none', 12, '#f3f4f6', 2);
  const hd = (y, str, w) => t(84, y, str, 18, w, { b: 800 });
  b += hd(257, 'CURRENT ROLE', 121) + t(84, 311, 'Data scientist', 18, 108) + t(84, 346, '$15,000 - $20,000', 19, 152, { b: 600 }) + R(369, 292, 62, 61, amber, 13) + T(400, 333, 'DS', 29, { f: '#fff', a: 'middle' });
  b += hd(438, 'TARGET ROLE', 111);
  [['Role', 'Senior Data Scientist', 36, 173], ['Salary', '$85,000 - $120,000', 52, 170], ['Duration', '5 years', 70, 61], ['Cost', '$5,000', 36, 60], ['Success Rate', '80%', 100, 37]].forEach(([k, v, kw, vw], i) => (b += t(84, 470 + i * 33.7, k, 17, kw) + t(430, 470 + i * 33.7, v, 17, vw, { a: 'end', b: 700 })));
  b += P('M84 652H430M84 905H430', '#dbe3ee', 3) + hd(709, 'PATH MILESTONE', 141) + dot(106, 756, '#6b7280') + t(139, 754, 'Title', 17, 36, { b: 700 }) + t(139, 782, 'Trends, growth statistics, and key', 17, 268) + t(139, 810, 'metrics for specific industries', 17, 234);
  b += t(84, 859, 'Show 2 more milestones', 17, 194) + I('down', 303, 853, 30, '#111318') + hd(962, 'KEY SKILL GAPS', 142) + t(84, 1009, 'Advance Data Modelling', 17, 200, { b: 700 }) + R(84, 1027, 327, 9, '#d4d4d8', 4) + R(84, 1027, 225, 9, amber, 4) + t(84, 1076, 'Show 5 more skills', 17, 148) + I('down', 256, 1070, 30, '#111318');
  for (let x = 545; x < 1340; x += 43.8) b += P(`M${x} 213V765`, '#f1f3f6', 2);
  for (let y = 258; y < 765; y += 43.8) b += P(`M502 ${y}H1350`, '#f1f3f6', 2);
  b += P('M632 489H1246', '#c7d9fb', 3.5) + P('M632 489H853L983 653H1246', '#f9c9c9', 3.5) + P('M632 489H853', '#d9925a', 3.5) + P('M853 489L983 325H1246', amber, 3.5) + C(632, 489, 6, '#000') + C(1246, 325, 6, amber) + C(1246, 489, 6, '#e5e7eb') + C(1246, 653, 6, '#e5e7eb');
  [[866, 471], [931, 390], [1003, 325]].forEach(([x, y]) => (b += C(x, y, 7, '#fff', amber, 2.5)));
  const nl = (x, y, str, w, f = '#4b5563') => t(x, y, str, 13.5, w, { a: 'middle', f });
  b += nl(632, 517, 'Current Role', 76, '#111318') + nl(866, 449, 'Develop Advanced Data Modeling Skills', 232) + nl(931, 367, 'Lead Data Science Projects', 163) + nl(1004, 303, 'Obtain Advanced Certifications', 181) + nl(1247, 309, 'Senior Data Scientist', 123) + nl(1247, 473, 'Business Intelligence Analyst', 172, '#d1d5db') + nl(1247, 676, 'User Experience (UX) Designer', 184, '#d1d5db');
  b += R(509, 628, 276, 127, '#fff', 6, ln, 2) + t(524, 657, 'Career Tracks', 14.5, 94, { b: 600 });
  ['#eab308', blue, '#ef4444'].forEach((c, i) => (b += R(524, 676 + i * 26, 33, 9, c, 4) + t(567, 686 + i * 26, `Track ${i + 1}`, 13.5, 42)));
  b += R(501, 804, 215, 23, '#000', 11) + C(513, 815, 5, amber) + t(525, 820, 'Senior Data Scientist', 13.5, 182, { f: '#fff' }) + C(752, 815, 5, ind) + t(765, 820, 'Business Analyst', 13.5, 138) + C(949, 815, 5, '#ef4444') + bar(961, 811, 22, 9, '#9ca3af') + t(989, 820, 'Designer', 13.5, 66);
  b += R(500, 858, 860, 402, 'none', 10, ln, 2) + R(500, 858, 860, 41, '#000', 8) + t(515, 885, 'INSIGHTS', 17, 80, { f: '#fff', b: 700 });
  [[518, 918, green, 'SKILL DEMAND', 124, [['Analysis of in-demand skills', 221], ['across various sectors to guide', 249], ['professional development', 205]]],
   [950, 918, purple, 'CAREER TRANSITIONS', 184, [['Insights into how to successfully', 259], ['navigate and pivot between', 219], ['different career paths', 173]]],
   [518, 1089, amber, 'INDUSTRY OUTLOOK', 172, [['Forecasts and expectations for', 247], ['job availability in emerging fields', 259]]],
   [950, 1089, ind, 'NETWORKING STRATEGIES', 221, [['Best practices for building and', 244], ['leveraging professional networks', 263], ['for career advancement', 190]]]].forEach(([x, y, c, h, hw, rows]) => {
    b += R(x, y, 414, 154, '#f9fafb', 4) + dot(x + 42, y + 42, c) + t(x + 84, y + 39, h, 16, hw, { b: 700 }) + rows.map(([str, w], i) => t(x + 84, y + 67 + i * 28.5, str, 17, w)).join('');
  });
  module(30, 30, 1410, 1402, 'Career Path Visualizer', 175, b + source(55, 1319), false);
  s += `<g transform="scale(.9375)">${I('x', 486, 53, 11, '#111318')}</g>`;

  // adjacent roles
  b = R(57, 207, 1326, 183, '#000', 6);
  const hex = (x, y) => `<path d="M${x} ${y - 19}l17 9.5v19L${x} ${y + 19}l-17-9.5v-19z" fill="#7c5cd6"/>` + P(`M${x} ${y - 8}a8 8 0 1 0 8 8`, '#fff', 3);
  b += hex(100, 248) + t(133, 257, 'User Experience Researcher', 24, 297, { f: '#fff', b: 600 }) + C(1350, 248, 13, 'none', green, 3) + t(76, 300, '$15,000 - $20,000', 18, 172, { f: green }) + t(76, 338, 'Niche Skills', 17, 95, { f: '#fff', b: 700 }) + t(76, 366, 'Data Analysis, Survey Design, Interviewing, A/B Testing, User Testing', 17, 534, { f: '#fff' });
  [[421, 464, 'UX Engineer', 129], [609, 652, 'UX Manager', 129]].forEach(([y, c, name, w]) => (b += R(57, y, 1326, 157, '#fff', 8, ln, 2) + hex(100, c) + t(133, c + 9, name, 24, w, { b: 600 }) + t(76, c + 51, '$15,000 - $20,000', 18, 172, { f: '#15803d' }) + t(76, c + 88, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididun', 17, 714)));
  b += R(57, 837, 1326, 420, 'none', 8, ln, 2) + R(57, 798, 1326, 40, '#000', 6) + t(71, 824, 'INSIGHTS', 17, 82, { f: '#fff', b: 700 }) + t(85, 897, 'In This Role: User Experience Researcher *', 28, 608, { b: 700 }) + t(85, 953, '$4500 - $7500', 28, 225, { f: '#16a34a' });
  for (let i = 0; i < 10; i++) b += R(85 + i * 109, 990, 105, 5, i < 7 ? '#16a34a' : '#d4d4d8', 2);
  b += bar(1219, 988, 34, 9, '#9ca3af') + t(1261, 998, 'skills matched', 15, 95);
  [[1043, 'Niche Skills', 97, 'Data Analysis, Survey Design, Interviewing, A/B Testing, User Testing', 534], [1120, 'Critical Core Skills', 151, 'Data Analysis, Survey Design, Interviewing, A/B Testing, User Testing', 534], [1196, 'Ideal Personality Traits', 194, 'Empathy, Patience, Organisation, Adaptability, Curiosity', 436]].forEach(([y, h, hw, body, w]) => (b += t(85, y, h, 17, hw, { f: ind, b: 700 }) + t(85, y + 28, body, 17, w)));
  module(560, 30, 1420, 1296, 'Adjacent Roles', 175, b);

  // occupational profile
  b = I('case', 71, 228, 29, ind) + t(105, 237, 'Software Engineer', 24, 194, { b: 600 }) + t(57, 287, 'Career Details, Etc, etc', 17, 182) + R(57, 320, 258, 48, '#f1f5f9', 8) + R(63, 325, 106, 38, '#fff', 6) + t(78, 350, 'Overview', 17, 76) + t(184, 350, 'Requirements', 17, 113, { f: '#475569' });
  const lists = [['Rising need for innovative software solutions', 355], ['Limited availability of qualified software engineers', 397], ['Increased integration of AI and machine learning in applications', 504]];
  b += t(57, 420, 'ROLE OVERVIEW', 26, 195, { f: ind }) + bullets(70, 475, lists, 29) + dot(89, 598, green) + t(131, 594, 'Compensation', 17, 121, { b: 700 }) + bar(131, 610, 58, 10, '#9ca3af') + t(197, 620, 'to', 17, 14) + bar(218, 610, 82, 10, '#9ca3af') + dot(762, 598, purple) + t(804, 594, 'Market Demand', 17, 131, { b: 700 }) + t(804, 620, 'Strong Demand', 17, 124);
  b += t(57, 682, 'Essential Skills', 17, 123, { b: 700 }) + pill(57, 701, 190, 'Version Control Systems') + pill(258, 701, 195, 'RESTful API Development') + pill(464, 701, 472, 'Continuous Integration/Continuous Deployment (CI/CD) Practices') + pill(947, 701, 201, 'Scrum and Agile Practices') + pill(1159, 701, 192, 'Cloud Services Expertise');
  b += t(57, 780, 'Workplace Culture', 17, 154, { b: 700 }) + bullets(70, 819, lists, 29) + source(57, 943);
  module(1060, 30, 1420, 1024, 'Occupational Profile', 175, b);

  // industry overview
  b = '';
  [[57, 'Growth Rate', 102, '+30%', 134, 'Yearly Industry Growth', 183], [509, 'Job Openings', 114, '+30%', 134, 'Open Positions', 119], [961, 'Avg Time to Fill', 122, '1 Week', 199, '', 0]].forEach(([x, h, hw, v, vw, f, fw]) => (b += R(x, 184, 422, 178, 'none', 16, '#f1f3f6', 2) + t(x + 24, 225, h, 17, hw, { b: 700 }) + t(x + 27, 290, v, 52, vw, { f: '#16a34a' }) + (f ? t(x + 24, 329, f, 16, fw) : '')));
  b += t(57, 418, 'GROWTH OUTLOOK', 22, 232, { f: ind, b: 700 }) + dot(87, 490, green) + t(129, 486, 'Risk Score', 17, 87, { b: 700 }) + t(129, 512, 'Low Risk', 17, 71) + dot(760, 490, purple) + t(802, 486, 'Opportunity Score', 17, 153, { b: 700 }) + t(802, 512, 'Low Opportunity', 17, 132);
  b += dot(87, 592, amber) + t(129, 588, 'Top Drivers', 17, 94, { b: 700 }) + bullets(141, 621, [['Increasing demand for data-driven decision making', 410], ['Shortage of skilled data science professionals', 366], ['Growing adoption of cloud computing and big data technologies', 511]], 24);
  b += dot(87, 737, ind) + t(129, 735, 'Forecast Summary', 17, 154, { b: 700 }) + t(129, 762, 'The data science job market in Singapore’s Information & Communications industry is expected to continue growing steadily, driven by increasing demand for data-', 16.5, 1258) + t(129, 791, 'driven insights and the adoption of advanced analytics technologies. However, the industry faces a persistent talent shortage, which may pose a risk for companies', 16.5, 1262) + t(129, 819, 'looking to fill these roles.', 16.5, 196) + source(55, 869);
  module(30, 540, 1410, 952, 'Industry Overview', 142, b, false);
  s += `<g transform="scale(.9375)">${I('x', 486, 561, 11, '#111318')}</g>`;

  // personality
  b = t(146, 264, 'RIASEC Profiling Test', 23, 240) + P('M136 235c-18 8-18 32 0 40M396 235c18 8 18 32 0 40', '#4b5563', 2);
  const pent = (r) => [0, 1, 2, 3, 4].map((i) => `${(264 + r * Math.sin((i * 2 * Math.PI) / 5)).toFixed(1)} ${(515 - r * Math.cos((i * 2 * Math.PI) / 5)).toFixed(1)}`);
  [38, 76, 114, 151].forEach((r) => (b += P(`M${pent(r).join('L')}Z`, '#e2e5ea', 2)));
  b += pent(151).map((p) => P(`M264 515L${p}`, '#e2e5ea', 2)).join('') + P('M264 390L351 491L297 562L197 611L184 493Z', ind, 3, 'rgba(79,70,229,.3)');
  [['0', 264, 357], ['1', 423, 469], ['2', 364, 652], ['3', 163, 652], ['4', 104, 469]].forEach(([n, x, y]) => (b += T(x, y, n, 16, { a: 'middle', f: '#4b5563' })));
  b += T(264, 519, '0', 13, { f: g }) + bar(266, 476, 12, 7) + bar(266, 438, 12, 7) + bar(270, 362, 14, 7);
  b += R(498, 199, 885, 501, 'none', 12, '#f3f4f6', 2) + R(525, 229, 190, 48, '#f1f5f9', 8) + R(530, 234, 90, 38, '#fff', 6) + t(545, 259, 'RIASEC', 16, 60, { b: 600 }) + t(635, 259, 'OCEAN', 16, 60, { f: '#475569' });
  b += t(524, 331, 'PERSONALITY INSIGHTS', 23, 286, { f: ind, b: 600 }) + t(524, 380, 'Career Fit', 16, 81, { b: 700 }) + bullets(537, 409, [['Creative, open-ended roles (Ideation, Design)', 362]], 29) + t(524, 438, 'Potential Risks', 16, 121, { b: 700 }) + bullets(537, 468, [['Missed deadlines, lack of follow-through', 323]], 29) + t(524, 530, 'Next Steps', 25, 126, { f: ind });
  [['Combine Insights: Look for patterns across multiple traits for nuanced guidance', 657], ['Test interventions: Try 1-2 suggested interventions in your current role', 584], ['Seek feedback: Discuss these insights with mentors or career counselors', 606], ['Monitor progress: Reassess periodically as you grow and change', 534]].forEach(([str, w], i) => (b += t(524, 578 + i * 29, str, 16, w, { b: 700 })));
  module(560, 540, 1420, 903, 'Personality', 169, b + source(57, 824));

  // skills graph
  b = R(69, 244, 63, 34, '#dbeafe', 17) + P('M85 256l-6 5 6 5M91 256l6 5-6 5', '#1d4ed8', 2) + t(100, 267, 'Skills', 15, 24, { f: '#1d4ed8' }) + R(140, 244, 60, 34, '#dcfce7', 17) + I('user', 155, 261, 15, '#15803d') + t(166, 267, 'Jobs', 15, 26, { f: '#15803d' });
  b += R(716, 244, 76, 34, '#f8fafc', 8, ln) + I('refresh', 735, 261, 15, '#111318') + t(748, 267, 'Reset', 15, 33);
  const nodes = [[247, 340, 13], [265, 412, 9], [316, 482, 13], [334, 562, 8], [495, 356, 8], [561, 377, 8], [629, 355, 12], [492, 436, 13], [406, 483, 7], [457, 502, 10], [396, 522, 9], [497, 531, 11], [416, 585, 13], [473, 587, 9], [480, 646, 8], [554, 664, 12]];
  const jobs = [0, 2, 6, 7, 12, 15];
  [[0, 1], [1, 2], [2, 3], [2, 8], [2, 10], [3, 12], [4, 5], [4, 7], [5, 6], [5, 7], [7, 8], [7, 9], [7, 11], [9, 11], [9, 13], [10, 11], [10, 12], [8, 12], [11, 12], [11, 13], [12, 14], [14, 15]].forEach(([a, c]) => (b += P(`M${nodes[a][0]} ${nodes[a][1]}L${nodes[c][0]} ${nodes[c][1]}`, '#c3c7cf', 1.8)));
  nodes.forEach(([x, y, r], i) => (b += C(x, y, r, jobs.includes(i) ? teal : blue) + (jobs.includes(i) ? bar(x - 24, y - 2.5, 48, 5, 'rgba(31,41,55,.45)') : bar(x - r * 0.6, y - 2, r * 1.2, 4, 'rgba(255,255,255,.6)'))));
  b += t(69, 712, 'Click on any node to focus on its connections', 13, 256, { f: g });
  b += R(830, 199, 553, 566, 'none', 14, '#f3f4f6', 2) + t(860, 245, 'Skills and Jobs', 17, 151, { b: 800 }) + R(860, 282, 497, 49, '#fff', 8, ln, 2) + I('search', 887, 307, 18, '#111318', 2.4) + t(903, 312, 'Search Skills and Jobs', 17, 177, { f: '#4b5563' }) + t(860, 408, 'Technical Skills', 17, 127, { b: 700 }) + t(860, 597, 'Related Jobs', 17, 106, { b: 700 });
  const skills = [[860, 190, 'Version Control Systems'], [1060, 196, 'RESTful API Development'], [860, 473, 'Continuous Integration/Continuous Deployment (CI/CD) Practices'], [860, 200, 'Scrum and Agile Practices'], [1070, 192, 'Cloud Services Expertise']];
  skills.forEach(([x, w, str], i) => (b += pill(x, [427, 427, 470, 514, 514][i], w, str) + pill(x, [615, 615, 659, 702, 702][i], w, str, '#eff6ff', '#3730a3')));
  module(1060, 540, 1420, 903, 'Skills Graph', 169, b + source(57, 824));
  add('ioi-widgets', 1500, 837, s);
}

export default screens;
