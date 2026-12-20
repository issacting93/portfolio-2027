// Copies the library's records and assets into static/fui so pages can fetch them.
import { cpSync, mkdirSync } from 'node:fs';
const lib = 'node_modules/fui-interaction-library';
mkdirSync('static/fui', { recursive: true });
for (const d of ['records', 'assets']) cpSync(`${lib}/${d}`, `static/fui/${d}`, { recursive: true });
