// CC4 screens and slides redrawn as SVG. Coordinates are those of the original picture (1500 wide), used as viewBox units.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => ` ${k}="${v}"`).join('');

// text: baseline at y; len fits the line to the width it had in the original
const t = (x, y, s, size, o = {}) =>
  `<text${attrs({ x, y, 'font-size': size, fill: o.f, 'font-weight': o.w, 'font-style': o.i ? 'italic' : undefined, 'text-anchor': o.a, textLength: o.len, lengthAdjust: o.len ? 'spacingAndGlyphs' : undefined, 'text-decoration': o.u ? 'underline' : undefined })}>${esc(s)}</text>`;
// rich line: parts are [string, weight, italic]
const rich = (x, y, size, parts, o = {}) =>
  `<text${attrs({ x, y, 'font-size': size, fill: o.f, textLength: o.len, lengthAdjust: o.len ? 'spacingAndGlyphs' : undefined, 'text-anchor': o.a })}>${parts.map(([s, w, i, f]) => `<tspan${attrs({ 'font-weight': w, 'font-style': i ? 'italic' : undefined, fill: f })}>${esc(s)}</tspan>`).join('')}</text>`;
const r = (x, y, width, height, fill = 'none', o = {}) =>
  `<rect${attrs({ x, y, width, height, fill, stroke: o.s, 'stroke-width': o.sw, rx: o.rx, 'stroke-dasharray': o.d })}/>`;
const p = (d, o = {}) =>
  `<path${attrs({ d, fill: o.f || 'none', stroke: o.s, 'stroke-width': o.sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': o.d })}/>`;
const c = (cx, cy, radius, fill = 'none', o = {}) => `<circle${attrs({ cx, cy, r: radius, fill, stroke: o.s, 'stroke-width': o.sw })}/>`;
const hline = (x1, x2, y, s = '#d8d8dc', sw = 1) => p(`M${x1} ${y}H${x2}`, { s, sw });

const screen = (name, w, h, body) => ({
  w,
  h,
  css: `.scr-${name} svg{display:block;width:100%;height:100%;text-rendering:geometricPrecision}`,
  html: `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${r(0, 0, w, h, '#fff')}${body.join('')}</svg>`,
});

const INK = '#111';
const PURPLE = '#5c4a9c'; // product purple
const NAVY = '#2e2463';

