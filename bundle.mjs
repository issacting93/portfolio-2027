// Packs source/ into dist/, which is what gets published:   node bundle.mjs
import { build } from 'esbuild';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });

const { metafile } = await build({
  entryPoints: ['source/js/app.js'],
  outdir: 'dist/js',
  bundle: true,
  format: 'esm',
  splitting: true,
  chunkNames: '[name]-[hash]',
  loader: { '.css': 'text', '.html': 'text' },
  minify: true,
  target: 'es2022',
  legalComments: 'eof',
  logLevel: 'warning',
  metafile: true,
});
for (const f of ['media', 'fonts', 'site.css']) cpSync(`source/${f}`, `dist/${f}`, { recursive: true });
cpSync('source/public', 'dist', { recursive: true }); // icons, manifest, robots.txt, sitemap.xml: at the root

// the parts that the first script needs load beside it, not after it
const first = metafile.outputs['dist/js/app.js'].imports
  .filter((i) => i.kind === 'import-statement')
  .map((i) => `<link rel="modulepreload" href="${i.path.replace('dist/', '')}">\n`);
const index = readFileSync('source/index.html', 'utf8').replace('</head>', first.join('') + '</head>');
writeFileSync('dist/index.html', index);

// /research is the same page under its own name, so that a shared link to it says research
const TITLE = 'Issac Ting, HCI researcher',
  // from ABOUT and RECORDS in source/js/research/data.js
  ABOUT =
    'Graduate Researcher at NYU Tandon’s COPHEE Lab. I build and study interfaces that make AI behaviour more controllable, interpretable and aligned with what people intend.',
  URL_ = 'https://izacting.com/research',
  IMAGE = 'https://izacting.com/media/og-research.jpg';
let research = index;
// swaps what stands between `before` and `after`; stops the build if the head no longer has that line
function swap(before, value, after) {
  const a = research.indexOf(before),
    b = research.indexOf(after, a + before.length);
  if (a < 0 || b < 0 || a > research.indexOf('</head>')) throw new Error(`research.html: no ${before} in the head`);
  research = research.slice(0, a + before.length) + value + research.slice(b);
}
swap('<title>', TITLE, '</title>');
swap('<link rel="canonical" href="', URL_, '"');
for (const [name, value] of [
  ['name="description"', ABOUT],
  ['property="og:url"', URL_],
  ['property="og:title"', TITLE],
  ['property="og:description"', ABOUT],
  ['property="og:image"', IMAGE],
  ['property="og:image:alt"', TITLE],
  ['name="twitter:title"', TITLE],
  ['name="twitter:description"', ABOUT],
  ['name="twitter:image"', IMAGE],
  ['name="twitter:image:alt"', TITLE],
])
  swap(`<meta ${name} content="`, value, '"');
swap('"jobTitle":"', 'HCI researcher', '"');
writeFileSync('dist/research.html', research);
