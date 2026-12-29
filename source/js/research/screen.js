// What the display shows. Each page is HTML; app.js lays it over the glass, or under the device on a phone.
import { ABOUT, CONTEXTS, FIGS, RECORDS, ROLES, chance } from './data.js';
const pc = (n) => Math.round(n * 100) + '%',
  TAU = Math.PI * 2;

// ---------- the role network ----------
export function net(ctx, on, live) {
  // on a cover it is small and shows names only
  const R = live ? 62 : 42,
    VW = live ? 292 : 252,
    VH = live ? 222 : 166,
    N = ROLES.map((r, i) => {
      const a = (i / 8) * TAU;
      return [VW / 2 + Math.sin(a) * R, VH / 2 - Math.cos(a) * R, a];
    });
  let e = '',
    n = '';
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const p = chance(ctx, i, j);
      if (i === j || p < 0.08) continue;
      const [a, b] = N[i],
        [c, d] = N[j],
        l = Math.hypot(c - a, d - b),
        u = (c - a) / l,
        v = (d - b) / l,
        hot = i === on;
      e += `<line${hot ? ' class="hot"' : ''} x1="${a + u * 9 - v * 1.8}" y1="${b + v * 9 + u * 1.8}" x2="${c - u * 11 - v * 1.8}" y2="${d - v * 11 + u * 1.8}" stroke-width="${(0.4 + p * (hot ? 5 : 2)).toFixed(2)}" marker-end="url(#${hot ? 'ah' : 'ag'})"/>`;
    }
  ROLES.forEach(([name, what, col], i) => {
    const [x, y, a] = N[i],
      s = Math.sin(a),
      k = Math.abs(s) < 0.1 ? 'middle' : s > 0 ? 'start' : 'end',
      lx = x + (Math.abs(s) < 0.1 ? 0 : Math.sign(s) * 12),
      ly = Math.abs(s) < 0.1 ? (i ? y + 21 : y - (live ? 26 : 13)) : y + (live ? -1 : 4) + -Math.cos(a) * 5,
      p = chance(ctx, on, i),
      sub = col < 0 ? 'under 1%' : i === on ? `stays ${pc(p)}` : pc(p);
    n += `<g class="node${i === on ? ' on' : ''}${col < 0 ? ' off' : ''}" ${col < 0 ? '' : `data-role="${i}" ${live ? `role="button" tabindex="0" aria-pressed="${i === on}"` : ''}`} aria-label="${name}: ${what}, ${sub}"><title>${name}: ${what}</title><circle class="hit" cx="${x}" cy="${y}" r="17"/><circle cx="${x}" cy="${y}" r="7.500"/><text x="${lx}" y="${ly}" text-anchor="${k}">${name}${live ? `<tspan x="${lx}" dy="13">${sub}</tspan>` : ''}</text></g>`;
  });
  const mk = (id, c) =>
    `<marker id="${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .5 5.500 3 0 5.500" fill="none" stroke="${c}"/></marker>`;
  return `<svg class="net" viewBox="0 0 ${VW} ${VH}"${live ? '' : ' role="img" aria-label="Eight role states and how one leads to the next"'}><defs>${mk('ag', '#7d818a')}${mk('ah', '#ffab4a')}</defs>${e.replace(/(<line class="hot"[^>]*>)/g, '')}${(e.match(/<line class="hot"[^>]*>/g) || []).join('')}${n}</svg>`;
}
const tabs = (c) =>
  `<div class="tabs" role="group" aria-label="Kind of support">${CONTEXTS.map((x, i) => `<button data-ctx="${i}" aria-pressed="${i === c}">${x.name}</button>`).join('')}</div>`;