// ---------- what is Career Coach 4.0 ----------
function what() {
  const v = '#5b2be0';
  const icon = (cx, d) => c(cx, 567, 64, 'none', { s: v, sw: 3 }) + `<g transform="translate(${cx} 567)">${d}</g>`;
  const line = (d) => p(d, { s: v, sw: 5 });
  return screen('cc4-what', 1500, 848, [
    r(2, 2, 1496, 844, 'none', { s: '#c9bdf5', sw: 2, rx: 34 }),
    r(67, 65, 1366, 714, 'none', { s: '#a596e8', sw: 2.5, rx: 34 }),
    t(134, 155, 'WHAT IS ...', 28, { f: '#c9c9cc', w: 800, len: 101 }),
    rich(134, 200, 42, [['C', 800, 0, '#7b55f0'], ['AREER ', 800], ['C', 800, 0, '#7b55f0'], ['OACH', 800]], { f: INK, len: 232 }),
    t(384, 200, '4.0', 42, { f: '#7b55f0', w: 800, len: 49 }),
    t(133, 242, 'A platform that helps to provide Career matching services uniquely tailored to the', 16.5, { f: '#222', len: 667 }),
    rich(133, 266, 16.5, [['needs of job seekers and employers for a '], ['smooth career finding journey', 700]], { f: '#222', len: 594 }),
    hline(142, 1357, 336.5, '#7b55f0', 3),
    t(1191, 169, 'BRAIN', 13, { a: 'end', w: 800, f: INK, len: 30 }),
    t(1190, 193, 'Data ingestion', 12.5, { a: 'end', w: 700, f: '#7b55f0', len: 98 }),
    t(1194, 223, 'BACKSTAGE', 13, { a: 'end', w: 800, f: INK, len: 56 }),
    t(1194, 245, 'Case Management system', 12.5, { a: 'end', w: 700, f: '#7b55f0', len: 181 }),
    // gear and brain
    c(1286, 201, 52, 'none', { s: '#333', sw: 20 }),
    ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="1276" y="130" width="20" height="17" fill="#333" transform="rotate(${a} 1286 201)"/>`),
    p('M1203 214C1196 198 1204 184 1218 185C1220 170 1238 162 1251 171C1263 163 1282 170 1283 182C1300 180 1314 193 1308 207C1322 214 1318 236 1300 237C1296 249 1278 253 1268 245C1262 252 1248 252 1244 246L1244 270L1232 270L1232 244C1216 248 1204 240 1209 228C1200 226 1198 219 1203 214Z', { f: '#7b55f0', s: '#fff', sw: 4 }),
    p('M1222 200q14-10 20 6M1250 186q-6 14 10 18M1275 198q-12 2-10 16M1232 228q4-16 20-8M1262 232q14 6 22-6M1290 214q10-2 12 8', { s: '#fff', sw: 4 }),
    icon(198, line('M0 0m-31 0a31 31 0 1 0 62 0a31 31 0 1 0-62 0M-13 13q13-11 26 0') + c(-11, -8, 4, v) + c(11, -8, 4, v)),
    icon(474, line('M-30 34v-15L14-25q8-7 15 0q7 8 0 15L-15 34ZM8-19l15 15')),
    icon(750, line('M0 33h-23q-7 0-7-7v-45q0-7 7-7h46q7 0 7 7v19M-30-7h60M-13-32v12M13-32v12M8 23l8 8 15-15')),
    icon(1025, line('M-10-16m-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0M-28 28q0-23 18-23t18 23ZM9-26q14 3 10 17q-3 5-10 5M16 7q13 4 13 21h-10')),
    icon(1302, line('M-31-15h62q4 0 4 4v40q0 4-4 4h-62q-4 0-4-4v-40q0-4 4-4ZM-12-16v-13h24v13M-35 9h70M-12 4v11M12 4v11')),
    ...[336, 612, 888, 1163].map((x) => p(`M${x - 7} 557L${x + 8} 567L${x - 7} 577Z`, { f: v })),
    ...[['ENTRY', 198, 52], ['ASSESSMENT', 474, 106], ['BOOK APPOINTMENT', 750, 168], ['COACHING', 1025, 91], ['PLACEMENT', 1302, 96]].map(([s, x, len]) => t(x, 706, s, 14.5, { a: 'middle', w: 700, f: v, len })),
  ]);
}

// ---------- upcoming tasks ----------
function tasks() {
  const cols = [104, 235, 367, 490, 597, 671, 786, 888, 1012, 1098];
  const head = [['Client Name', 71], ['Touchpoint', 65], ['Officer-in-Charge', 98], ['Open Date', 61], ['Status', 36], ['Action Required', 92], ['CHI Lite', 45], ['Triage Outcome', 92], ['CHI Initial', 57], ['CHI Final', 51]];
  const rows = [
    ['Dingo Dong', '20/06/2023', 'Open', 'Publish CHI Lite', 'Draft', '-', 'Not Created', 'Not Created'],
    ['Kangaroo Kang', '31/06/2023', 'Open', 'Publish CHI Initial', 'Published', 'Coaching', 'Not Created', 'Not Created'],
    ['Wallaby Wee', '31/06/2023', 'Closed', 'Publish CHI Final', 'Published', 'Coaching', 'Published', 'Not Created'],
    ['Quokka Quah', '31/06/2023', 'Closed', 'Publish CHI Final', 'Published', 'Coaching', 'Published', 'Draft'],
    ['Wombat Wong', '31/06/2023', 'Closed', 'Publish CHI Final', 'Published', 'Coaching', 'Published', 'Draft'],
  ];
  const cell = { f: '#444' };
  const select = (x, w, v) => r(x, 327, w, 28, '#fff', { s: '#bbb' }) + t(x + 8, 345, v, 12, cell) + p(`M${x + w - 15} 339h7l-3.5 4.5Z`, { f: '#555' });
  return screen('cc4-tasks', 1500, 840, [
    t(65, 87, 'UPCOMING TASK', 46, { w: 800, f: INK, len: 251 }),
    rich(65, 149, 19.5, [['A '], ['comprehensive system', 700], [' that gives coaches an overview of all the details of their important tasks while also providing']], { f: INK, len: 1114 }),
    rich(65, 172, 19.5, [['them '], ['clear action items', 700]], { f: INK, len: 228 }),
    t(95, 270, 'Upcoming Tasks', 22, { w: 700, f: '#222', len: 159 }),
    p('M265 251v25', { s: '#888' }),
    t(274, 270, 'All Contacts', 22, { f: PURPLE, len: 108 }),
    t(95, 318, 'Filter by', 12, { w: 700, f: '#222', len: 47 }),
    t(668, 318, 'Officer-in-Charge', 12, { w: 700, f: '#222', len: 98 }),
    select(95, 553, 'Officer-in-Charge'),
    select(667, 553, 'Coach 01, Bernard Lim'),
    p('M998 389.500a4.5 4.5 0 1 1-2-2.500M996 384v3.500h-3.500', { s: PURPLE, sw: 1.5 }),
    t(1004, 396, 'CLEAR', 12, { w: 700, f: PURPLE, len: 36 }),
    r(1084, 377, 136, 30, PURPLE),
    t(1152, 396, 'APPLY', 12, { w: 700, f: '#fff', a: 'middle', len: 36 }),
    hline(95, 1220, 427, '#ccc', 1.5),
    t(95, 461, 'Case', 12, { w: 700, f: '#222' }),
    p('M1118 464a6 6 0 0 1-1-12a8 8 0 0 1 15 0a6 6 0 0 1-1 12Z', { f: PURPLE }),
    p('M1124 452v8M1120.500 457l3.500 4 3.500-4', { s: '#fff', sw: 2 }),
    t(1142, 461, 'Fetch Results', 12, { w: 700, f: PURPLE, len: 77 }),
    ...head.map(([s, len], i) => t(cols[i], 508, s, 12, { w: 700, f: '#222', len })),
    ...[521, 573, 624, 676, 728].map((y) => hline(95, 1212, y, '#e4e4e8')),
    ...rows.map(([name, date, status, action, lite, triage, initial, fin], i) => {
      const y = 551 + i * 52;
      const vals = [name, null, 'Coach 01', date, status, null, lite, triage, initial, fin];
      return (
        vals.map((v, j) => (v ? t(j === 9 ? 1100 : cols[j], y, v, 12, cell) : '')).join('') +
        t(235, y - 9, 'Lifelong Learning', 12, { ...cell, len: 93 }) +
        t(235, y + 8, 'Institute', 12, cell) +
        t(671, y, action, 11.5, { w: 700, f: PURPLE, u: 1 }) +
        p(`M1189 ${y - 4}h14M1196 ${y - 11}l7 7-7 7`, { s: PURPLE, sw: 2.2 })
      );
    }),
    rich(1205, 807, 12, [['5', 700], [' items']], { f: '#222', a: 'end' }),
  ]);
}

// ---------- Role Informer Tool ----------
function rit() {
  const H = { w: 700, f: PURPLE };
  const K = { w: 700, f: '#222' };
  const V = { f: '#444' };
  const field = (x, y, w, v, o = {}) => r(x, y, w, 16, '#fff', { s: '#d4d4d8' }) + t(x + 5, y + 11, v, 6.8, o.ph ? { f: '#999', i: 1, len: o.len } : { f: '#333', len: o.len });
  const chip = (x, y, w, s) => r(x, y, w, 10, PURPLE) + t(x + w / 2, y + 7.5, s, 5.8, { w: 700, f: '#fff', a: 'middle', len: w - 8 });
  const grey = (x, y, w, s) => r(x, y, w, 12, '#ececee', { s: '#d0d0d4' }) + t(x + w / 2, y + 8.6, s, 6.5, { f: '#222', a: 'middle', len: w - 7 });
  const lines = (x, y, step, rows) => rows.map(([s, len], i) => t(x, y + i * step, s, 6.4, { ...V, len })).join('');

  const card = (x, title, mcf, pay) => [
    r(x, 485, 212, 161, '#fff', { s: '#d8d8dc' }),
    t(x + 11, 506, title, 11.5, K),
    p(`M${x + 16} 511h-4v5h5v-3M${x + 15} 513l4-4`, { s: PURPLE, sw: 0.8 }),
    t(x + 20, 516, mcf, 6.8, { f: PURPLE, u: 1 }),
    t(x + 11, 533, pay, 7.5, K),
    t(x + 11, 551, 'Compatible Skills', 7.5, { f: '#222' }),
    chip(x + 11, 560, 34, 'FINANCE'),
    chip(x + 47, 560, 100, 'LIAISING WITH ACCOUNTANTS'),
    chip(x + 149, 560, 49, 'ACCOUNTING'),
    r(x + 11, 583, 191, 17, PURPLE),
    t(x + 106.5, 594, 'VIEW DETAILS', 6.2, { w: 700, f: '#fff', a: 'middle' }),
    r(x + 11, 605, 191, 17, '#fff', { s: PURPLE }),
    t(x + 106.5, 616, 'VIEW SUGGESTED JOBS', 6.2, { w: 700, f: PURPLE, a: 'middle' }),
  ].join('');

  const industry = (y, h, title, know, goals) => {
    const day = y + 33 + know.length * 8.5 + 9;
    return r(869, y, 617, h, '#fff', { s: '#dcdce0', rx: 3 }) + t(879, y + 21, title, 11, K) + t(879, y + 37, 'Industry Knowledge', 6.6, H) + lines(879, y + 45.5, 8.4, know) + t(879, day + 3, 'Day-To-Day Goals', 6.6, H) + lines(879, day + 11.5, 8.4, goals);
  };

  return screen('cc4-rit', 1500, 844, [
    t(64, 105, 'ROLE INFORMER TOOL', 66, { w: 800, f: INK, len: 480 }),
    t(66, 162, 'Provide industry/role-related insights that would support coaches’ assessment of', 17, { f: INK, len: 640 }),
    rich(66, 185, 17, [['aspirational', 700, 1], [' roles']], { f: INK, len: 138 }),
    rich(66, 221, 17, [['Using tools such as '], ['SERP API, LLM, MCF API,', 700, 1], [' to create a '], ['time-saving tool', 700, 1], [' for coaches to do']], { f: INK, len: 729 }),
    t(66, 244, 'research', 17, { f: INK, len: 68 }),

    t(76, 310, 'Role Informer Tool', 10.5, { ...H, len: 93 }),
    t(76, 324, 'Client', 6.8, K),
    field(76, 331, 290, 'Search Clients by Name, Contact Number, Email, Full NRIC or Full GUID', { ph: 1, len: 201 }),
    r(370, 331, 30, 16, '#fff', { s: PURPLE }),
    t(385, 341.500, 'SEARCH', 5.8, { ...H, a: 'middle' }),
    t(76, 356, 'Input 3 or more characters to Search', 6, V),
    rich(409, 324, 6.8, [['Job Title '], ['*', 700, 0, PURPLE]], { f: '#222' }),
    field(409, 331, 325, 'Finance Accountant'),
    rich(76, 369, 6.8, [['Highest Qualification', 700], [' *', 700, 0, PURPLE]], { f: '#222' }),
    field(76, 375, 325, 'Master’s Degree or equivalent'),
    p('M392 382h6l-3 3.500Z', { f: '#444' }),
    rich(409, 369, 6.8, [['Years of Relevant Experience', 700], [' *', 700, 0, PURPLE]], { f: '#222' }),
    field(409, 375, 325, '5'),
    rich(76, 402, 6.8, [['Relevant Skills', 700], [' *', 700, 0, PURPLE]], { f: '#222' }),
    r(76, 408, 658, 17, '#fff', { s: '#d4d4d8' }),
    grey(79, 411, 36, 'Finance ✖'),
    grey(118, 411, 87, 'Liaising with accountants ✖'),
    grey(208, 411, 47, 'Accounting ✖'),
    r(699, 431, 34, 17, PURPLE),
    t(716, 442, 'SEARCH', 5.8, { w: 700, f: '#fff', a: 'middle' }),
    t(76, 462, 'Results: Recommended Roles', 10, { ...H, len: 145 }),
    hline(76, 734, 476, '#7d6bb8', 2),
    card(76, 'Financial Analyst', 'MCF (0 Listings)', '$4,000 - $6,000'),
    card(298, 'Financial Controller', 'MCF (1 Listings)', '$8,000 - $12,000'),
    card(520, 'Finance Manager', 'MCF (1 Listings)', '$6,000 - $10,000'),
    t(76, 667, 'Results will not be saved. If you would like to keep a record, please export the page as a PDF, take a screenshot or email the results from ‘View Details’.', 6.4, { ...V, len: 444 }),
    rich(76, 683, 6.6, [['Results generated on :', 700], [' 02/04/2024 01:51pm']], { f: '#222' }),
    t(388, 755, 'Cut time in researching and address information asymmetry', 17, { w: 700, i: 1, f: '#4a1fd0', a: 'middle', len: 527 }),
    t(388, 785, '(20 mins to 20s)', 17, { i: 1, f: '#4a1fd0', a: 'middle', len: 136 }),

    t(869, 41, 'Client Information', 7.4, H),
    r(1430, 36, 6.500, 5, PURPLE),
    t(1486, 41, 'EMAIL RESULTS', 6, { ...H, a: 'end' }),
    r(869, 47, 617, 88, '#fff', { s: '#dcdce0' }),
    t(874, 61, 'Job Title', 6.4, K),
    t(874, 71, 'Finance Accountant', 6.4, V),
    t(874, 86, 'Years of Relevant Experience', 6.4, K),
    t(874, 97, '5', 6.4, V),
    t(874, 113, 'Relevant Skills', 6.4, K),
    grey(874, 118, 27, 'Finance'),
    grey(903, 118, 75, 'Liaising with accountants'),
    grey(980, 118, 36, 'Accounting'),
    t(1181, 61, 'Highest Qualification', 6.4, K),
    t(1181, 71, 'Master’s Degree or equivalent', 6.4, V),
    t(869, 161, 'Financial Analyst', 11, H),
    p('M872 165h-3v5h5v-3M871 168l4-4', { s: PURPLE, sw: 0.8 }),
    t(876, 170, 'MCF (0 Listings)', 6.4, { f: PURPLE, u: 1 }),
    t(1486, 161, '$4,000 - $6,000', 10.5, { ...K, a: 'end', len: 73 }),
    t(869, 186, 'Compatible Skills', 6.8, { f: '#222' }),
    chip(869, 194, 31, 'FINANCE'),
    chip(903, 194, 94, 'LIAISING WITH ACCOUNTANTS'),
    chip(999, 194, 45, 'ACCOUNTING'),
    r(869, 221, 617, 231, '#fff', { s: '#dcdce0', rx: 3 }),
    t(879, 242, 'In This Role: Financial Analyst *', 10.5, { ...K, len: 159 }),
    ...[['Niche Skills', 'Financial modeling, Risk management, Forecasting, Budgeting, Financial reporting', 227, 258], ['Critical Core Skills', 'Financial analysis, Data analysis, Problem-solving, Communication, Attention to detail', 236, 284], ['Ideal Personality Traits', 'Analytical mindset, Strong mathematical skills, Ability to work with numbers, Detail-oriented, Strong organizational skills', 332, 310]].map(([h, s, len, y]) => t(879, y, h, 6.4, H) + t(879, y + 11, s, 6.4, { ...V, len })),
    t(879, 336, 'Career Path', 6.4, H),
    ...[
      ['Entry Level / $2,500 - $3,500', 'Assist in financial analysis and reporting. Salary range: $2,500 - $3,500', 195],
      ['Junior Financial Analyst / $3,500 - $4,500', 'Conduct financial analysis and assist in budgeting and forecasting. Salary range: $3,500 - $4,500', 265],
      ['Financial Analyst / $4,500 - $6,000', 'Perform financial analysis, develop financial models, and provide insights for decision-making. Salary range: $4,500 - $6,000', 343],
      ['Senior Financial Analyst / $6,000 - $8,000', 'Lead financial analysis projects, provide strategic recommendations, and support senior management. Salary range: $6,000 - $8,000', 366],
      ['Finance Manager / $8,000 - $12,000', 'Oversee financial analysis, budgeting, and forecasting activities. Salary range: $8,000 - $12,000', 261],
    ].map(([a, b, len], i) => {
      const y = 347 + i * 21.6;
      return c(886, y - 2.500, 1.4, '#333') + t(891, y, a, 6.3, V) + t(891, y + 8.6, b, 6.3, { ...V, len });
    }),
    t(869, 477, 'Industry Information *', 11, { ...H, len: 116 }),
    t(869, 486.500, 'Top Industries for Financial Analyst', 6.4, H),
    t(869, 495, 'Banking and Financial Services, Consulting, Technology', 6.4, { ...V, len: 162 }),
    industry(508, 111, 'Banking and Financial Services', [
      ['To excel as a Financial Analyst in the Banking and Financial Services industry, you need to have a strong understanding of financial markets, investment products, and risk management. You should also be familiar', 599],
      ['with financial regulations and compliance requirements. Additionally, knowledge of financial modeling, valuation techniques, and financial statement analysis is crucial. Proficiency in using financial software and', 580],
      ['tools such as Bloomberg or Reuters is highly desirable. Being up-to-date with industry trends and developments is essential to provide accurate financial analysis and recommendations.', 511],
    ], [
      ['As a Financial Analyst in the Banking and Financial Services industry, your day-to-day tasks may include analyzing financial data, preparing financial reports, conducting market research, and providing investment', 596],
      ['recommendations. Your objectives would be to assess the financial performance of companies, identify investment opportunities, manage risk, and support decision-making processes.', 510],
    ]),
    industry(624, 105, 'Consulting', [
      ['In the Consulting industry, a Financial Analyst needs to have a broad understanding of various industries and business models. You should be familiar with financial analysis techniques, such as ratio analysis,', 584],
      ['benchmarking, and financial forecasting. Knowledge of management consulting frameworks and methodologies is beneficial. Additionally, proficiency in data analysis and visualization tools, such as Excel and', 585],
      ['Tableau, is essential. Strong communication and presentation skills are also important to effectively communicate financial insights and recommendations to clients.', 465],
    ], [
      ['As a Financial Analyst in the Consulting industry, your day-to-day tasks may include conducting financial analysis, developing financial models, preparing client presentations, and providing strategic', 556],
      ['recommendations. Your objectives would be to help clients optimize their financial performance, identify cost-saving opportunities, and support decision-making processes.', 486],
    ]),
    industry(741, 115, 'Technology', [
      ['In the Technology industry, a Financial Analyst needs to have a solid understanding of technology companies, their business models, and the dynamics of the industry. You should be familiar with financial metrics', 580],
      ['specific to the technology sector, such as revenue growth rates, customer acquisition costs, and lifetime value of customers. Knowledge of software-as-a-service (SaaS) metrics and subscription-based business', 587],
      ['models is valuable. Proficiency in financial modeling and forecasting for technology companies is essential. Additionally, staying updated with emerging technologies and industry trends is important to provide', 589],
      ['accurate financial analysis and recommendations.', 141],
    ], [
      ['As a Financial Analyst in the Technology industry, your day-to-day tasks may include analyzing financial statements, evaluating investment opportunities, conducting competitive analysis, and providing financial', 591],
      ['insights to support strategic decision-making. Your objectives would be to assess the financial health of technology companies, identify growth opportunities, and support the development of financial strategies.', 593],
    ]),
  ]);
}

// ---------- Employability Index ----------
function index() {
  const lav = '#8f79f2';
  const amber = '#efc04a';
  const K = { w: 700, f: '#222' };
  const pt = (i, k) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(514.5 + 92.5 * k * Math.cos(a)).toFixed(1)} ${(367.5 + 94.5 * k * Math.sin(a)).toFixed(1)}`;
  };
  const hex = (k) => p('M' + [0, 1, 2, 3, 4, 5].map((i) => pt(i, k)).join('L') + 'Z', { s: '#d9d9de' });
  const data = [[514, 285], [534, 356], [527.500, 375], [514, 405], [502, 375], [495.500, 356]];
  const acc = (y, h, title, open) => r(695, y, 413, h, '#fff', { s: '#e2e2e6', rx: 3 }) + t(704, y + 18.500, title, 9.5, K) + p(open ? `M1092 ${y + 17}l4-4 4 4` : `M1092 ${y + 13}l4 4 4-4`, { s: '#222', sw: 1.5 });
  const fact = (y, k, v, f) => rich(69, y, 10.5, [[k + ' ', 700], [v, f ? 700 : 400, 0, f]], { f: '#222' });
  const para = (x, y, rows) => rows.map(([s, len], i) => t(x, y + i * 12.5, s, 9, { f: '#333', len })).join('');
  const title = (x, w, parts) => r(x, 659, w, 45, '#fff', { s: '#555', sw: 2.500 }) + rich(x + w / 2, 689, 20, parts, { f: INK, a: 'middle' });
  const quote = (x, w, rows) => r(x, 720, w, 71, '#fff', { s: '#999', sw: 1.2, d: '6 4' }) + rows.map(([s, len], i) => t(x + w / 2, 747 + i * 15.500, s, 12.5, { i: 1, f: '#222', a: 'middle', len })).join('');
  const side = (y, parts, len) => rich(1180, y, 16.5, parts, { f: INK, len });
  return screen('cc4-index', 1500, 840, [
    rich(67, 91, 50, [['WHAT IS ', 800], ['EMPLOYABILITY INDEX', 800, 0, lav], ['?', 800]], { f: INK, len: 501 }),
    p('M323 129V638M682.500 129V638', { s: amber, sw: 1.5, d: '7 6' }),
    t(69, 188, 'Employability Index', 18, { w: 700, f: PURPLE, len: 180 }),
    hline(69, 1108, 201, '#c4c4c8'),
    fact(228, 'Employment Status:', 'Unemployed'),
    fact(250, 'Unemployment Reason:', 'Retrenched'),
    fact(272, 'Latest Occupation:', 'Accountant'),
    fact(294, 'Latest Industry:', 'Finance'),
    fact(315, 'EI Score:', 'Very Low', '#e0485a'),
    hline(69, 323, 340, '#ddd'),
    t(69, 376, 'Top Barriers', 13, { ...K, len: 84 }),
    ...['Qualification for SSOC 2 Jobs', 'CAAS Concern', 'Language', 'Qualification for SSOC 7 Jobs', 'CAAS Confidence'].map((s, i) => t(73, 411.500 + i * 24.800, `${i + 1}. ${s}`, 10.5, { f: '#333' })),
    r(349, 217, 325, 297, '#fff', { s: '#e2e2e6', rx: 3 }),
    ...[0.2, 0.4, 0.6, 0.8, 1].map(hex),
    ...[0, 1, 2, 3, 4, 5].map((i) => p(`M514.500 367.500L${pt(i, 1)}`, { s: '#d9d9de' })),
    `<path d="M${data.join('L')}Z" fill="#a578f5" fill-opacity=".42" stroke="#9059e8" stroke-width="1.2"/>`,
    ...data.map(([x, y]) => c(x, y, 3.3, '#c3a6f8', { s: '#8b4fe6', sw: 1.2 })),
    t(514, 262, 'Background', 10, { ...K, a: 'middle' }),
    ...[['Education', 610, 311], ['History', 610, 323], ['Mindset', 611, 420], ['Market', 368, 311], ['Relevance /', 368, 323], ['Job', 368, 336], ['Readiness', 368, 348], ['Job', 370, 420], ['Expectations', 370, 432]].map(([s, x, y]) => t(x, y, s, 10, K)),
    t(514, 480, 'Proactivity', 10, { ...K, a: 'middle' }),
    acc(217, 93, 'Background', true),
    hline(695, 1108, 246, '#e2e2e6'),
    t(704, 268, 'POSITIVE', 9, { w: 700, f: '#2e8b37' }),
    para(704, 284, [['Client’s background is aligned with the requirements of his/her latest occupation and', 359], ['industry, potentially enhancing probability of employment.', 249]]),
    acc(322, 105, 'Education History', true),
    hline(695, 1108, 352, '#e2e2e6'),
    t(704, 374, 'NEGATIVE', 9, { w: 700, f: '#d92d3f' }),
    para(704, 389, [['Client’s highest qualification is GCE ‘O’ Level, which may not fully align with the advanced', 373], ['qualifications typically sought in the client’s occupation and industry. This misalignment', 367], ['could potentially reduce the probability of employment.', 236]]),
    ...['Mindset', 'Proactivity', 'Job Expectations', 'Market Relevance / Job Readiness'].map((s, i) => acc(440 + i * 42.500, 29, s)),
    title(65, 252, [['EI Score : ', 700], ['Very Low', 700, 0, '#e5392b']]),
    title(352, 326, [['Breakdown', 700]]),
    title(702, 425, [['Descriptions', 700]]),
    quote(65, 252, [['“It might be hard for me to find a', 208], ['job in 90 days”', 95]]),
    quote(352, 326, [['“Here are the categories that contribute to this', 293], ['probability”', 74]]),
    quote(702, 425, [['“Here are some explanations and potential solutions you can', 384], ['take to solve these barriers....”', 186]]),
    r(1151, 50, 313, 741, 'none', { s: amber, sw: 1.5 }),
    side(99, [['EI score is generated using a']], 227),
    side(122, [['predictive model trained on', 700, 1]], 225),
    side(145, [['data from previous clients', 700, 1], [' (1', 400, 1]], 232),
    side(169, [['year worth).', 400, 1]], 96),
    side(204, [['It is adjusted every month to']], 225),
    side(227, [['predict how likely a client can']], 232),
    side(250, [['find a job in 90 days.']], 164),
    side(286, [['The data is then distilled into']], 228),
    side(309, [['digestible insights for each']], 212),
    side(332, [['client']], 42),
  ]);
}

// ---------- banner tests ----------
function banners() {
  const blue = '#2563eb';
  const bar = (x, y, w, h = 3, f = '#d3d3d8') => r(x, y, w, h, f, { rx: h / 2 });
  const heat = (cx, cy, rx, ry, hot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#cc4b-${hot ? 'hot' : 'cool'})"/>`;
  const stops = (id, list) => `<radialGradient id="${id}">${list.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const K = { w: 700, f: '#222' };
  const G = { f: '#77777f' };
  const appBar = (x, y, w) => r(x, y, w, 14, PURPLE) + r(x + 6, y, 18, 14, '#8172b5') + bar(x + 9, y + 9, 12, 2, '#fff') + c(x + 34, y + 5, 2.2, '#fff') + t(x + w - 41, y + 9.5, 'Career Coach 4.0', 4.6, { w: 700, f: '#fff', a: 'end' }) + c(x + w - 32, y + 7, 4.500, '#fff') + t(x + w - 6, y + 10, 'wsg', 7.5, { w: 700, f: '#fff', a: 'end' });
  const tabs = (x, y) => [['Summary', 0], ['Cases', 23], ['Information', 39], ['Career & Academics', 66], ['Referral', 106]].map(([s, dx]) => (dx === 66 ? r(x + dx - 2, y - 5.500, 37, 7.5, PURPLE) : '') + t(x + dx, y, s, 4.3, { f: dx === 66 ? '#fff' : PURPLE, len: dx === 66 ? 33 : undefined })).join('');
  const area = (x, y, w, h, n, nx) => r(x, y, w, h, 'none', { s: blue, sw: 1.6 }) + c(nx, y, 4.8, blue) + t(nx, y + 2.2, n, 6, { w: 700, f: '#fff', a: 'middle' });
  const bullet = (y) => c(96, y, 5.500, INK);
  const line = (y, parts, len) => rich(141, y, 26, parts, { f: INK, len });

  const areaCard = (y, n, clicks, mis) => [
    r(1304, y, 152, 90, '#fff', { s: '#e8e8ec', rx: 3 }),
    r(1310, y + 7, 33, 33, '#fafafb', { s: '#e2e2e6' }),
    bar(1315, y + 22, 22, 2),
    t(1355, y + 15, `Area #${n}`, 6.5, K),
    t(1450, y + 11, 'DELETE', 4.2, { ...K, a: 'end' }),
    t(1360, y + 26, 'CLICKS', 4.4, G), t(1388, y + 26, 'MISCLICKS', 4.4, G),
    t(1355, y + 36, clicks, 6.8, K), t(1382, y + 36, mis, 6.8, K),
    hline(1304, 1456, y + 50, '#e8e8ec'),
    t(1311, y + 63, `♙ ${n === 1 ? 15 : n === 2 ? 3 : 2} participants`, 6.4, { ...K, len: n === 1 ? 50 : 46 }),
    p(`M1443 ${y + 58}l3 3 3-3`, { s: '#555' }),
  ].join('');

  const field = (x, y, label, w) => bar(x, y, label, 3, '#8b8b93') + bar(x, y + 6, w, 3);

  return screen('cc4-banners', 1500, 845, [
    `<defs>${stops('cc4b-hot', [[0, '#e8231a', 1], [0.42, '#ee3a17', 1], [0.55, '#f4e21c', 0.95], [0.72, '#52d34a', 0.8], [1, '#4a63e8', 0]])}${stops('cc4b-cool', [[0, '#8ee04c', 0.9], [0.4, '#5fd38a', 0.7], [0.68, '#5f6ff0', 0.55], [1, '#5f6ff0', 0]])}</defs>`,
    hline(0, 1500, 1.500, '#d5d5d8', 2),
    t(62, 112, 'TESTING BANNERS', 62, { w: 800, f: INK, len: 406 }),
    bullet(195), bullet(366),
    line(203, [['Using Banners to nudge user to have']], 497),
    line(240, [['clearer tasks. Users showed that there were']], 587),
    line(278, [['a lot more likely to use banners '], ['(70% - 90%)', 400, 1]], 587),
    line(315, [['and it also decreased misclick rates']], 487),
    line(373, [['Using a combination of '], ['progressive,', 700]], 496),
    line(410, [['redirective', 700], [' and '], ['error banners', 700], [' helped to']], 543),
    line(448, [['improve the clarity']], 254),

    // heat map of screen 2
    t(783, 92, 'Screen 2', 6.4, K),
    t(783, 101, '4A C&A - Incomplete (Preferences & Information Missing)', 5.8, { ...G, len: 147 }),
    ...[[1150, 68, 'Selected clicks'], [1224, 64, 'All participants']].map(([x, w, s]) => r(x, 87, w, 13, '#fff', { s: '#e2e2e6', rx: 3 }) + t(x + 11, 96, s, 5.4, { ...K, len: w - 24 }) + p(`M${x + w - 9} 92l2.500 2.500 2.500-2.500`, { s: '#333' })),
    r(843, 112, 385, 237, '#fff', { s: '#ececf0' }),
    appBar(843, 112, 385),
    t(854, 145, 'Samuel Sim Ming Mong', 9.5, { ...K, len: 99 }),
    tabs(857, 159),
    hline(854, 1220, 172, '#e6e6ea'),
    r(854, 182, 366, 39, '#f8f7fc'),
    t(861, 190.500, 'CURRENT TASKS : CAREER & ACADEMICS', 4.4, { w: 700, f: PURPLE, len: 73 }),
    bar(861, 195, 24, 3, '#a9a9b0'), bar(863, 203, 20), bar(863, 211, 24),
    t(854, 236, 'Career Preferences', 7.4, { w: 700, f: PURPLE, len: 62 }),
    hline(854, 1220, 241, '#dcdce0'),
    r(854, 248, 366, 59, '#fff', { s: '#dcdce0' }),
    p('M1024 259h9l2 3h16v16h-27Z', { s: '#b9b9bf', sw: 1.2 }),
    t(1037.500, 274, '?', 11, { w: 700, f: '#a9a9b0', a: 'middle' }),
    ...[['This client does not have any career preferences on record.', 286, 124], ['Click the ‘Create Preferences’ button to start keeping track of your', 292, 134], ['client’s career preferences.', 298, 55]].map(([s, y, len]) => t(1037.500, y, s, 4.6, { f: '#9a9aa2', a: 'middle', len })),
    t(854, 329, 'Career Information', 7.4, { w: 700, f: PURPLE, len: 62 }),
    t(854, 345, 'LATEST EMPLOYMENT', 4.8, { w: 700, f: PURPLE, len: 50 }),
    hline(854, 1220, 336, '#dcdce0'),
    area(853, 182, 97, 41, '1', 854), area(1146, 221, 78, 28, '3', 1147), area(1150, 314, 76, 34, '2', 1150),
    heat(896, 205, 38, 19, 1), heat(876, 205, 17, 14),
    heat(1184, 234, 24, 15), heat(1190, 326, 28, 17),
    t(1164, 236, 'CREATE CAREER PREFERENCES', 4.3, { w: 700, f: '#444', len: 56 }), c(1159, 234.500, 2.4, 'none', { s: PURPLE }),
    t(1167, 328, 'EDIT CAREER INFORMATION', 4.3, { w: 700, f: '#444', len: 52 }), p('M1161 329l4-5', { s: PURPLE, sw: 1.4 }),
    ...[790, 1281].map((x, i) => c(x, 222, 6, '#fff', { s: '#e2e2e6' }) + p(`M${x + (i ? -1.5 : 1.5)} 219l${i ? 3 : -3} 3 ${i ? -3 : 3} 3`, { s: '#444' })),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const x = 920 + i * 29.200;
      const dark = i === 3 || i === 6;
      return r(x, 374, 26, 27, dark ? '#848486' : '#fff', { s: i === 1 ? blue : '#e0e0e4', rx: 2 }) + (dark ? r(x + 6, 379, 14, 6, '#fff') : bar(x + 4, 380, 18, 2) + bar(x + 4, 386, 12, 2) + bar(x + 4, 392, 15, 2));
    }),
    r(1124, 374, 26, 27, '#5f9e98', { rx: 2 }),
    p('M1130 388l5 5 9-10', { s: '#fff', sw: 2.500 }),
    p('M1294.500 78V408', { s: '#e4e4e8' }),

    t(1304, 92, 'Screen metrics', 6.4, { ...K, len: 44 }),
    ...[[1304, '20', 'Participants'], [1357, '7.41s', 'Avg. duration'], [1409, '15.0%', 'Misclick rate']].map(([x, v, k]) => r(x, 100, 48, 27, '#f7f7f9', { rx: 2 }) + t(x + 24, 112, v, 6.8, { f: '#222', a: 'middle' }) + t(x + 24, 120.500, k, 5.6, { ...G, a: 'middle' })),
    t(1304, 144, 'Click areas', 6.4, { ...K, len: 32 }),
    t(1304, 153, 'View all clicks, misclicks and order by participant.', 5.8, { ...G, len: 125 }),
    areaCard(161, 1, '15', '0'), areaCard(236, 2, '3', '3'), areaCard(311, 3, '2', '0'),

    // second test
    r(781, 434, 684, 350, '#fbfbfc'),
    r(794, 438, 327, 346, '#fff', { s: '#dcdce0' }),
    appBar(795, 439, 323),
    t(804, 467, 'Samuel Sim Ming Mong', 8, { ...K, len: 83 }),
    tabs(806, 479),
    hline(804, 1109, 488, '#e6e6ea'),
    r(804, 497, 306, 30, '#f8f7fc'),
    t(810, 505, 'CURRENT TASKS: CAREER & ACADEMICS', 4, { w: 700, f: PURPLE, len: 61 }),
    bar(810, 509, 20, 3, '#a9a9b0'), bar(812, 516, 24),
    heat(839, 516, 27, 17, 1), heat(819, 517, 14, 12),
    t(804, 537, 'Career Preferences', 6.2, { w: 700, f: PURPLE, len: 51 }),
    t(1109, 536.500, 'EDIT CAREER PREFERENCES', 3.8, { w: 700, f: PURPLE, a: 'end', len: 41 }),
    hline(804, 1109, 541, '#dcdce0'),
    heat(1097, 534, 14, 14),
    t(804, 550, 'Expected Monthly Salary (SGD)', 3.8, { ...K, len: 46 }),
    ...[[804, 565, 36], [804, 579, 20], [924, 550, 14], [924, 565, 26], [924, 579, 16]].map(([x, y, w], i) => field(x, y - 2, w, i === 2 ? 58 : 18 + (i % 2) * 8)),
    bar(804, 553, 8), bar(804, 589, 13, 3, '#8b8b93'),
    t(804, 614, 'Career Information', 6.2, { w: 700, f: PURPLE, len: 52 }),
    t(1109, 613.500, 'EDIT CAREER INFORMATION', 3.8, { w: 700, f: PURPLE, a: 'end', len: 41 }),
    hline(804, 1109, 619, '#dcdce0'),
    heat(1079, 611, 15, 14),
    t(804, 628, 'LATEST EMPLOYMENT', 4.2, { w: 700, f: PURPLE, len: 41 }),
    ...[634, 648, 661, 675, 688, 702, 716].map((y, i) => field(804, y, [28, 45, 12, 26, 30, 17, 22][i], [18, 18, 3, 3, 3, 3, 3][i]) + (i < 6 ? field(924, y, [38, 14, 26, 18, 38, 16, 0][i], [24, 12, 16, 3, 12, 3, 0][i]) : '')),
    t(804, 739, 'EMPLOYABILITY', 4.2, { w: 700, f: PURPLE, len: 30 }),
    field(804, 744, 32, 33), field(804, 758, 34, 3), field(924, 758, 30, 3), field(804, 772, 14, 3),

    r(1129, 436, 329, 68, '#fff', { s: '#e2e2e6', rx: 3 }),
    r(1132, 449, 90, 9, '#232a3d', { rx: 1 }), p('M1174 458l3 3 3-3Z', { f: '#232a3d' }),
    t(1135, 455.500, '% of missions completed by the expected path', 4, { f: '#fff', len: 83 }),
    ...[[1139, '73.1%', 'Direct success', '#b8791f'], [1228, '15.4%', 'Mission unfinished', '#c2414b'], [1318, '73.6%', 'Misclick rate', '#c2414b'], [1408, '87s', 'Avg duration', '#c2414b']].map(([x, v, k, f]) => c(x + 3, 463.500, 2.4, 'none', { s: f, sw: 1.2 }) + t(x, 477, v, 6.8, { w: 700, f }) + t(x, 487, k, 5.2, G)),
    r(1129, 520, 329, 141, '#fff', { s: '#e2e2e6', rx: 3 }),
    r(1141, 532, 9, 9, '#5f9e98', { rx: 2 }), c(1145.500, 536.500, 2, 'none', { s: '#fff' }),
    t(1154, 536, 'Rate the ease of completing the ‘Career & Academics’ section:', 5.4, { ...K, len: 143 }),
    bar(1154, 540, 24),
    ...[[1380, '25', 'Responses'], [1408, '4.3', 'Average']].map(([x, v, k]) => r(x, 532, 24, 24, '#f7f7f9', { rx: 2 }) + t(x + 12, 543, v, 6, { f: '#222', a: 'middle' }) + t(x + 12, 550, k, 4, { ...G, a: 'middle' })),
    t(1438, 546, '•••', 7, K),
    ...[['0%', '0', 0], ['0%', '0', 0], ['16%', '4', 9], ['36%', '9', 21], ['48%', '12', 29]].map(([v, n, h], i) => {
      const x = 1141 + i * 61.800;
      return r(x, 570, 59, 62, '#f7f7f9') + (h ? r(x, 632 - h, 59, h, '#6aa39d') : '') + t(x + 29.500, 600.500, v, 5.6, { ...K, a: 'middle' }) + t(x + 29.500, 608, `${n} ♙`, 4.6, { ...G, a: 'middle' }) + t(x + 29.500, 640, String(i + 1), 4, { ...G, a: 'middle' });
    }),
    bar(1141, 646, 27),
    bar(1421, 646, 26),

    // sticker
    '<g transform="translate(0 -4)">',
    p('M1148 718q-5-14 3-24v-11l9 7h5l8-7 1 12q6 10 2 23Z', { f: '#f2c462', s: '#4a3820', sw: 1.4 }),
    p('M1156 697h3M1166 697h3M1161 701l2 1.500 2-1.500', { s: '#4a3820', sw: 1.2 }),
    p('M1140 714q3-7 9-3h6M1184 714q-3-7-9-3h-6', { f: '#fff', s: '#4a3820', sw: 1.4 }),
    '</g>',
    t(1160.500, 724, 'intended', 9.5, { w: 700, f: '#222', a: 'middle', len: 43 }),
    t(1160.500, 734, 'behavior', 9.5, { w: 700, f: '#222', a: 'middle', len: 43 }),
    t(1135.500, 726, '✦', 8, { f: '#b9902f', a: 'middle' }), t(1186, 731, '✦', 8, { f: '#b9902f', a: 'middle' }),
  ]);
}

