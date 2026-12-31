// Writes index.html from js/data.js.   node build.mjs
import { key } from './js/marks.js';
import { writeFileSync } from 'node:fs';
import { PERSON, KINDS } from './js/data.js';
import { STUDIES } from './js/studies.js';
import { TRACE } from './trace.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'),
  total = KINDS.reduce((n, k) => n + k.records.length, 0);

// what search results and shared links show
const SITE = 'https://izacting.com/',
  TITLE = 'Issac Ting, product designer',
  DESCRIPTION = `${PERSON.line} ${PERSON.about}`,
  SHARE = 'Product design, design systems, research and machines, inside one clear acrylic device.',
  ALT = 'A clear acrylic device with a round mechanical core, under the name Issac Ting, product designer',
  LD = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PERSON.name,
    jobTitle: 'Product designer',
    url: SITE,
    sameAs: PERSON.links.map(([, u]) => u).filter((u) => u.startsWith('https://')),
  };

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
<title>${TITLE}</title>
<meta name="claude:search" content="Portfolio of Issac Zac Ting, product designer who researches. A clear acrylic device in live 3D whose mechanical core opens into a memory dial of ${total} projects: product, design systems, research and making.">
<meta name="description" content="${esc(DESCRIPTION)}">
<meta name="author" content="${esc(PERSON.name)}">
<link rel="canonical" href="${SITE}">
<meta property="og:site_name" content="Issac Ting">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${esc(SHARE)}">
<meta property="og:image" content="${SITE}media/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ALT)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${TITLE}">
<meta name="twitter:description" content="${esc(SHARE)}">
<meta name="twitter:image" content="${SITE}media/og.jpg">
<meta name="twitter:image:alt" content="${esc(ALT)}">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<script type="application/ld+json">${JSON.stringify(LD).replace(/</g, '\\u003c')}</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#eeefef">
<script>/* Google Analytics, the same property as the old site; only on the live domain */
if(['izacting.com','www.izacting.com'].includes(location.hostname)){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-86GCRW33L8');var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=G-86GCRW33L8';document.head.append(g)}</script>
<link rel="preload" href="fonts/chakra-petch-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/chakra-petch-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/jetbrains-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
</head>
<body data-view="home">
<main>
<svg id="flat" aria-hidden="true"></svg>
<canvas id="gl" aria-hidden="true"></canvas>
${TRACE}
<header id="title"><h1>Issac Ting</h1><p id="role">Product designer</p><div id="sides" role="tablist" aria-label="Product design or research"><button type="button" role="tab" data-side="0" aria-selected="true">Product</button><button type="button" role="tab" data-side="1" aria-selected="false" tabindex="-1">Research</button></div></header>
<svg id="notes" width="1344" height="756" viewBox="0 0 1344 756">
<g class="link" role="button" tabindex="0" data-go="index" aria-label="See archives"><path class="soft" d="M265 289V206l17-16h162l11 11v10M271 260v-53l13-12h16M262 206v26m0 6v18m0 25v6"/><g class="tag" style="transform-origin:278px 190px"><rect class="hit" x="272" y="146" width="142" height="44"/><path d="M278 174v-6h6m114 0h6v6m0 6v6h-6m-114 0h-6v-6"/><text x="286" y="181.500" textLength="107">SEE ARCHIVES</text></g></g>
<g class="link" role="button" tabindex="0" data-go="turn" aria-label="Rotate / scrub: turn the core to the next project"><path class="soft" d="M264 331h-10q-6 0-6 6v33q0 6-6 6h-6m6 0q6 0 6 6v32q0 6 6 6h10"/><circle cx="264" cy="331" r="1.300"/><circle cx="264" cy="420" r="1.300"/><g class="tag" style="transform-origin:236px 376px"><rect class="hit" x="90" y="354" width="148" height="44"/><path d="M94 372v-6h6m130 0h6v6m0 8v6h-6m-130 0h-6v-6"/><text x="102" y="380.500" textLength="125">ROTATE / SCRUB</text></g></g>
<g class="link" role="button" tabindex="0" data-go="works" aria-label="Click core / see works"><path class="soft" d="M672 652v62"/><g class="tag" style="transform-origin:672px 714px"><path class="soft" d="M565 714h214M565 714v-3m0-4v-3m0-4v-3M779 714v-3m0-4v-3m0-4v-3"/><path d="M565 732v6h6m202 0h6v-6"/><rect class="hit" x="563" y="704" width="218" height="44"/><text x="573" y="731" textLength="196">CLICK CORE / SEE WORKS</text></g></g>
<g class="link" role="button" tabindex="0" data-go="about" aria-label="About me"><path class="soft" d="M1080 323q8 0 8 6v32q0 6 6 6h10m-10 0q-6 0-6 6v32q0 6-8 6"/><circle cx="1080" cy="323" r="1.300"/><circle cx="1080" cy="411" r="1.300"/><g class="tag" style="transform-origin:1106px 367px"><rect class="hit" x="1104" y="345" width="98" height="44"/><path d="M1106 363v-6h6m80 0h6v6m0 8v6h-6m-80 0h-6v-6"/><text x="1115" y="371.500" textLength="72">ABOUT ME</text></g></g>
</svg>
<svg id="calls" aria-hidden="true"></svg>
<section id="about" aria-label="About me"></section>
<section id="dial" class="glow" aria-label="Memory dial"><div id="now"></div><div id="orbs"></div></section>
<section id="index" class="glow glass" aria-label="Archives"></section>
</main>
<nav id="bar" aria-label="Main"><span class="pill" aria-hidden="true"></span><button type="button" data-go="home">Home</button><button type="button" data-go="works">Works</button><button type="button" data-go="about">About me</button><button type="button" data-go="index">Archives</button></nav>
<div id="page" role="dialog" aria-modal="true" hidden><div id="cover" aria-hidden="true"></div><header><button type="button" class="btn" data-close>${key('close')}Close</button><span id="where"></span></header><div id="sheet"></div></div>
<p id="say" class="sr" role="status"></p>
<noscript>
<style>#trace,body>main:not(.plain),#bar{display:none}html,body{overflow:auto}.plain{max-width:44rem;margin:0 auto;padding:48px 20px;color:#1b1e21;font:17px/1.6 system-ui,sans-serif}.plain h2{margin-top:2.5em}.plain a{color:inherit}</style>
<main class="plain">
<h1>${esc(PERSON.name)}</h1>
<p>${esc(PERSON.line)} ${esc(PERSON.about)}</p>
<p>${PERSON.links.map(([t, u]) => `<a href="${u}">${t}</a>`).join(' · ')} · <a href="Issac-Ting-Resume.pdf">CV</a></p>
${KINDS.map((k) => `<h2>${esc(k.name)}</h2>\n${k.records.map(row).join('')}`).join('')}</main>
</noscript>
<script type="module" src="js/app.js"></script>
</body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`index.html: ${KINDS.length} sections, ${total} records`);
