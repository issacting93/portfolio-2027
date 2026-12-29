// Packs source/ into dist/, which is what gets published:   node bundle.mjs
import { build } from 'esbuild';
import { cpSync } from 'node:fs';

await build({ entryPoints: ['source/js/app.js'], outdir: 'dist/js', bundle: true, format: 'esm', minify: true, target: 'es2022', legalComments: 'eof', logLevel: 'warning' });
for (const f of ['media', 'site.css', 'index.html']) cpSync(`source/${f}`, `dist/${f}`, { recursive: true });