// ---------- present vs proposal ----------
function before() {
  const violet = '#4a1fd0';
  const H = { w: 700, f: PURPLE };
  const K = { w: 700, f: '#222' };
  const G = { f: '#8a8a92' };
  const box = (x, y, w, h, s = '#cfcfd4') => r(x, y, w, h, '#fff', { s, sw: 0.8 });
  const btn = (x, y, w, s) => r(x, y, w, 14, '#fff', { s: PURPLE }) + t(x + w / 2, y + 9.500, s, 5.6, { ...H, a: 'middle', len: w - 10 });
  const down = (x, y) => p(`M${x} ${y}l3 3 3-3`, { s: PURPLE, sw: 1.2 });
  const arrow = (x, y, s = 1) => p(`M${x - 4 * s} ${y}h${8 * s}M${x + s} ${y - 3 * s}l${3 * s} ${3 * s}-${3 * s} ${3 * s}`, { s: PURPLE, sw: 1.5 });
  const dl = (x, y) => p(`M${x} ${y - 4}v5M${x - 2.500} ${y - 1.500}l2.500 2.500 2.500-2.500M${x - 4} ${y + 2}v2h8v-2`, { s: PURPLE, sw: 1.4 });
  const tabs = (xs, y, box1) => r(box1, y - 8, 32, 11, PURPLE) + p(`M${box1 + 14} ${y + 3}l2 2.500 2-2.500Z`, { f: PURPLE }) + [['Summary', 26], ['Cases', 15], ['Information', 31], ['Career & Academics', 53], ['CHI', 9], ['Referral', 21], ['Settings', 21], ['Related Actions', 42]].map(([s, len], i) => t(xs[i], y, s, 5.8, { f: i ? PURPLE : '#fff', len })).join('');
  const empty = (x, y) => p(`M${x} ${y}h16l3 4h23v28h-42Z`, { s: '#b5b5bc', sw: 1.6 }) + t(x + 22, y + 23, '?', 17, { w: 700, f: '#a9a9b0', a: 'middle' });
  const table = (x, xs, x2, y, rowH, rows) => {
    let out = '';
    let top = y;
    for (const h of rowH) { out += hline(x, x2, top, '#cfcfd4', 0.8); top += h; }
    out += hline(x, x2, top, '#cfcfd4', 0.8) + [...xs, x2].map((v) => p(`M${v} ${y}V${top}`, { s: '#cfcfd4', sw: 0.8 })).join('');
    top = y;
    rows.forEach((cells, i) => {
      cells.forEach((s, j) => { out += t(xs[j] + 4, top + rowH[i] / 2 + 2.200, s, 5.4, i ? { f: '#333' } : K); });
      top += rowH[i];
    });
    return out;
  };

  const caption = (x, w, s, len) => r(x, 762, w, 62, '#fff', { s: violet, sw: 1.5 }) + t(x + w / 2, 801, s, 23, { f: violet, a: 'middle', len });

  const present = [
    r(58, 28, 587, 21, PURPLE),
    r(98, 28, 36, 21, '#8172b5'),
    t(83, 43.500, 'ω', 17, { w: 700, f: '#fff', a: 'middle' }), p('M88 33l2 5', { s: '#fff', sw: 1.6 }),
    ...[[103, 'CLIENTS', 27], [139, 'MESSAGING', 35], [184, 'REPORTS', 29]].map(([x, s, len]) => r(x, 36, 4.500, 5, '#fff') + t(x + 7, 41, s, 4.6, { w: 700, f: '#fff', len: len - 7 })),
    hline(105, 129, 46, '#fff'),
    c(619.500, 38.500, 9.500, '#f4f4f6'),
    t(72, 70, 'Samuel Sim Ming Mong', 9.5, { ...K, len: 104 }),
    btn(589, 60, 42, 'EDIT CLIENT'),
    tabs([76, 109, 133, 172, 234, 253, 282, 311], 90, 72),
    hline(72, 631, 105, '#dcdce0'),
    box(72, 115, 408, 138),
    t(79, 133, 'Active Case', 10.5, { ...H, len: 56 }),
    t(463, 131, 'EDIT ACTIVE CASE', 6.4, { ...H, a: 'end', len: 60 }), arrow(470, 128.500),
    t(79, 151, 'Since Last Follow-Up', 6.4, { f: '#333', len: 67 }),
    r(79, 155, 62, 13, '#f0dc8c'), t(110, 165, '50%', 9, { ...K, a: 'middle' }),
    t(172, 151, 'Last Updated', 6.4, { f: '#333', len: 43 }),
    t(172, 165, '30/02/2020 at 12:00PM', 9.5, { ...K, len: 109 }),
    t(172, 173, 'By CC Malcom Lim', 4.8, { f: '#222', len: 44 }),
    t(301, 151, 'Touchpoint', 6.4, { f: '#333', len: 37 }),
    t(301, 165, 'Lifelong Learning Centre', 9.5, { ...K, len: 120 }),
    t(301, 173, 'with CC Malcom Lim', 4.8, { f: '#222', len: 49 }),
    t(79, 192, 'CURRENT TASKS PENDING', 6.2, { ...H, len: 89 }),
    table(79, [79, 211, 342], 473, 199, [16, 16, 16], [['Title', 'Due Date', 'Days Remaining'], [], []]),
    t(83, 224.500, 'Submit Resume', 5.4, { f: '#d9284a', len: 42 }), t(215, 224.500, '30/03/2020', 5.4, { f: '#d9284a' }),
    p('M346 224.500l3.500-6 3.500 6Z', { f: '#f0b429' }), t(355, 224.500, '2 Days Overdue', 5.4, { w: 700, f: '#d9284a' }),
    t(83, 241, 'Apply 10 Jobs on MyCareersFuture', 5.4, { f: '#333', len: 91 }), t(215, 241, '03/04/2020', 5.4, { f: '#333' }), t(346, 241, '4 Days', 5.4, { f: '#333' }),
    t(72, 278, 'TRANSACTIONS', 6.2, { ...H, len: 53 }),
    c(410, 275, 3.500, 'none', { s: PURPLE }), p('M408 275h4M410 273v4', { s: PURPLE }),
    t(481, 277.500, 'CREATE TRANSACTION', 6, { ...H, a: 'end', len: 63 }),
    table(72, [72, 154, 235, 317, 399], 481, 288, [16, 16], [['Transaction Type', 'Created Date', 'Organisation', 'Touchpoint', 'Officer-in-Charge'], []]),
    ...[[76, 'One Time Advisory', PURPLE], [158, '24/02/2020'], [239, 'WSG'], [321, 'Our Tampines Hub'], [403, 'Mr. Malcom Lim']].map(([x, s, f]) => t(x, 314.500, s, 5.4, { f: f || '#333' })),
    t(72, 345, 'APPOINTMENTS', 6.2, { ...H, len: 55 }),
    p('M401 339h-3v7h7v-3M401 343l5-5M402 338h4v4', { s: '#a9a0cc' }),
    t(481, 344.500, 'MANAGE APPOINTMENTS', 6, { w: 700, f: '#a9a0cc', a: 'end', len: 72 }),
    box(72, 351, 408, 81),
    empty(256, 365),
    t(277, 407.500, 'This client does not have a complete profile record.', 5.4, { w: 700, f: '#b4b4ba', a: 'middle', len: 137 }),
    t(277, 415.500, 'Please instruct your client to input their information on MyCareersFuture.', 5.4, { w: 700, f: '#b4b4ba', a: 'middle', len: 195 }),
    btn(409, 440, 72, 'CREATE APPOINTMENT'),
    t(491, 123, 'RECENT ATTACHMENTS', 6.4, { ...H, len: 79 }), down(623, 119),
    table(491, [491], 613, 135, [16, 16], [['CAAS Form Results (1)'], []]), box(613, 135, 18, 16), box(613, 151, 18, 16),
    t(495, 161.500, 'WSG-CAAS-SF+23', 5.4, { f: '#333' }), arrow(622, 159.500),
    table(491, [491], 613, 178, [16, 16, 16.500, 16.500, 16.500, 16.500], [['Profile Attachments (20)'], ['DocumentName15.docx'], ['DocumentName04.png'], ['DocumentName03.png'], ['DocumentName02.png'], ['DocumentName01.png']]),
    ...[0, 1, 2, 3, 4, 5].map((i) => box(613, i ? 194 + (i - 1) * 16.400 : 178, 18, i ? 16.400 : 16) + (i ? dl(622, 202 + (i - 1) * 16.400) : '')),
    btn(554, 286, 77, 'MANAGE ATTACHMENTS'),
    t(491, 317, 'BASIC INFORMATION', 6.4, { ...H, len: 73 }), down(623, 312),
    ...[['NRIC/FIN', 'S1234567Q', 333], ['Age', '25', 358], ['Employment Status', 'Unemployed', 382], ['Unemployment Reason', 'Retrenched', 407]].map(([k, v, y]) => t(491, y, k, 5.4, G) + t(491, y + 8.500, v, 5.8, H)),
    t(491, 431, 'GUID', 5.4, G),
    t(491, 439.500, '21u210902121421412810902121421412821u21090', 5.8, { ...H, len: 139 }),
    t(491, 447, '2121421412', 5.8, H),
    t(491, 467, 'CONTACT INFORMATION', 6.4, { ...H, len: 85 }), down(623, 462),
    ...[['Mobile Number', '+65 9123 4567', 483], ['Home Number', '+65 6123 4567', 508], ['Email Address', 'samuelsim@gmail.com', 532], ['Preferred Mode of Contact', 'SMS, WhatsApp', 557]].map(([k, v, y]) => t(491, y, k, 5.4, G) + t(491, y + 8.500, v, 5.8, H)),
    t(491, 585, 'CHI INFORMATION', 6.4, { ...H, len: 64 }),
    t(491, 601, 'Current Prediction Score', 5.4, G),
    r(491, 605, 61, 7, '#f0dc8c'),
    `<svg x="500" y="605" width="44" height="7" viewBox="500 605 44 7">${t(522, 615, '50%', 9, { ...K, a: 'middle' })}</svg>`,
  ];

  const ind = { w: 700, f: NAVY };
  const info = (x, y, k, v) => rich(x, y, 5.8, [[k + ' : ', 700], [v]], { f: '#222' });
  const proposal = [
    p('M858 47V667M1442.500 47V667', { s: '#ececf0' }),
    r(858, 47, 584, 26, '#fff'), hline(858, 1442, 73, '#e8e8ec', 2),
    t(875, 60.500, 'Career Coach 4.0', 10, { f: PURPLE, len: 82 }),
    ...[[969, 'DASHBOARD', 37, '#8a8a92'], [1015, 'CLIENTS', 26, PURPLE], [1052, 'MESSAGING', 35, '#8a8a92'], [1096, 'REPORTS', 28, '#8a8a92']].map(([x, s, len, f]) => r(x, 54, 4.500, 5, f) + t(x + 8, 59, s, 4.6, { w: 700, f, len: len - 8 })),
    hline(1016, 1041, 65, PURPLE, 1.6),
    r(1285, 47, 116, 20, '#f6f6f8'), c(1299, 56, 3, 'none', { s: '#555' }), p('M1301 58.500l3 3', { s: '#555' }),
    t(1311, 59.500, 'Search anything..', 6.4, { f: '#666', len: 53 }),
    p('M1411 52h14M1411 56h11M1411 60h14', { s: '#555', sw: 1.8 }),
    tabs([877, 911, 934, 974, 1035, 1053, 1082, 1111], 92.500, 873),
    btn(1385, 85, 41, 'EDIT CLIENT'),
    r(875, 117, 551, 27, '#f7f7f9'),
    p('M886 134.500l4.500-8 4.500 8Z', { f: '#e8a317' }),
    t(899, 128, 'CHI is not completed', 6, K), t(899, 137, 'Case has been open but no CHI created', 5.6, { f: '#333', len: 101 }),
    box(875, 154, 551, 77, '#e2e2e6'),
    c(889.500, 170, 4.500, 'none', { s: '#e8722a', sw: 1.2 }), p('M888 171l3-2', { s: '#e8722a', sw: 1.2 }),
    t(897, 173.500, 'Samuel Sim Ming Mong', 9.5, { ...K, len: 104 }),
    down(1407, 168),
    hline(884, 1417, 182, '#e6e6ea'),
    t(884, 196.500, 'BASIC INFORMATION', 6.2, { ...H, len: 72 }),
    t(1408, 196.500, 'VIEW', 6, { ...H, a: 'end' }), arrow(1413, 194),
    info(884, 211, 'NRIC', 'S9322232H'), info(884, 218.500, 'Employment Status', 'Unemployed'),
    info(1063, 211, 'Contact number', '98765432'), info(1063, 218.500, 'Unemployment Reason', 'Retrenched'),
    info(1241, 211, 'Expected Salary', '$5000'), info(1241, 218.500, 'Industry', 'Sales'),
    t(881, 269, 'Applied Jobs', 12.5, { ...ind, len: 80 }),
    p('M1128 264.500a3 3 0 1 1-1.500-2.500', { s: PURPLE, sw: 1.2 }),
    t(1233, 266.500, 'REFRESH FROM MYCAREERSFUTURE', 6, { ...H, a: 'end', len: 100 }),
    table(881, [881, 983.500, 1086.500, 1142, 1200, 1216], 1233, 278.500, [16.500, 16.300, 16.300, 16.300, 16.300, 16.300], [['Job Title', 'Company Name', 'Application Date', 'Skills Matched'], ...[['Senior Software Developer Java', 'WORKTABLE PTE. LTD.', '05/05/2020'], ['Senior Software Developer', '', '02/05/2020'], ['Senior Software Developer', '2359 MEDIA PTE. LTD.', '02/05/2020'], ['Senior Software Developer, R&D', 'AB SCIEX PTE. LTD', '02/05/2020'], ['(Senior) Software Developer', 'STACKTECH PTE. LTD.', '02/05/2020']]]),
    t(987.500, 318.500, 'BOTTOMLINE TECHNOLOGIES PTE.', 5.4, { f: '#333' }), t(987.500, 325.500, 'LTD.', 5.4, { f: '#333' }),
    ...[0, 1, 2, 3, 4].map((i) => {
      const y = 303 + i * 16.300;
      return r(1148, y - 2, 30, 4, '#d8d8dc', { rx: 2 }) + r(1148, y - 2, 27, 4, '#5fd08a', { rx: 2 }) + t(1184, y + 2, '70%', 5.4, { f: '#333' }) + dl(1208, y) + arrow(1224.500, y);
    }),
    box(881, 376.500, 352, 16.500),
    rich(1225, 387, 5.6, [['‹ ', 400, 0, '#999'], ['1 - 5', 700], [' of 10 ›']], { f: '#222', a: 'end' }),
    t(1233, 401, 'Data accurate as of: Today at 11:59PM', 5.4, { ...G, a: 'end', len: 94 }),
    hline(881, 1233, 421, '#e2e2e6'),
    t(881, 447, 'Appointments', 12.5, { ...ind, len: 93 }),
    p('M1154 439h-3v7h7v-3M1154 443l5-5M1155 438h4v4', { s: PURPLE }),
    t(1233, 444, 'MANAGE APPOINTMENTS', 6, { ...H, a: 'end', len: 72 }),
    box(881, 458, 352, 80),
    empty(1036, 472),
    t(1057, 514.500, 'This client does not have a complete profile record.', 5.4, { w: 700, f: '#b4b4ba', a: 'middle', len: 137 }),
    t(1057, 522.500, 'Please instruct your client to input their information on MyCareersFuture.', 5.4, { w: 700, f: '#b4b4ba', a: 'middle', len: 195 }),
    btn(1162, 546, 71, 'CREATE APPOINTMENT'),
    hline(881, 1233, 577, '#e2e2e6'),
    box(881, 594, 352, 73, '#e8e8ec'), r(880, 660, 355, 8, '#fff'),
    t(891, 615, 'Recommendations', 12, { w: 700, f: PURPLE, len: 107 }),
    r(1135, 606, 10, 8, PURPLE), p('M1135.500 607l4.500 3.500 4.500-3.500', { s: '#fff' }),
    t(1224, 612.500, 'GENERATE REFERRAL EMAIL', 6, { ...H, a: 'end', len: 76 }),
    t(891, 631, 'Recommendation Type', 5.8, K),
    rich(1061, 631, 5.8, [['Intervention Type ', 700], ['*', 700, 0, PURPLE]], { f: '#222' }),
    ...[[891, 'Program'], [1061, 'Mid Career Change']].map(([x, s]) => box(x, 635, 163, 13) + t(x + 4, 643.500, s, 5.6, { f: '#333' }) + p(`M${x + 155} 640h5l-2.500 3Z`, { f: '#555' })),
    box(1251, 250.500, 175, 378, '#e2e2e6'),
    t(1260, 273, 'Client’s History', 12.5, { ...ind, len: 98 }), arrow(1411, 268, 1.2),
    t(1260, 290, 'Employment', 6.6, K),
    p('M1269.500 309V395', { s: '#b9b0e8', sw: 1.2 }),
    ...[[309, 'Dec 2019 - Present • 3 yrs 3 mos'], [342, 'Dec 2018 - Dec 2019 • 1 yrs'], [374, 'Dec 2016 - Dec 2019 • 3 yrs']].map(([y, d], i) => c(1269.500, y, 3.2, '#fff', { s: '#7b68d8', sw: i ? 1 : 2.2 }) + t(1279, y + 2, 'Senior Front-End Developer', 5.6, { ...K, len: 78 }) + t(1279, y + 11, 'SAP • Technology', 5.2, { f: '#555' }) + t(1279, y + 19.500, d, 5.2, G)),
    hline(1260, 1417, 410, '#e2e2e6'),
    t(1260, 423, 'Recent Attachments', 6.6, { ...K, len: 71 }),
    ...[440, 498, 556].map((y) => t(1266, y + 2, 'DocumentName4.png', 5.6, { f: '#333' }) + t(1266, y + 13, 'CC Malcom Lim', 5.6, { f: '#333' }) + rich(1266, y + 24, 5.4, [['Applied on : ', 700], ['05/05/2020']], { f: '#333' }) + t(1266, y + 35, '2.1 MB', 5.6, { f: '#333' }) + dl(1401.500, y + 17)),
  ];

  return screen('cc4-before', 1500, 853, [...present, ...proposal, caption(57, 589, 'PRESENT', 94), caption(864, 589, 'PROPOSAL', 117)]);
}

