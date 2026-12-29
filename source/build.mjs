// Writes index.html from js/data.js.   node build.mjs
import { writeFileSync } from 'node:fs';
import { PERSON, KINDS } from './js/data.js';
import { STUDIES } from './js/studies.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  total = KINDS.reduce((n, k) => n + k.records.length, 0);

// without JavaScript the page is a plain list of everything
const row = (r) => `<h3>${esc(r.title)}</h3>
<p>${esc(r.org)} · ${esc(r.year)}</p>
${[r.line, r.big && `${r.big} ${r.bigL}.`, r.problem, r.did, r.result]
  .filter(Boolean)
  .map((t) => `<p>${esc(t)}</p>`)
  .join('')}${(STUDIES[r.code]?.sections || []).map((s) => `<h4>${esc(s.h)}</h4>${s.p.map((t) => `<p>${esc(t.replace(/\[\[\w+\|(.+?)\]\]/g, '$1'))}</p>`).join('')}${(s.list || []).map(([a, b]) => `<p>${esc(a)} ${esc(b)}</p>`).join('')}`).join('')}${[...(r.url ? [[r.link || 'Read the case study', r.url]] : []), ...(r.more || [])].map(([t, u]) => `<p><a href="${esc(u)}">${esc(t)}</a></p>`).join('')}
`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Issac Ting</title>
<meta name="claude:search" content="Portfolio of Issac Zac Ting, product designer who researches. A clear acrylic device in live 3D whose mechanical core opens into a memory dial of ${total} projects: product, design systems, research and making.">
<meta name="description" content="${esc(PERSON.line)} ${esc(PERSON.about)}">
<meta property="og:title" content="Issac Ting, product designer">
<meta property="og:description" content="Product design, design systems, research and machines, inside one clear acrylic device.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://izacting.com/">
<meta property="og:image" content="https://izacting.com/media/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="media/icon.png">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#eeefef">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="site.css">
</head>
<body data-view="home">
<main>
<canvas id="gl" aria-hidden="true"></canvas>
<header id="title"><h1>Issac Ting</h1><p>Product designer</p></header>
<svg id="notes" width="1344" height="756" viewBox="0 0 1344 756">
<g class="link" role="button" tabindex="0" data-go="index" aria-label="See archives"><path class="soft" d="M265 289V206l17-16h162l11 11v10M271 260v-53l13-12h16M262 206v26m0 6v18m0 25v6"/><g class="tag" style="transform-origin:278px 190px"><rect class="hit" x="272" y="146" width="122" height="44"/><path d="M278 174v-6h6m94 0h6v6m0 6v6h-6m-94 0h-6v-6"/><text x="286" y="181.500">SEE ARCHIVES</text></g></g>
<g class="link" role="button" tabindex="0" data-go="turn" aria-label="Turn the core to the next project"><path class="soft" d="M264 331h-10q-6 0-6 6v33q0 6-6 6h-6m6 0q6 0 6 6v32q0 6 6 6h10"/><circle cx="264" cy="331" r="1.300"/><circle cx="264" cy="420" r="1.300"/><g class="tag" style="transform-origin:236px 376px"><rect class="hit" x="110" y="354" width="128" height="44"/><path d="M114 372v-6h6m110 0h6v6m0 8v6h-6m-110 0h-6v-6"/><text x="122.500" y="380.500">ROTATE / SCRUB</text></g></g>
<g class="link" role="button" tabindex="0" data-go="about" aria-label="About me"><path class="soft" d="M672 652v62"/><g class="tag" style="transform-origin:672px 714px"><path class="soft" d="M582 714h180M582 714v-3m0-4v-3m0-4v-3M762 714v-3m0-4v-3m0-4v-3"/><path d="M582 732v6h6m168 0h6v-6"/><rect class="hit" x="580" y="704" width="184" height="44"/><text x="593" y="731">CLICK CORE / ABOUT ME</text></g></g>
<g class="link pill" style="transform-origin:588px 633px" role="button" tabindex="0" data-go="works" aria-label="See core works"><path d="M566 633h22l30-24"/><circle cx="619" cy="608" r="3.200"/><rect x="428" y="616" width="138" height="34" rx="17"/><text x="442.500" y="637.500">SEE CORE WORKS</text></g>
</svg>
<svg id="calls" aria-hidden="true"></svg>
<section id="about" aria-label="About me"></section>
<section id="dial" aria-label="Memory dial"><div id="now"></div><div id="orbs"></div><nav id="rail" aria-label="Sections"></nav></section>
<section id="index" aria-label="Archives"></section>
</main>
<nav id="bar" aria-label="Main"><span class="pill" aria-hidden="true"></span><button type="button" data-go="home">Home</button><button type="button" data-go="works">Works</button><button type="button" data-go="about">About me</button><button type="button" data-go="index">Archives</button></nav>
<article id="page" role="dialog" aria-modal="true" hidden><div id="cover" aria-hidden="true"></div><header><button type="button" class="btn" data-close><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>Close</button><span id="where"></span></header><div id="sheet"></div></article>
<p id="say" class="sr" role="status"></p>
<noscript>
<style>body>main:not(.plain),#bar{display:none}html,body{overflow:auto}.plain{max-width:44rem;margin:0 auto;padding:48px 20px;color:#1b1e21;font:17px/1.6 system-ui,sans-serif}.plain h2{margin-top:2.5em}.plain a{color:inherit}</style>
<main class="plain">
<h1>${esc(PERSON.name)}</h1>
<p>${esc(PERSON.line)} ${esc(PERSON.about)}</p>
<p>${PERSON.links.map(([t, u]) => `<a href="${u}">${t}</a>`).join(' · ')}</p>
${KINDS.map((k) => `<h2>${esc(k.name)}</h2>\n${k.records.map(row).join('')}`).join('')}</main>
</noscript>
<script type="module" src="js/app.js"></script>
</body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`index.html: ${KINDS.length} sections, ${total} records`);
