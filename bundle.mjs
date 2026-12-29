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

// the parts that the first script needs load beside it, not after it
const first = metafile.outputs['dist/js/app.js'].imports
  .filter((i) => i.kind === 'import-statement')
  .map((i) => `<link rel="modulepreload" href="${i.path.replace('dist/', '')}">\n`);
writeFileSync('dist/index.html', readFileSync('source/index.html', 'utf8').replace('</head>', first.join('') + '</head>'));