// ---------- design workflow ----------
function workflow() {
  const lilac = '#d99bff';
  const yellow = '#ffd233';
  const blue = '#85b5ff';
  const green = '#4fcb72';
  const T = { f: '#222' };
  const node = (x, y, w, h, fill, rx, rows) => r(x, y, w, h, fill, { rx }) + rows.map((s, i) => t(x + w / 2, y + h / 2 + 5 + (i - (rows.length - 1) / 2) * 21, s, 14, { ...T, a: 'middle' })).join('');
  const wire = (d, col, head) => p(d, { s: col, sw: 2.500 }) + (head || '');
  const tri = (d, col) => p(d, { f: col, s: col, sw: 1 });
  const note = (x, y, s, len, a) => t(x, y, s, 14, { ...T, len, a });
  return screen('c18-workflow', 1180, 748, [
    `<defs><pattern id="c18-dots" x="2" y="2" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.3" fill="#d8d8dc"/></pattern></defs>`,
    r(0, 0, 1180, 748, 'url(#c18-dots)'),
    t(592, 65, 'Design Workflow', 53, { w: 500, f: '#333', a: 'middle', len: 426 }),
    wire('M480 194H185Q164 194 164 214V227', yellow, p('M155 218l9 9 9-9', { s: yellow, sw: 2.500 })),
    wire('M480 194H475Q455 194 455 214V368Q455 388 470 388', yellow, tri('M479 388l-12-7v14Z', yellow)),
    wire('M164 303V349', yellow, p('M155 341l9 9 9-9', { s: yellow, sw: 2.500 })),
    wire('M594 232V342', lilac, tri('M594 349l-7-13h14Z', lilac)),
    wire('M594 426V548', lilac, tri('M594 556l-7-13h14Z', lilac)),
    wire('M707 596H922', lilac, p('M913 587l9 9-9 9', { s: lilac, sw: 2.500 })),
    wire('M480 596H448Q427 596 427 575V409Q427 388 448 388H470', blue, tri('M479 388l-12-7v14Z', blue)),
    wire('M1016 634V638Q1016 659 995 659H614Q594 659 594 640', blue, tri('M594 634l-7 13h14Z', blue)),
    node(483, 159, 221, 71, lilac, 24, ['Design Library']),
    node(483, 353, 221, 71, lilac, 24, ['Main Branch']),
    node(483, 560, 221, 71, lilac, 24, ['Working File']),
    node(54, 230, 221, 71, lilac, 24, ['Documentations']),
    node(75, 353, 180, 78, yellow, 2, ['UX Documentations', '(Slides)']),
    node(926, 561, 180, 70, green, 2, ['UX Tracker (Sheets)']),
    note(220, 174, 'New component is created', 174),
    note(358, 283, 'Publish', 48), note(358, 304, 'Library', 45),
    note(234, 493, 'Update Epic Screens with', 166), note(234, 514, 'Working file changes', 135),
    note(604, 477, 'Start of sprint', 90),
    note(815, 576, 'Add Sprint to tracker', 135, 'middle'),
    note(801, 699, 'Make sure chages are', 142, 'middle'), note(801, 719, 'reflected affected screens', 171, 'middle'),
    ...[[216, lilac, 'Start of sprint', 90, 214], [256, yellow, 'New Component', 109, 265], [310, blue, 'End of sprint', 83, 316]].map(([y, col, s, len, ty]) => wire(`M926 ${y}H956`, col, tri(`M967 ${y}l-13-7v14Z`, col)) + note(981, ty, s, len)),
  ]);
}

