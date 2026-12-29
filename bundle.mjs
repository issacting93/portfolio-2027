// Packs source/ into dist/, which is what gets published:   node bundle.mjs
import { build } from 'esbuild';
import { cpSync, rmSync } from 'node:fs';

rmSync('dist/js', { recursive: true, force: true }); // the parts of the script are named after what is in them

await build({ entryPoints: ['source/js/app.js'], outdir: 'dist/js', bundle: true, format: 'esm', splitting: true, chunkNames: '[name]-[hash]', loader: { '.css': 'text', '.html': 'text' }, minify: true, target: 'es2022', legalComments: 'eof', logLevel: 'warning' });
for (const f of ['media', 'site.css', 'index.html']) cpSync(`source/${f}`, `dist/${f}`, { recursive: true });