// ---------- charts ----------
const bar = (name, v, hot, tip) => `<li${hot ? ' class="hot"' : ''} title="${tip}"><span>${name}</span><i style="--w:${v}%"></i><b>${v}%</b></li>`;
const lg = (v) => ((Math.log(v) - Math.log(0.05)) / (Math.log(2) - Math.log(0.05))) * 100;
const CH = {
  switch: () =>
    `<figure><figcaption>Turns with a change of role</figcaption><ul class="bars">${bar('People only', 62, 0, 'Human supporter, human seeker: 62% of consecutive turn pairs')}${bar('AI only', 52, 1, 'AI supporter, AI seeker: 52%')}${bar('AI helping people', 36, 1, 'AI supporter, human seeker: 36%')}</ul></figure>`,
  odds: () =>
    `<figure><figcaption>AI’s odds of each role, against people</figcaption><ul class="odds">${[
      ['Reflecting', 0.09, 0.08, 0.11],
      ['Affirming', 0.33, 0.27, 0.39],
      ['Directing', 0.55, 0.45, 0.67],
      ['Reframing', 0.64, 0.53, 0.77],
      ['Suggesting', 1.22, 0.93, 1.62],
    ]
      .map(
        ([n, v, a, b]) =>
          `<li title="${n}: odds ratio ${v}, 95% interval ${a} to ${b}"><span>${n}</span><i style="--v:${lg(v)}%;--a:${lg(a)}%;--b:${lg(b)}%;--one:${lg(1)}%"></i><b>${v}×</b></li>`,
      )
      .join('')}</ul><p class="key" style="--one:${lg(1)}%"><i>same as people</i></p></figure>`,
  steer: () =>
    `<figure><figcaption>Distance from the human role mix<small>Jensen–Shannon divergence</small></figcaption><ul class="pair">${[
      ['Interviewing', 0.13, 0.019, 85],
      ['Peer support', 0.324, 0.051, 84],
      ['Counselling', 0.119, 0.036, 70],
    ]
      .map(
        ([n, a, b, r]) =>
          `<li title="${n}: ${a} unsteered, ${b} steered"><span>${n}</span><i style="--a:${(b / 0.34) * 100}%;--b:${(a / 0.34) * 100}%"></i><b>−${r}%</b></li>`,
      )
      .join('')}</ul><p class="legend"><span class="hot">Steered by role</span><span>Unsteered</span></p></figure>`,
  recover: () =>
    `<figure><figcaption>Coaches who were satisfied</figcaption><ul class="pair">${[
      ['The AI feature', 56.8, 70],
      ['The interface', 57.1, 76.7],
    ]
      .map(
        ([n, a, b]) =>
          `<li title="${n}: ${a}% before, ${b}% after"><span>${n}</span><i class="up" style="--a:${a}%;--b:${b}%"></i><b>${b.toFixed(1)}%</b></li>`,
      )
      .join('')}</ul><p class="legend"><span>Before</span><span class="hot">After</span></p></figure>`,
};
const pic = (f) => `<img class="shot" src="media/rec/${f}.webp" alt="${FIGS[f]}">`;
const links = (l) =>
  l
    ? `<p class="links">${l.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}<svg viewBox="0 0 10 10" aria-label="opens in a new tab"><path d="M3 1h6v6M9 1 1 9"/></svg></a>`).join('')}</p>`
    : '';
const wrap = (head, body, cls = '', run = '') =>
  `<header><i class="dot"></i><span>${head}</span>${run && `<button class="run" data-run="1"><i></i>${run}</button>`}</header><div class="rule"></div><div class="body ${cls}">${body}</div>`;

export function page(S) {
  const r = RECORDS[S.rec],
    fig = (f, live) => (f === 'net' ? net(S.ctx, S.role, live) : pic(f));
  if (S.page === 'index')
    return wrap(
      'Index',
      `<ol class="list">${RECORDS.map((q, i) => `<li><button data-rec="${i}"${i === S.rec ? ' aria-current="true"' : ''}><b>${q.name}</b><span>${q.kind}</span><em>${q.when}</em></button></li>`).join('')}<li><button data-about="1"><b>About Issac Ting</b><span>HCI researcher</span><em>New York</em></button></li></ol>`,
    );
  if (S.page === 'about')
    return wrap(
      'Issac Ting · HCI researcher',
      `<h2>${ABOUT.title}</h2><p>${ABOUT.text}</p><dl>${ABOUT.path.map(([a, b, c]) => `<div><dt>${a}</dt><dd><b>${b}</b>${c}</dd></div>`).join('')}</dl>`,
      'about',
    );
  if (S.page === 'session')
    return wrap(
      S.play === 'rec' ? 'Simulating a session' : 'Simulated session',
      `${tabs(S.ctx)}<div id="tape"></div><p class="note">Each turn is drawn at random from the paper’s table of role changes (${CONTEXTS[S.ctx].src}). It is not a real conversation.</p>`,
      'session',
      S.play === 'rec' ? 'Stop' : 'Simulate another',
    );
  if (S.page === 'cover')
    return wrap(
      r.head,
      `<div><h2>${r.title}</h2><ul class="points">${r.points.map((p) => `<li>${p}</li>`).join('')}</ul>${links(r.synthesis.links?.slice(0, 2))}</div><div class="fig">${r.fig === 'net' ? '<p class="cap">8-state role transitions</p>' : ''}${fig(r.fig)}</div>`,
      'two cover',
    );
  const p = r[S.page],
    txt = (p.p || []).map((t) => `<p>${t}</p>`).join(''),
    h = `<h2>${p.h}</h2>`,
    name = `${r.name} · ${S.page}`;
  if (p.fig === 'net')
    return wrap(
      name,
      `<div>${h}${txt}${tabs(S.ctx)}<p class="now"><b>${ROLES[S.role][0]}</b> ${ROLES[S.role][1]}</p><p class="small">${CONTEXTS[S.ctx].src}</p></div><div class="fig">${net(S.ctx, S.role, true)}</div>`,
      'two wide',
      'Simulate a session',
    );
  if (p.fig) return wrap(name, `<div>${h}${txt}</div><div class="fig">${pic(p.fig)}</div>`, 'two');
  if (p.charts?.length === 2) return wrap(name, `${h}<div class="duo">${p.charts.map((c) => CH[c]()).join('')}</div><p class="small">${p.small}</p>`);
  if (S.page === 'synthesis')
    return wrap(
      name,
      `<div>${h}${txt}${links(p.links)}</div>${p.charts ? `<div>${CH[p.charts[0]]()}<p class="small">${p.small}</p></div>` : ''}`,
      p.charts ? 'two even' : 'one',
    );
  return wrap(
    name,
    `${h}${p.charts ? `<div class="duo">${CH[p.charts[0]]()}<dl class="stats">${p.stats.map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl></div>` : ''}${p.charts && p.small ? `<p class="small">${p.small}</p>` : ''}${p.rows ? `<dl class="rows">${p.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}${p.list ? `<ul class="points cols">${p.list.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}${txt}`,
  );
}

// ---------- the simulated session: roles down the side, turns along ----------
const ROW = ROLES.map((_, i) => i).filter((i) => ROLES[i][2] >= 0);
export const LEN = 40;
export const draw = (ctx, from) => {
  let t = Math.random(),
    s = 0;
  for (const j of ROW) s += chance(ctx, from, j);
  t *= s;
  for (const j of ROW) if ((t -= chance(ctx, from, j)) <= 0) return j;
  return ROW[0];
};
export function tape(T) {
  const X = (i) => 88 + i * 10.2,
    Y = (r) => 9 + ROW.indexOf(r) * 15,
    sw = T.filter((r, i) => i && r !== T[i - 1]).length;
  return `<svg viewBox="0 0 508 108" role="img" aria-label="${T.length} turns, ${sw} changes of role">${ROW.map((r) => `<text x="0" y="${Y(r) + 4}">${ROLES[r][0]}</text><line x1="84" x2="492" y1="${Y(r)}" y2="${Y(r)}"/>`).join('')}<path d="${T.map((r, i) => (i ? `H${X(i)}V${Y(r)}` : `M${X(0)} ${Y(r)}`)).join('')}"/>${T.map((r, i) => `<circle cx="${X(i)}" cy="${Y(r)}" r="3"${i === T.length - 1 ? ' class="hot"' : ''}/>`).join('')}</svg><p class="count"><b>${T.length}</b> turns <b>${sw}</b> role changes <b>${T.length > 1 ? pc(sw / (T.length - 1)) : '0%'}</b> of turns</p>`;
}