// ---------- product owner's guide ----------
function guide() {
  const head = '#54459c';
  const tag = (x, y, w, s) => r(x, y, w, 26, '#ebebec', { s: '#c9c9cc' }) + t(x + 8, y + 17.500, s, 11.5, { f: '#222', len: w - 30 }) + p(`M${x + w - 15} ${y + 9}l8 8M${x + w - 7} ${y + 9}l-8 8`, { s: '#1a5a94', sw: 2.600 });
  const method = (x, y, title, len, quote, ey, stars, tags) =>
    t(x, y, title, 18.5, { w: 700, f: head, len }) +
    quote.map(([s, w], i) => t(x, y + 39 + i * 25.800, s, 18, { i: 1, f: INK, len: w })).join('') +
    t(x, ey, 'EFFORT', 9, { w: 700, f: INK, len: 35 }) +
    t(x, ey + 23, '★'.repeat(stars) + '☆'.repeat(5 - stars), 14, { f: head, len: 87 }).replace('<text', '<text letter-spacing="5"') +
    tags.map(([tx, w, s]) => tag(tx, ey + 38, w, s)).join('');
  return screen('c18-guide', 1500, 846, [
    t(46, 86, 'PO’s guide to UX research', 41, { f: INK, len: 486 }),
    method(45, 132, 'A/B Testing', 107, [['“I’ve got two ideas, I want to see which one is better”', 429]], 199, 3, [[37, 102, 'Unmoderated'], [139, 95, 'Quantitative'], [239, 87, 'Behavioral']]),
    method(45, 389, 'Card Sorting', 116, [['“I want to know how we should organise certain information, based on', 583], ['how the users think (aka mental model).”', 340]], 481, 3, [[44, 90, 'Moderated'], [142, 88, 'Qualitative'], [239, 87, 'Behavioral']]),
    method(45, 594, 'Surveys', 73, [['“I want to measure/categorise how people feel”', 388], ['or', 18], ['“I want to collect self reported data to trackr/discover important issues', 582], ['for discussion”', 122]], 738, 2, [[37, 102, 'Unmoderated'], [139, 95, 'Quantitative'], [240, 85, 'Attitudinal']]),
    method(792, 132, 'Unmoderated Usability Testing', 292, [['“I want to capture user behaviour (through software installaed in', 535], ['participants computer)', 190], ['and attitudes (through embedded surveys) by giving them a goal to', 552], ['accomplish with a prototype “', 248]], 276, 2, [[784, 102, 'Unmoderated'], [886, 95, 'Quantitative'], [986, 87, 'Behavioral']]),
    method(792, 389, 'Customer Feedback', 185, [['“ I want to get feedback (open-ended or close-ended), provided by self-', 578], ['selected sample of users', 201]], 481, 1, [[784, 102, 'Unmoderated'], [886, 95, 'Quantitative'], [986, 87, 'Behavioral']]),
    method(792, 594, 'Focus Groups', 125, [['“I want to know what people think in great detail”', 408]], 661, 4, [[791, 90, 'Moderated'], [889, 88, 'Qualitative'], [986, 87, 'Attitudinal']]),
  ]);
}

// ---------- file audit spreadsheet ----------
function files() {
  const dark = '#1b1250';
  const violet = '#453589';
  const light = '#8e75cd';
  const xs = [190, 483, 681, 945, 1096, 1311];
  const cell = (x, y, s, o = {}) => t(x, y, s, 13, { f: '#222', ...o });
  const caret = (x, y, f) => p(`M${x} ${y}h7l-3.5 3.500Z`, { f });
  const top = [['Profile', 7, 7], ['CHI flow', 2, 2], ['Corppass', 4, 2, 1], ['User settings', 0, 0], ['Messaging', 2, 1, 1], ['Global Logs', 0, 0], ['Centre management Dashboard', 1, 1], ['Transaction', 1, 1], ['User Access Matrix', 0, 0], ['Case Management', 1, 1], ['Appointment Booking', 0, 0], ['Referral', 3, 2, 1], ['Coaches', 0, 0], ['Summary', 0, 0]];
  const bounds = [48, 66, 85, 103, 122, 141, 159, 179, 198, 217, 235, 254, 273, 292, 320];
  const low = [['Summary (06-09-2021)', 'Corppass', 1], ['', 'CHI'], ['Sprint 50 Selection of users from drop-down list', 'Referral'], ['', 'Coaches'], ['Magic button', 'Corppass'], ['Sprint 50 Edit Client Profile – Country', 'Corppass'], ['Magic button', 'Messaging'], ['Sprint 4X Retrenchment Notice', 'Profile', 1], ['Sprint 4X CHI', 'CHI', 1], ['Sprint 4X Prompt Client Search', 'Profile', 1], ['Sprint 4X Declarations', 'Profile', 1], ['Sprint 4X Report', 'Profile', 1], ['Sprint 4X Migration and Centre Mgmt Dashboard', 'Centre management D', 1], ['Sprint 4X BA add field', 'Transaction', 1], ['Sprint 40 (29-04-2021) Job Referral', 'Referral', 1], ['Sprint 40 (29-04-2021) Event Referral', 'Referral', 1], ['Sprint 39 (15-04-2021) Profile', 'Profile', 1], ['Sprint 39 (15-04-2021) Dashboard Epic', 'Profile', 1]];
  const lows = [350, 370, 391, 411, 432, 453, 473, 494, 514, 535, 555, 576, 597, 624, 646, 666, 687, 707, 727];
  return screen('c18-files', 1500, 717, [
    r(190, 0, 1121, 48, dark), r(190, 48, 293, 272, violet), r(190, 320, 1121, 30, dark), r(190, 350, 293, 367, violet), r(1096, 350, 215, 367, light),
    // screen counts and statuses
    ...top.map(([name, have, got, stale], i) => {
      const y = bounds[i];
      const h = bounds[i + 1] - y;
      const base = i === 13 ? y + 23 : y + h / 2 + 4.500;
      return (
        r(945, y, 151, h, stale ? '#fdd0c8' : '#b7e1cd') + r(1096, y, 215, h, '#fc9a96') +
        hline(483, 1096, y, '#dcdce0') +
        cell(192, base, name, { f: '#fff' }) + cell(486, base, String(have)) + cell(684, base, String(got), { f: got === 1 && have === 2 ? '#14632e' : '#222' }) +
        cell(949, base, stale ? 'Needs Updating' : 'Up to date', { f: stale ? '#3a1a14' : '#14502f', w: stale ? 700 : 400, len: stale ? 100 : 62 }) +
        cell(1100, base, 'Old Appian Components', { f: '#7a1c1c', len: 144 }) + caret(1296, base - 7, '#a01818')
      );
    }),
    p('M483 48V320M681 48V320M945 0V320M1096 0V320M681 0V48', { s: '#c9c9d0' }),
    r(190, 1.500, 293, 46, 'none', { s: '#1a73e8', sw: 2 }), r(479, 45, 7, 7, '#1a73e8'),
    p('M477 104h6v6Z', { f: '#f2a900' }), p('M477 180h6v6Z', { f: '#f2a900' }),
    ...[['Categories', 193, 31, 1, 94], ['Existing number of', 486, 20, 0, 153], ['screens', 486, 42, 0, 60], ['Recorded number of screens', 684, 31, 0, 237], ['ScreenStatus', 949, 31, 0, 110], ['Status', 1100, 31, 0, 53]].map(([s, x, y, b, len]) => t(x, y, s, 17.5, { f: '#fff', w: b ? 700 : 500, len })),
    ...[['Current File structure', 193, 187], ['Descriptions', 486, 110], ['Additional Comments', 684, 188], ['Page', 949, 44], ['Recommended action', 1100, 192]].map(([s, x, len]) => t(x, 339, s, 17.5, { f: '#fff', w: 700, len })),
    r(190, 347, 1121, 3, '#d8d8dc'),
    // file structure rows
    r(945, 370, 151, 62, '#d3c2f2'),
    ...low.map(([name, page, moved], i) => {
      const y = lows[i];
      const base = y + (lows[i + 1] - y) / 2 + 4.500 + (i === 13 ? -2 : 0);
      return (
        hline(483, 1096, y, i >= 1 && i <= 4 ? '#6a5ab0' : '#dcdce0') +
        (name ? cell(192, base, name, { f: '#fff', len: { 2: 280, 12: 286 }[i] }) : '') +
        cell(949, base, page, { f: '#2c2056' }) + caret(1083, base - 7, i >= 1 && i <= 3 ? '#4a2fb0' : '#777') +
        (moved ? cell(1100, base, 'Moved to Working File', { f: '#fff', len: 131 }) : '')
      );
    }),
    p('M483 350V717M681 350V717M945 350V717M1096 350V717', { s: '#c9c9d0' }),
  ]);
}

export default {
  'cc4-what': what(),
  'cc4-before': before(),
  'cc4-rit': rit(),
  'cc4-tasks': tasks(),
  'cc4-banners': banners(),
  'cc4-index': index(),
  'c18-files': files(),
  'c18-workflow': workflow(),
  'c18-guide': guide(),
};
